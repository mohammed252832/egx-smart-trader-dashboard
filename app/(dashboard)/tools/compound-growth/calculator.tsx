"use client";

import { useState } from "react";
import { palette } from "@/lib/palette";
import { compoundGrowth, parseNumber, type GrowthPoint } from "@/lib/tools/calc";
import { egp, fmt, fmtInt } from "@/lib/tools/format";
import { Alert, blank, Empty, Hero, NumberField, Panel, Stat, ToolGrid } from "../ui";

function compact(value: number) {
  if (value >= 1_000_000) return `${fmt(value / 1_000_000, 1)}M`;
  if (value >= 1_000) return `${fmt(value / 1_000, 0)}K`;
  return fmt(value, 0);
}

function GrowthChart({ series }: { series: GrowthPoint[] }) {
  const width = 640;
  const height = 260;
  const pad = { top: 16, right: 16, bottom: 32, left: 52 };
  const max = Math.max(...series.map((point) => point.value), 1);
  const x = (index: number) => pad.left + (index * (width - pad.left - pad.right)) / Math.max(1, series.length - 1);
  const y = (value: number) => pad.top + (1 - value / max) * (height - pad.top - pad.bottom);
  const base = height - pad.bottom;
  const area = (pick: (point: GrowthPoint) => number) =>
    `M${x(0)} ${base} ${series.map((point, index) => `L${x(index).toFixed(1)} ${y(pick(point)).toFixed(1)}`).join(" ")} L${x(series.length - 1)} ${base} Z`;
  const step = Math.max(1, Math.ceil(series.length / 8));

  return (
    <div dir="ltr" className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[480px]" role="img" aria-label="رسم نمو الاستثمار: إجمالي الإيداعات مقابل القيمة الكلية عبر السنين">
        {[0, 1, 2, 3].map((tick) => {
          const value = (max * tick) / 3;
          return (
            <g key={tick}>
              <line x1={pad.left} x2={width - pad.right} y1={y(value)} y2={y(value)} stroke={palette.grid} />
              <text x={pad.left - 8} y={y(value) + 4} textAnchor="end" fill={palette.axis} fontSize="11">{compact(value)}</text>
            </g>
          );
        })}
        <path d={area((point) => point.value)} fill={palette.warn} fillOpacity="0.85" />
        <path d={area((point) => point.deposits)} fill={palette.brand} fillOpacity="0.9" />
        {series.map((point, index) =>
          index % step === 0 || index === series.length - 1 ? (
            <text key={point.year} x={x(index)} y={height - 10} textAnchor="middle" fill={palette.axis} fontSize="11">{point.year}</text>
          ) : null,
        )}
      </svg>
    </div>
  );
}

export function Calculator() {
  const [initial, setInitial] = useState("5000");
  const [monthly, setMonthly] = useState("1000");
  const [annual, setAnnual] = useState("15");
  const [years, setYears] = useState("10");
  const [inflation, setInflation] = useState("");

  const ready = !blank(annual) && !blank(years);
  const result = ready
    ? compoundGrowth({
        initial: blank(initial) ? 0 : parseNumber(initial),
        monthly: blank(monthly) ? 0 : parseNumber(monthly),
        annualPct: parseNumber(annual),
        years: parseNumber(years),
        inflationPct: blank(inflation) ? 0 : parseNumber(inflation),
      })
    : null;

  const milestones = result && result.ok
    ? [10, 20, 30].map((milestone) => {
        const projection = compoundGrowth({
          initial: blank(initial) ? 0 : parseNumber(initial),
          monthly: blank(monthly) ? 0 : parseNumber(monthly),
          annualPct: parseNumber(annual),
          years: milestone,
          inflationPct: 0,
        });
        return projection.ok ? { years: milestone, value: projection.finalValue, deposits: projection.totalDeposits } : null;
      })
    : [];

  return (
    <ToolGrid
      inputs={
        <Panel title="بيانات الاستثمار">
          <NumberField id="cg-initial" label="المبلغ الابتدائي" value={initial} onChange={setInitial} suffix="ج.م" />
          <NumberField id="cg-monthly" label="الإيداع الشهري" value={monthly} onChange={setMonthly} suffix="ج.م" />
          <NumberField
            id="cg-annual"
            label="العائد السنوي المتوقع"
            value={annual}
            onChange={setAnnual}
            suffix="%"
            hint="افتراض منك وليس وعداً بعائد. العوائد الفعلية تتفاوت من سنة لأخرى."
          />
          <NumberField id="cg-years" label="عدد السنوات" value={years} onChange={setYears} suffix="سنة" hint="رقم صحيح من 1 إلى 50." />
          <NumberField id="cg-inflation" label="التضخم السنوي المتوقع (اختياري)" value={inflation} onChange={setInflation} suffix="%" hint="أدخله لترى قوة شراء المبلغ النهائي بأسعار اليوم." />
        </Panel>
      }
      results={
        !result ? (
          <Empty message="أدخل العائد السنوي وعدد السنوات لترى نمو استثمارك." />
        ) : !result.ok ? (
          <Alert tone="error">{result.error}</Alert>
        ) : (
          <>
            <Hero
              label="القيمة المتوقعة بعد المدة"
              value={`${fmtInt(result.finalValue)} ج.م`}
              tone="warn"
              sub={result.multiple === null ? undefined : `أي ${fmt(result.multiple)} ضعف ما أودعته.`}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="إجمالي ما أودعته" value={egp(result.totalDeposits, 0)} tone="brand" />
              <Stat label="إجمالي الأرباح" value={egp(result.totalProfit, 0)} tone="up" />
              {result.realValue !== null && <Stat label="القيمة بقوة شراء اليوم" value={egp(result.realValue, 0)} tone="warn" />}
            </div>
            <div className="card p-5">
              <p className="mb-3 text-sm font-semibold">نمو استثمارك سنة بسنة</p>
              <GrowthChart series={result.series} />
              <p className="mt-3 flex flex-wrap gap-5 text-xs text-muted">
                <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-brand" /> ما أودعته</span>
                <span className="flex items-center gap-2"><i className="h-3 w-3 rounded-sm bg-warn" /> الأرباح المتراكمة</span>
              </p>
              <div className="mt-5 border-t border-line pt-4">
                <p className="mb-3 text-sm font-semibold">قوة الوقت بنفس أرقامك</p>
                <ul className="grid grid-cols-3 gap-3 text-center">
                  {milestones.map((item) =>
                    item ? (
                      <li key={item.years} className="rounded-xl border border-line bg-page/60 p-3">
                        <p className="text-xs text-muted">بعد {item.years} سنة</p>
                        <p dir="ltr" className="mt-1 text-sm font-bold text-warn sm:text-base">{compact(item.value)}</p>
                        <p dir="ltr" className="text-[11px] text-muted">من {compact(item.deposits)} مودَع</p>
                      </li>
                    ) : null,
                  )}
                </ul>
              </div>
              <details className="mt-4">
                <summary className="cursor-pointer text-sm font-semibold text-brand">عرض الجدول</summary>
                <div className="mt-3 max-h-64 overflow-auto">
                  <table className="w-full text-right text-sm">
                    <thead>
                      <tr className="border-b border-line text-xs text-muted">
                        <th className="p-2 font-semibold">السنة</th>
                        <th className="p-2 font-semibold">الإيداعات</th>
                        <th className="p-2 font-semibold">القيمة</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.series.map((point) => (
                        <tr key={point.year} className="border-b border-line/60">
                          <td className="p-2">{point.year}</td>
                          <td className="p-2" dir="ltr">{fmtInt(point.deposits)}</td>
                          <td className="p-2" dir="ltr">{fmtInt(point.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </details>
            </div>
          </>
        )
      }
    />
  );
}
