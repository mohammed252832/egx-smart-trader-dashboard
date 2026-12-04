import type { QuantMetrics } from "@/lib/types";

const labels = { "Strong Buy": "شراء قوي", Buy: "شراء", Neutral: "محايد", Avoid: "تجنّب" };
const format = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });
function pct(value: number | null) {
  return value === null ? "—" : `${format.format(value)}٪`;
}

export function QuantSummary({ metrics }: { metrics: QuantMetrics }) {
  return <dl className="mt-2 space-y-1 text-xs text-muted">
    <div><dt className="inline">احتمال الإغلاق عند الهدف أو فوقه </dt><dd className="inline">{pct(metrics.winProbability)}</dd></div>
    <div><dt className="inline">الحصة المقترحة من المحفظة </dt><dd className="inline">{pct(metrics.recommendedAllocation)}</dd></div>
    <div><dt className="inline">الزخم اليومي المقدّر </dt><dd className="inline">{pct(metrics.filteredDrift)}</dd></div>
    <div><dt className="inline">إشارة كيلي </dt><dd className="inline">{metrics.signalStrength ? labels[metrics.signalStrength] : "—"}</dd></div>
  </dl>;
}
