import type { QuantMetrics } from "./types";

function percentage(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

export function readQuantMetrics(value: unknown): QuantMetrics {
  const row = (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;
  const signal = row.signalStrength;
  return {
    filteredDrift: percentage(row.filteredDrift),
    winProbability: percentage(row.winProbability),
    recommendedAllocation: percentage(row.recommendedAllocation),
    netExpectedReturn: percentage(row.netExpectedReturn),
    signalStrength: signal === "Strong Buy" || signal === "Buy" || signal === "Neutral" || signal === "Avoid"
      ? signal : null,
  };
}
