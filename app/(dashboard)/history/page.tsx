import Link from "next/link";
import { connection } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

export const instant = false;
const labels = { win: "نجحت", loss: "لم تنجح", flat: "انتهت دون تغير ملحوظ", open: "بانتظار التقييم" };
type Result = { outcome: keyof typeof labels };
const number = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 4 });
const percent = new Intl.NumberFormat("ar-EG", { style: "percent", maximumFractionDigits: 1 });

export default async function HistoryPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const params = await searchParams;
  const input = (key: string) => typeof params[key] === "string" ? params[key] : undefined;
  const symbol = (input("symbol") ?? "").trim().toUpperCase();
  const month = input("month") ?? "";
  const invalid = !/^[A-Z0-9]{0,12}$/.test(symbol) || (month !== "" && !/^[1-9][0-9]{3}-(0[1-9]|1[0-2])$/.test(month));
  const client = await getSupabaseServerClient();
  const query = client?.from("recommendations")
    .select("id,symbol,as_of,created_at,horizon_days,entry_price,target_price,stop_loss,result:recommendation_outcomes(outcome)")
    .order("as_of", { ascending: false }).order("created_at", { ascending: false });
  if (query && !invalid && symbol) query.eq("symbol", symbol);
  if (query && !invalid && month) {
    const next = new Date(month + "-01T00:00:00Z");
    next.setUTCMonth(next.getUTCMonth() + 1);
    query.gte("as_of", month + "-01").lt("as_of", next.toISOString().split("T")[0]);
  }
  type Row = NonNullable<Awaited<NonNullable<typeof query>>["data"]>[number];
  const rows: Row[] = [];
  let unavailable = !query;
  if (query && !invalid) {
    for (let offset = 0; ; ) {
      const { data, error } = await query.range(offset, offset + 499);
      if (error) {
        console.error("Recommendation history read failed", error.message);
        unavailable = true;
        break;
      }
      if (!data?.length) break;
      rows.push(...data);
      offset += data.length;
    }
  }
  const outcome = (row: Row) => {
    const value = (Array.isArray(row.result) ? row.result[0] : row.result) as Result | null | undefined;
    return value?.outcome ?? "open";
  };
  // Re-runs can publish the same symbol more than once for a market date. Keep the
  // most recent row per (as_of, symbol) so the summary is not inflated by duplicates.
  const uniqueRows = (() => {
    const latest = new Map<string, Row>();
    for (const row of rows) {
      const key = `${row.as_of}|${row.symbol}`;
      const current = latest.get(key);
      if (!current || row.created_at > current.created_at) latest.set(key, row);
    }
    return [...latest.values()].sort((a, b) =>
      a.as_of === b.as_of ? b.created_at.localeCompare(a.created_at) : b.as_of.localeCompare(a.as_of),
    );
  })();
  const duplicates = rows.length - uniqueRows.length;
  const evaluated = uniqueRows.filter((row) => outcome(row) !== "open").length;
  const won = uniqueRows.filter((row) => outcome(row) === "win").length;
  const lost = uniqueRows.filter((row) => outcome(row) === "loss").length;
  const decided = won + lost;
  const winRatePercent = decided > 0 ? (won / decided) * 100 : null;
  const pages = Math.max(1, Math.ceil(uniqueRows.length / 50));
  const requested = Number(input("page") ?? 1);
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(pages, requested)) : 1;
  const href = (index: number) => "/history?" + new URLSearchParams({ symbol, month, page: String(index) });

  return (
    <main dir="rtl" className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
      <header>
        <Link href="/" className="text-sm text-brand hover:underline">العودة للتوصيات الحالية</Link>
        <h1 className="mt-3 text-3xl font-bold">تاريخ التوصيات</h1>
      </header>
      <form action="/history" method="get" className="card flex flex-wrap items-end gap-4 p-4">
        <label className="text-sm">رمز السهم<input className="field mt-1" name="symbol" dir="ltr" placeholder="ETEL" maxLength={12} defaultValue={symbol} /></label>
        <label className="text-sm">شهر جلسة التوصية<input className="field mt-1" type="month" name="month" dir="ltr" defaultValue={month} /></label>
        <button type="submit" className="btn-quiet">تطبيق الفلاتر</button>
        {(symbol || month) && <Link href="/history" className="text-sm text-brand">مسح الفلاتر</Link>}
      </form>
      {unavailable || invalid ? <p role="alert" className="card p-4">{invalid ? "أدخل رمز سهم أو شهرًا صالحًا." : "تعذّر تحميل تاريخ التوصيات. حاول مرة أخرى."}</p> : <>
        <section aria-label="ملخص النتائج" className="grid gap-3 sm:grid-cols-3">
          {[["تم تقييمها", number.format(evaluated)], ["بانتظار التقييم", number.format(uniqueRows.length - evaluated)],
            ["نسبة النجاح من التوصيات المقيّمة", winRatePercent === null ? "—" : percent.format(winRatePercent)]].map(([label, value]) => (
            <div key={label} className="card p-4"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-xl font-bold">{value}</p></div>
          ))}
        </section>
        {duplicates > 0 && <p className="text-xs leading-6 text-muted">
          أُزيلت {number.format(duplicates)} صفوف مكررة ناتجة عن إعادة تشغيل التحليل لنفس الجلسة؛ يُحتسب أحدث صف لكل سهم في كل جلسة.
        </p>}
        {uniqueRows.length === 0 ? <p className="card p-4">لا توجد توصيات مطابقة.</p> : <div className="card overflow-x-auto">
          <table className="w-full whitespace-nowrap text-right text-sm">
            <thead className="border-b border-line text-muted"><tr>
              {["السهم", "جلسة التوصية", "مدة الاحتفاظ", "الدخول", "الهدف", "الوقف", "النتيجة"].map((label) => <th key={label} scope="col" className="p-3">{label}</th>)}
            </tr></thead>
            <tbody>{uniqueRows.slice((page - 1) * 50, page * 50).map((row) => (
              <tr key={row.id} className="border-b border-line last:border-0">
                <td className="p-3"><Link href={"/stocks/" + encodeURIComponent(row.symbol)} className="font-bold text-brand">{row.symbol}</Link></td>
                <td className="p-3" dir="ltr">{row.as_of}</td>
                <td className="p-3">{row.horizon_days === 1 ? "جلسة واحدة" : `${number.format(row.horizon_days)} جلسات`}</td>
                {[row.entry_price, row.target_price, row.stop_loss].map((value, index) => <td key={index} className="p-3">{number.format(Number(value))}</td>)}
                <td className="p-3">{labels[outcome(row)]}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>}
        {pages > 1 && <nav aria-label="صفحات التاريخ" className="flex items-center gap-4 text-sm">
          {page > 1 && <Link className="btn-quiet" href={href(page - 1)}>السابق</Link>}
          <span>صفحة {number.format(page)} من {number.format(pages)}</span>
          {page < pages && <Link className="btn-quiet" href={href(page + 1)}>التالي</Link>}
        </nav>}
      </>}
    </main>
  );
}
