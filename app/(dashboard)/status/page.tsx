import type { Metadata } from "next";
import { formatCairoDateTime } from "@/lib/market-time";
import { getDashboardDataOnce, getDataNotices } from "@/lib/notices";

export const metadata: Metadata = { title: "حالة البيانات | MW Smart Trader" };
export const instant = false;

export default async function StatusPage() {
  const notices = await getDataNotices();
  let summary: Awaited<ReturnType<typeof getDashboardDataOnce>> | null = null;
  try {
    summary = await getDashboardDataOnce();
  } catch {
    summary = null;
  }

  const rows: Array<[string, string]> = summary
    ? [
        ["تاريخ آخر جلسة محلَّلة", summary.marketDate ?? "—"],
        ["آخر جلسة مكتملة", summary.expectedSession ?? "—"],
        ["آخر تشغيل ناجح للتحليل", formatCairoDateTime(summary.lastRunAt)],
        ["آخر تحديث ناجح للأسعار", formatCairoDateTime(summary.marketRefresh?.last_success_at ?? null)],
        ["وقت بيانات المصدر", formatCairoDateTime(summary.marketRefresh?.source_timestamp ?? null)],
      ]
    : [];

  return (
    <main dir="rtl" className="min-h-screen">
      <section className="brand-backdrop border-b border-line">
        <div className="mx-auto max-w-4xl px-4 py-10 sm:px-8">
          <p className="text-sm font-bold text-brand">حالة البيانات</p>
          <h1 className="mt-2 text-3xl font-bold">هل بيانات السوق محدّثة؟</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">
            هنا تظهر مشكلات حداثة البيانات وأخطاء مصادر الأسعار، حتى لا تزدحم بها الصفحة الرئيسية.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-8">
        <section aria-labelledby="issues-title">
          <h2 id="issues-title" className="mb-3 text-lg font-bold">التنبيهات الحالية</h2>
          {notices.length === 0 ? (
            <p className="rounded-xl border border-up/30 bg-up-soft p-4 text-sm text-up" role="status">
              لا توجد مشكلات. البيانات المعروضة محدّثة.
            </p>
          ) : (
            <ul className="space-y-3">
              {notices.map((notice) => (
                <li
                  key={notice.id}
                  className={`rounded-xl border p-4 text-sm leading-7 ${notice.level === "error" ? "border-down/30 bg-down-soft text-down" : "border-warn/30 bg-warn-soft text-warn"}`}
                >
                  <p className="font-bold">{notice.title}</p>
                  <p className="mt-1">{notice.body}</p>
                  {notice.details && (
                    <details className="mt-3">
                      <summary className="cursor-pointer text-xs font-semibold underline-offset-2 hover:underline">التفاصيل التقنية</summary>
                      <p dir="ltr" className="mt-2 break-words text-left text-xs leading-6">{notice.details}</p>
                    </details>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        {rows.length > 0 && (
          <section aria-labelledby="facts-title">
            <h2 id="facts-title" className="mb-3 text-lg font-bold">ملخص التحديث</h2>
            <dl className="card divide-y divide-line">
              {rows.map(([label, value]) => (
                <div key={label} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-sm">
                  <dt className="text-muted">{label}</dt>
                  <dd dir="ltr" className="font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    </main>
  );
}
