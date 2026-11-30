/**
 * Live tracking of recommendations against their target and stop.
 * Pure logic (no I/O). Follows the engine's evaluation rule: if the target and the stop
 * are both touched on the same session, the recommendation counts as a win.
 */
export type TrackStatus = "target" | "stop" | "expired" | "open";

export type TrackInput = {
  id: string;
  symbol: string;
  name: string;
  as_of: string;
  entry_price: number;
  target_price: number;
  stop_loss: number;
};

export type DailyBar = { trade_date: string; high: number; low: number };

export type QuoteSnapshot = {
  price: number;
  high: number | null;
  low: number | null;
  fetched_at: string;
  market_date: string | null;
};

export type Tracked = TrackInput & {
  status: TrackStatus;
  via: "bars" | "live" | null;
  /** Session date of the decisive bar or quote. */
  date: string | null;
  fetched_at: string | null;
  lastPrice: number | null;
};

export type TrackingSummary = {
  items: Tracked[];
  total: number;
  hit: number;
  stopped: number;
  expired: number;
  open: number;
  /** Targets reached out of all tracked recommendations, percent. */
  hitRatePct: number | null;
};

export function classify(rec: TrackInput, bars: DailyBar[], quote: QuoteSnapshot | null, sessions: number): Tracked {
  const base = { ...rec, lastPrice: quote?.price ?? null };
  const window = bars
    .filter((bar) => bar.trade_date > rec.as_of)
    .sort((a, b) => (a.trade_date < b.trade_date ? -1 : 1))
    .slice(0, sessions);

  const targetDates = window.filter((bar) => bar.high >= rec.target_price).map((bar) => bar.trade_date);
  const stopDates = window.filter((bar) => bar.low <= rec.stop_loss).map((bar) => bar.trade_date);

  if (targetDates.length && (!stopDates.length || targetDates[0] <= stopDates[0])) {
    return { ...base, status: "target", via: "bars", date: targetDates[0], fetched_at: null };
  }
  if (stopDates.length) {
    return { ...base, status: "stop", via: "bars", date: stopDates[0], fetched_at: null };
  }

  if (window.length < sessions && quote && quote.market_date && quote.market_date > rec.as_of) {
    const high = Math.max(quote.price, quote.high ?? quote.price);
    const low = Math.min(quote.price, quote.low ?? quote.price);
    if (high >= rec.target_price) {
      return { ...base, status: "target", via: "live", date: quote.market_date, fetched_at: quote.fetched_at };
    }
    if (low <= rec.stop_loss) {
      return { ...base, status: "stop", via: "live", date: quote.market_date, fetched_at: quote.fetched_at };
    }
  }

  return { ...base, status: window.length >= sessions ? "expired" : "open", via: null, date: null, fetched_at: null };
}

export function summarize(items: Tracked[]): TrackingSummary {
  const count = (status: TrackStatus) => items.filter((item) => item.status === status).length;
  const hit = count("target");
  return {
    items,
    total: items.length,
    hit,
    stopped: count("stop"),
    expired: count("expired"),
    open: count("open"),
    hitRatePct: items.length ? (hit / items.length) * 100 : null,
  };
}
