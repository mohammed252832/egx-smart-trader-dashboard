import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import { getSupabaseServerClient } from "./supabase";
import {
  dedupePerformanceRows,
  summarizePerformance,
  type EvaluatedOutcome,
  type PerformanceRow,
} from "./performance";
import type { PerformanceResult } from "./types";

type OutcomeRow = {
  outcome: string;
  return_pct: number | string;
  hit_target: boolean;
  hit_stop: boolean;
  exit_date: string;
  evaluated_at: string;
};

type RecommendationRow = {
  symbol: string;
  as_of: string;
  created_at: string;
  signal: string;
  recommendation_outcomes: OutcomeRow | OutcomeRow[] | null;
};

function isEvaluatedOutcome(value: string): value is EvaluatedOutcome {
  return value === "win" || value === "loss" || value === "flat";
}

/**
 * Historical performance of every evaluated recommendation, deduplicated by
 * (as_of, symbol). Uses only stored outcomes; it never estimates missing data.
 */
export const getPerformance = cache(async (): Promise<PerformanceResult> => {
  try {
    await connection();
    const supabase = await getSupabaseServerClient();
    if (!supabase) return { ok: false };

    const { data, error } = await supabase
      .from("recommendations")
      .select(
        "symbol,as_of,created_at,signal,recommendation_outcomes!inner(outcome,return_pct,hit_target,hit_stop,exit_date,evaluated_at)",
      )
      .order("created_at", { ascending: false })
      .limit(5000);

    if (error) {
      console.error("Performance read failed", error.message);
      return { ok: false };
    }

    const rows: PerformanceRow[] = [];
    for (const raw of (data ?? []) as RecommendationRow[]) {
      const outcome = Array.isArray(raw.recommendation_outcomes)
        ? raw.recommendation_outcomes[0]
        : raw.recommendation_outcomes;
      if (!outcome || !isEvaluatedOutcome(outcome.outcome)) continue;
      const returnPct = Number(outcome.return_pct);
      if (!Number.isFinite(returnPct)) continue;
      rows.push({
        symbol: raw.symbol,
        as_of: raw.as_of,
        created_at: raw.created_at,
        signal: raw.signal,
        outcome: outcome.outcome,
        return_pct: returnPct,
        hit_target: Boolean(outcome.hit_target),
        hit_stop: Boolean(outcome.hit_stop),
        exit_date: outcome.exit_date,
      });
    }

    return { ok: true, stats: summarizePerformance(dedupePerformanceRows(rows)) };
  } catch (error) {
    console.error("Performance read failed", error);
    return { ok: false };
  }
});
