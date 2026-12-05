import type { PerformanceStats } from "./types";

export type EvaluatedOutcome = "win" | "loss" | "flat";

export type PerformanceRow = {
  symbol: string;
  as_of: string;
  created_at: string;
  signal: string;
  outcome: EvaluatedOutcome;
  return_pct: number;
  hit_target: boolean;
  hit_stop: boolean;
  exit_date: string;
};

/**
 * The pipeline may publish the same symbol more than once for the same market date
 * when a run is recomputed. Keep the most recently published row for each
 * (as_of, symbol) pair so performance is not weighted by duplicate runs.
 */
export function dedupePerformanceRows(rows: PerformanceRow[]): PerformanceRow[] {
  const latest = new Map<string, PerformanceRow>();
  for (const row of rows) {
    const key = `${row.as_of}|${row.symbol}`;
    const current = latest.get(key);
    if (!current || row.created_at > current.created_at) {
      latest.set(key, row);
    }
  }
  return [...latest.values()].sort(
    (a, b) => a.as_of.localeCompare(b.as_of) || a.symbol.localeCompare(b.symbol),
  );
}

export function summarizePerformance(rows: PerformanceRow[]): PerformanceStats {
  const wins = rows.filter((row) => row.outcome === "win").length;
  const losses = rows.filter((row) => row.outcome === "loss").length;
  const flats = rows.filter((row) => row.outcome === "flat").length;
  const decided = wins + losses;
  const uniqueTrades = rows.length;
  const targetHits = rows.filter((row) => row.hit_target).length;
  const stopHits = rows.filter((row) => row.hit_stop).length;
  const totalReturn = rows.reduce((sum, row) => sum + row.return_pct, 0);

  return {
    uniqueTrades,
    wins,
    losses,
    flats,
    winRate: decided > 0 ? (wins / decided) * 100 : null,
    winRateIncludingFlats: uniqueTrades > 0 ? (wins / uniqueTrades) * 100 : null,
    avgReturn: uniqueTrades > 0 ? totalReturn / uniqueTrades : null,
    targetHits,
    stopHits,
    targetHitRate: uniqueTrades > 0 ? (targetHits / uniqueTrades) * 100 : null,
    stopHitRate: uniqueTrades > 0 ? (stopHits / uniqueTrades) * 100 : null,
    firstAsOf: rows[0]?.as_of ?? null,
    lastAsOf: rows[rows.length - 1]?.as_of ?? null,
  };
}
