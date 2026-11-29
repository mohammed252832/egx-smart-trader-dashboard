"use client";

import { useState } from "react";
import { egp, fmt, fmtInt, pct } from "@/lib/tools/format";
import { parseNumber, positionSize } from "@/lib/tools/calc";
import { Alert, blank, Empty, Hero, NumberField, Panel, Stat, ToolGrid } from "../ui";

export function Calculator() {
  const [capital, setCapital] = useState("100000");
  const [riskPct, setRiskPct] = useState("1");
  const [entry, setEntry] = useState("20");
  const [stop, setStop] = useState("18");

  const ready = ![capital, riskPct, entry, stop].some(blank);
  const result = ready
    ? positionSize({ capital: parseNumber(capital), riskPct: parseNumber(riskPct), entry: parseNumber(entry), stop: parseNumber(stop) })
    : null;
  const riskValue = parseNumber(riskPct);

  return (
    <ToolGrid
      inputs={
        <Panel title="حسابات الصفقة">
          <NumberField id="ps-capital" label="إجمالي رأس المال" value={capital} onChange={setCapital} suffix="ج.م" />
          <NumberField
            id="ps-risk"
            label="نسبة المخاطرة لكل صفقة"
            value={riskPct}
            onChange={setRiskPct}
            suffix="%"
            hint="المحترفون يلتزمون عادة بين 0.5% و2% من رأس المال في الصفقة الواحدة."
          />
          <NumberField id="ps-entry" label="سعر الدخول" value={entry} onChange={setEntry} suffix="ج.م" />
          <NumberField id="ps-stop" label="وقف الخسارة" value={stop} onChange={setStop} suffix="ج.م" />
        </Panel>
      }
      results={
        !result ? (
          <Empty message="أدخل رأس المال وسعر الدخول ووقف الخسارة لتعرف العدد المناسب من الأسهم." />
        ) : !result.ok ? (
          <Alert tone="error">{result.error}</Alert>
        ) : (
          <>
            <Hero
              label="عدد الأسهم المناسب"
              value={`${fmtInt(result.shares)} سهم`}
              sub={`قيمة الصفقة ${egp(result.positionValue)}، وهي ${pct(result.positionPctOfCapital, 1)} من رأس مالك.`}
            />
            {result.shares === 0 && <Alert tone="warn">ميزانية المخاطرة لا تكفي سهماً واحداً بهذه المسافة بين الدخول والوقف.</Alert>}
            {result.limitedByCapital && result.shares > 0 && (
              <Alert tone="info">الوقف قريب جداً من الدخول، فحدّ رأس المال هو الذي قيّد العدد، وليست ميزانية المخاطرة.</Alert>
            )}
            {result.positionPctOfCapital > 15 && (
              <Alert tone="warn">
                حجم الصفقة يتجاوز 15% من محفظتك. سيولة بعض الأسهم في البورصة محدودة، فقد يصعب الخروج بالسعر المطلوب وقت الحاجة.
              </Alert>
            )}
            {riskValue > 3 && <Alert tone="warn">نسبة مخاطرة أعلى من 3% في صفقة واحدة تعرّض حسابك لتراجع كبير بعد سلسلة خسائر قصيرة.</Alert>}

            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="ميزانية المخاطرة" value={egp(result.riskAmount)} tone="warn" />
              <Stat label="الخسارة الفعلية عند الوقف" value={`${egp(result.actualRisk)} (${pct(result.actualRiskPct)})`} tone="down" />
              <Stat label="الخطر لكل سهم" value={`${fmt(result.riskPerShare)} ج.م`} />
              <Stat label="قيمة الصفقة" value={egp(result.positionValue)} tone="brand" />
            </div>

            <div className="card p-5">
              <p className="mb-3 text-sm font-semibold">لو غيّرت نسبة المخاطرة</p>
              <ul className="grid grid-cols-3 gap-3 text-center">
                {result.scenarios.map((scenario) => (
                  <li key={scenario.riskPct} className="rounded-xl border border-line bg-page/60 p-3">
                    <p className="text-xs text-muted">{scenario.riskPct}%</p>
                    <p dir="ltr" className="mt-1 text-lg font-bold">{fmtInt(scenario.shares)}</p>
                    <p className="text-xs text-muted">سهم</p>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )
      }
    />
  );
}
