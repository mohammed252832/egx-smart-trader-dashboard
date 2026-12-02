import "server-only";

import { connection } from "next/server";
import { HOLDING_SESSIONS } from "./holding";
import { getSupabaseServerClient } from "./supabase";
import { classify, summarize, type DailyBar, type QuoteSnapshot, type TrackingSummary } from "./tracking";
import type { Recommendation } from "./types";

type BarRow = { symbol: string; trade_date: string; high: number | string; low: number | string };
type QuoteRow = {
  symbol: string;
  price: number | string;
  high: number | string | null;
  low: number | string | null;
  fetched_at: string;
  market_date: string | null;
};

const nullable = (value: number | string | null) => (value === null ? null : Number(value));

export type TrackingResult = { ok: true; summary: TrackingSummary; latestQuoteAt?: string } | { ok: false };

/** Checks each recommendation against daily bars after its date and today's quote. Never throws. */
export async function getTracking(recommendations: Recommendation[]): Promise<TrackingResult> {
  if (recommendations.length === 0) return { ok: true, summary: summarize([]) };
  try {
    await connection();
    const supabase = await getSupabaseServerClient();
    if (!supabase) return { ok: false };

    const symbols = [...new Set(recommendations.map((rec) => rec.symbol))];
    const earliest = recommendations.reduce((min, rec) => (rec.as_of < min ? rec.as_of : min), recommendations[0].as_of);

    const [barsResult, quotesResult] = await Promise.all([
      supabase
        .from("market_daily_bars")
        .select("symbol,trade_date,high,low")
        .in("symbol", symbols)
        .gt("trade_date", earliest)
        .order("trade_date", { ascending: true })
        .limit(2000),
      supabase.from("live_quotes").select("symbol,price,high,low,fetched_at,market_date").in("symbol", symbols),
    ]);
    if (barsResult.error || quotesResult.error) {
      console.error("Tracking read failed", barsResult.error?.message ?? quotesResult.error?.message);
      return { ok: false };
    }

    const barsBySymbol = new Map<string, DailyBar[]>();
    for (const row of (barsResult.data as BarRow[] | null) ?? []) {
      const list = barsBySymbol.get(row.symbol) ?? [];
      list.push({ trade_date: row.trade_date, high: Number(row.high), low: Number(row.low) });
      barsBySymbol.set(row.symbol, list);
    }
    const quoteBySymbol = new Map<string, QuoteSnapshot>();
    for (const row of (quotesResult.data as QuoteRow[] | null) ?? []) {
      quoteBySymbol.set(row.symbol, {
        price: Number(row.price),
        high: nullable(row.high),
        low: nullable(row.low),
        fetched_at: row.fetched_at,
        market_date: row.market_date,
      });
    }

    let latestQuoteAt: string | undefined;
    const items = recommendations.map((rec) => {
      const quote = quoteBySymbol.get(rec.symbol) ?? null;
      if (quote?.market_date && quote.market_date > rec.as_of &&
          (!latestQuoteAt || Date.parse(quote.fetched_at) > Date.parse(latestQuoteAt))) {
        latestQuoteAt = quote.fetched_at;
      }
      return classify(rec, barsBySymbol.get(rec.symbol) ?? [], quote, rec.horizon_days > 0 ? rec.horizon_days : HOLDING_SESSIONS);
    });
    return { ok: true, summary: summarize(items), latestQuoteAt };
  } catch (error) {
    console.error("Tracking failed", error);
    return { ok: false };
  }
}
