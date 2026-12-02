"use client";

import Link from "next/link";
import { useRef, useState } from "react";

type Position = { id: number; symbol: string; quantity: string; entry: string; target: string; stop: string };
type Field = Exclude<keyof Position, "id">;
const fields: { key: Field; label: string }[] = [
  { key: "symbol", label: "السهم" }, { key: "quantity", label: "الكمية" },
  { key: "entry", label: "سعر الدخول" }, { key: "target", label: "الهدف" }, { key: "stop", label: "وقف الخسارة" },
];
const blank = (id: number): Position => ({ id, symbol: "", quantity: "", entry: "", target: "", stop: "" });
const format = new Intl.NumberFormat("ar-EG", { maximumFractionDigits: 2 });

function calculate(row: Position) {
  const [quantity, entry, target, stop] = [row.quantity, row.entry, row.target, row.stop].map(Number);
  if (!row.symbol.trim() || ![quantity, entry, target, stop].every(Number.isFinite) ||
      !Number.isSafeInteger(quantity) || quantity <= 0 || stop <= 0 || stop >= entry || target <= entry) return null;
  const cost = entry * quantity;
  const loss = (entry - stop) * quantity;
  const gain = (target - entry) * quantity;
  return [cost, loss, gain].every(Number.isFinite) ? { quantity, cost, loss, gain } : null;
}

export default function PortfolioPage() {
  const [positions, setPositions] = useState<Position[]>(() => [blank(0)]);
  const [portfolioValue, setPortfolioValue] = useState("");
  const nextId = useRef(1);
  const results = positions.map(calculate);
  const valid = results.filter((item) => item !== null);
  const totals = valid.reduce((sum, item) => ({
    cost: sum.cost + item.cost, quantity: sum.quantity + item.quantity, loss: sum.loss + item.loss,
  }), { cost: 0, quantity: 0, loss: 0 });
  const capital = Number(portfolioValue);
  const riskPercent = capital > 0 && Number.isFinite(capital) ? 100 * (totals.loss / capital) : null;
  let remaining = totals.loss;
  let minimumWinners = 0;
  for (const swing of valid.map(({ gain, loss }) => gain + loss).sort((a, b) => b - a)) {
    if (remaining <= 0) break;
    remaining -= swing;
    minimumWinners += 1;
  }
  const metrics: [string, string][] = [
    ["المخاطرة المفتوحة", valid.length ? format.format(totals.loss) + " ج.م" : "—"],
    ["من قيمة المحفظة", valid.length && riskPercent !== null ? format.format(riskPercent) + "%" : "—"],
    ["متوسط تكلفة الدخول للسهم", totals.quantity ? format.format(totals.cost / totals.quantity) + " ج.م" : "—"],
    ["أقل عدد مراكز رابحة للتعادل", valid.length ? format.format(minimumWinners) + " / " + format.format(valid.length) : "—"],
  ];

  return (
    <main dir="rtl" className="mx-auto min-h-screen max-w-7xl space-y-6 px-4 py-8 sm:px-8">
      <header>
        <Link href="/tools" className="text-sm text-brand hover:underline">العودة للأدوات</Link>
        <h1 className="mt-3 text-3xl font-bold">حاسبة المحفظة</h1>
        <p className="mt-2 text-sm leading-7 text-muted">أدخل مراكز الشراء المفتوحة لحساب الخسارة المحتملة عند الوقف. تظل البيانات في الصفحة حتى إغلاقها أو تحديثها.</p>
      </header>
      <section className="card space-y-4 p-5" aria-label="مراكز المحفظة">
        <label className="block max-w-xs text-sm font-semibold">
          قيمة المحفظة الحالية (ج.م)
          <input className="field mt-2" type="number" min="0" step="any" dir="ltr" value={portfolioValue}
            onChange={(event) => setPortfolioValue(event.target.value)} />
        </label>
        {positions.map((position, index) => (
          <fieldset key={position.id} className="rounded-xl border border-line p-4">
            <legend className="px-2 text-sm font-bold">مركز {format.format(index + 1)}</legend>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {fields.map(({ key, label }) => (
                <label key={key} className="text-sm">
                  {label}
                  <input className="field mt-1" value={position[key]} dir="ltr"
                    type={key === "symbol" ? "text" : "number"} min={key === "symbol" ? undefined : 0}
                    step={key === "quantity" ? 1 : "any"}
                    onChange={(event) => {
                      const value = event.target.value;
                      setPositions((rows) => rows.map((row) => row.id === position.id ? { ...row, [key]: value } : row));
                    }} />
                </label>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="text-muted">{results[index] ? "المخاطرة " + format.format(results[index].loss) + " ج.م" : "أدخل الكمية والسهم وأسعارًا تحقق: الوقف أقل من الدخول والهدف أعلى منه."}</span>
              <button type="button" className="btn-quiet" aria-label={"حذف مركز " + (index + 1)}
                onClick={() => setPositions((rows) => rows.filter((row) => row.id !== position.id))}>حذف</button>
            </div>
          </fieldset>
        ))}
        <button type="button" className="btn-quiet" onClick={() => {
          const id = nextId.current++;
          setPositions((rows) => [...rows, blank(id)]);
        }}>إضافة مركز</button>
      </section>
      <section aria-label="ملخص المحفظة" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {metrics.map(([label, value]) => (
          <div key={label} className="card p-4"><p className="text-sm text-muted">{label}</p><p className="mt-2 text-xl font-bold">{value}</p></div>
        ))}
      </section>
      <p className="text-sm leading-7 text-muted">الحساب يشمل {format.format(valid.length)} من {format.format(positions.length)} مراكز. التعادل يفترض وصول المراكز ذات الأثر الأكبر إلى أهدافها ووصول الباقي إلى الوقف. متوسط الدخول موزون بالكميات، والحساب قبل العمولات وفروق التنفيذ.</p>
    </main>
  );
}
