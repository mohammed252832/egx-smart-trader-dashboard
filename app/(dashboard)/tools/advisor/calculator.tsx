"use client";

import Link from "next/link";
import { useState } from "react";
import { allocate, parseNumber, type AssetKey, type Goal, type RiskLevel } from "@/lib/tools/calc";
import { egp } from "@/lib/tools/format";
import { Alert, blank, Empty, NumberField, Panel, Segmented, ToolGrid } from "../ui";

const RISK_HINT: Record<RiskLevel, string> = {
  low: "حماية رأس المال أولاً، مع قبول نمو أبطأ.",
  medium: "توازن بين النمو والاستقرار، يناسب أغلب المستثمرين.",
  high: "نمو أعلى مقابل تقلبات كبيرة قد تدوم شهوراً.",
};

const GOAL_HINT: Record<Goal, string> = {
  growth: "تعظيم قيمة رأس المال مع الزمن.",
  income: "دخل دوري من الفوائد والتوزيعات.",
  preserve: "الحفاظ على قيمة ما لديك قبل التفكير في الربح.",
};

const ASSETS: Record<AssetKey, { label: string; hint: string; bar: string; text: string }> = {
  equities: { label: "أسهم البورصة المصرية", hint: "للنمو على المدى المتوسط والطويل، وتتذبذب أكثر من غيرها.", bar: "bg-brand", text: "text-brand" },
  fixed: { label: "شهادات وودائع وصناديق نقدية", hint: "دخل أكثر استقراراً وتذبذب أقل.", bar: "bg-cyan", text: "text-cyan" },
  gold: { label: "الذهب", hint: "تنويع يحمي جزءاً من القوة الشرائية في الأزمات.", bar: "bg-warn", text: "text-warn" },
  cash: { label: "سيولة وطوارئ", hint: "للفرص والاحتياجات القريبة. صندوق طوارئك (6 إلى 9 شهور) يفضل أن يكون منفصلاً عن المحفظة.", bar: "bg-up", text: "text-up" },
};

export function Calculator() {
  const [capital, setCapital] = useState("100000");
  const [risk, setRisk] = useState<RiskLevel>("medium");
  const [goal, setGoal] = useState<Goal>("growth");
  const [years, setYears] = useState("10");

  const ready = !blank(capital) && !blank(years);
  const result = ready ? allocate({ capital: parseNumber(capital), risk, goal, years: parseNumber(years) }) : null;

  return (
    <ToolGrid
      inputs={
        <Panel title="ملفك الاستثماري">
          <NumberField id="adv-capital" label="رأس المال" value={capital} onChange={setCapital} suffix="ج.م" />
          <Segmented
            label="مستوى تحمّل المخاطرة"
            value={risk}
            onChange={setRisk}
            options={[
              { value: "low", label: "منخفض" },
              { value: "medium", label: "متوسط" },
              { value: "high", label: "عالٍ" },
            ]}
            hint={RISK_HINT[risk]}
          />
          <Segmented
            label="هدفك"
            value={goal}
            onChange={setGoal}
            options={[
              { value: "growth", label: "نمو" },
              { value: "income", label: "دخل" },
              { value: "preserve", label: "حفظ رأس المال" },
            ]}
            hint={GOAL_HINT[goal]}
          />
          <NumberField id="adv-years" label="مدة الاستثمار" value={years} onChange={setYears} suffix="سنة" hint="رقم صحيح من 1 إلى 50." />
        </Panel>
      }
      results={
        !result ? (
          <Empty message="أدخل رأس مالك ومدة الاستثمار لنقترح عليك توزيعاً." />
        ) : !result.ok ? (
          <Alert tone="error">{result.error}</Alert>
        ) : (
          <>
            <div className="card-raised p-5 sm:p-6">
              <p className="text-sm text-muted">التوزيع المقترح لرأس مالك</p>
              <div dir="ltr" className="mt-4 flex h-12 overflow-hidden rounded-xl" role="img" aria-label="توزيع الأصول">
                {result.slices
                  .filter((slice) => slice.pct > 0)
                  .map((slice) => (
                    <div
                      key={slice.key}
                      className={`flex items-center justify-center text-sm font-bold text-[#0a1220] ${ASSETS[slice.key].bar}`}
                      style={{ width: `${slice.pct}%` }}
                      title={`${ASSETS[slice.key].label}: ${slice.pct}%`}
                    >
                      {slice.pct >= 8 ? `${slice.pct}%` : ""}
                    </div>
                  ))}
              </div>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2">
              {result.slices.map((slice) => (
                <li key={slice.key} className="card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold">{ASSETS[slice.key].label}</p>
                    <span dir="ltr" className={`font-display text-2xl font-bold ${ASSETS[slice.key].text}`}>{slice.pct}%</span>
                  </div>
                  <p dir="ltr" className="mt-1 text-start text-base font-bold">{egp(slice.amount, 0)}</p>
                  <p className="mt-2 text-xs leading-5 text-muted">{ASSETS[slice.key].hint}</p>
                </li>
              ))}
            </ul>

            <div className="card p-5">
              <p className="mb-3 text-sm font-semibold">حدود المخاطرة</p>
              <dl className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-page/60 p-4">
                  <dt className="text-xs text-muted">أقصى خسارة في الصفقة الواحدة</dt>
                  <dd dir="ltr" className="mt-1.5 text-start text-lg font-bold text-warn">
                    {result.riskPerTradePct}% = {egp(result.riskPerTradeAmount, 0)}
                  </dd>
                </div>
                <div className="rounded-xl border border-line bg-page/60 p-4">
                  <dt className="text-xs text-muted">أقصى حصة لسهم واحد</dt>
                  <dd dir="ltr" className="mt-1.5 text-start text-lg font-bold text-brand">
                    {result.singleStockCapPct}% من حصة الأسهم
                  </dd>
                  <p className="mt-1 text-xs text-muted">أي نحو {result.singleStockCapOfPortfolioPct}% من المحفظة كلها.</p>
                </div>
              </dl>
              <ul className="mt-4 space-y-1 text-sm leading-7 text-muted">
                <li>وزّع حصة الأسهم على {result.minStocks} أسهم مختلفة على الأقل، من قطاعات متنوعة.</li>
              </ul>
              <Link href="/tools/position-size" className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">
                احسب حجم كل صفقة بهذه النسبة ←
              </Link>
            </div>

            <ul className="space-y-2">
              {result.notes.map((note) => (
                <li key={note}>
                  <Alert tone="info">{note}</Alert>
                </li>
              ))}
            </ul>
          </>
        )
      }
    />
  );
}
