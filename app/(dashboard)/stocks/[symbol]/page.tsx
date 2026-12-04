import { QuantSummary } from "@/app/quant-summary";
import { getDashboardDataOnce } from "@/lib/notices";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AutoRefresh } from "@/app/auto-refresh";
import { getStockChartData } from "@/lib/market-data";
import { MonthlyChart } from "./monthly-chart";

export const instant = false;

export default async function StockPage({
  params,
}: {
  params: Promise<{ symbol: string }>;
}) {
  const { symbol } = await params;
  if (!/^[A-Za-z0-9]{1,12}$/.test(symbol)) notFound();
  const stock = await getStockChartData(symbol);
  if (!stock) notFound();

  const dashboard = await getDashboardDataOnce();
  const pick = dashboard.recommendations.find((row) => row.symbol === stock.symbol);
  const sources = [...new Set(stock.bars.flatMap((bar) => bar.sources))];

  return (
    <main dir="rtl" className="min-h-screen px-5 py-10 sm:px-8">
      <AutoRefresh />
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link href="/market" className="text-sm font-semibold text-brand hover:underline">← العودة لآخر تحديث السوق</Link>
          <a
            href={`https://www.mubasher.info/markets/EGX/stocks/${encodeURIComponent(stock.symbol)}/announcements/`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-brand hover:underline"
          >
            إفصاحات السهم على مباشر
          </a>
          <Link href="/charts" className="text-sm text-muted hover:text-ink">اختيار سهم آخر</Link>
        </div>
        <header className="mb-8">
          <p className="text-sm font-semibold text-brand">الرسم الشهري · {stock.symbol}</p>
          <h1 className="mt-2 text-3xl font-bold">{stock.name}</h1>
          <p className="mt-2 text-sm text-muted">{stock.sector ?? "قطاع غير متاح"} · آخر {stock.bars.length} شهراً متاحاً</p>
        </header>

        {pick && <section className="card mb-6 p-5">
          <h2 className="font-semibold">توصية {pick.as_of} · الهدف {pick.target_price} جنيه</h2>
          <QuantSummary metrics={pick} />
        </section>}

        {stock.bars.length === 0 ? (
          <div className="card p-10 text-center">
            <p className="font-bold">لا يوجد تاريخ شهري منشور لهذا السهم بعد.</p>
            <p className="mt-3 text-sm text-muted">سيظهر هنا تلقائياً بعد جمع بيانات يومية حقيقية كافية من Yahoo Finance أو المصادر المدعومة.</p>
          </div>
        ) : (
          <MonthlyChart bars={stock.bars} />
        )}

        <footer className="mt-10 border-t border-line py-6 text-center text-xs leading-6 text-muted">
          المصدر: {sources.length ? sources.join(" + ") : "غير متاح"}. أداة بحث وتحليل، وليست نصيحة استثمارية.
        </footer>
      </div>
    </main>
  );
}
