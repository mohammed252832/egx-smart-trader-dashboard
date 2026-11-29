"use client";

import { useState } from "react";
import { fmt, egp, pct, signed } from "@/lib/tools/format";
import { parseNumber, riskReward, type Direction } from "@/lib/tools/calc";
import { Alert, blank, Empty, Hero, NumberField, Panel, Segmented, Stat, ToolGrid } from "../ui";

export function Calculator() {
  const [direction, setDirection] = useState<Direction>("long");
  const [entry, setEntry] = useState("100");
  const [stop, setStop] = useState("95");
  const [target, setTarget] = useState("115");
  const [quantity, setQuantity] = useState("100");
  const [winRate, setWinRate] = useState("");

  const ready = !blank(entry) && !blank(stop) && !blank(target);
  const result = ready
    ? riskReward({
        direction,
        entry: parseNumber(entry),
        stop: parseNumber(stop),
        target: parseNumber(target),
        quantity: blank(quantity) ? null : parseNumber(quantity),
        winRatePct: blank(winRate) ? null : parseNumber(winRate),
      })
    : null;

  const verdict = (ratio: number) => {
    if (ratio < 1) return { text: "ضعيفة: تخاطر بأكثر مما تتوقع كسبه.", tone: "down" as const };
    if (ratio < 2) return { text: "مقبولة، لكنها تحتاج نسبة نجاح مرتفعة لتعمل لصالحك.", tone: "warn" as const };
    if (ratio < 3) return { text: "جيدة: يكفيك أن تنجح في أقل من نصف صفقاتك.", tone: "up" as const };
    return { text: "ممتازة على الورق. تأكد أن الهدف واقعي وليس متفائلاً.", tone: "up" as const };
  };

  return (
    <ToolGrid
      inputs={
        <Panel title="بيانات الصفقة">
          <Segmented
            label="اتجاه الصفقة"
            value={direction}
            onChange={setDirection}
            options={[
              { value: "long", label: "شراء (Long)" },
              { value: "short", label: "بيع على المكشوف (Short)" },
            ]}
            hint="في البورصة المصرية يكون الشراء هو الأكثر استخداماً."
          />
          <NumberField id="rr-entry" label="سعر الدخول" value={entry} onChange={setEntry} suffix="ج.م" />
          <NumberField id="rr-stop" label="وقف الخسارة (Stop Loss)" value={stop} onChange={setStop} suffix="ج.م" />
          <NumberField id="rr-target" label="الهدف (Take Profit)" value={target} onChange={setTarget} suffix="ج.م" />
          <NumberField id="rr-qty" label="الكمية (اختياري)" value={quantity} onChange={setQuantity} suffix="سهم" hint="أدخلها لترى الخسارة والربح بالجنيه." />
          <NumberField id="rr-win" label="نسبة نجاحك المتوقعة (اختياري)" value={winRate} onChange={setWinRate} suffix="%" hint="مثال: 45. تُستخدم لحساب العائد المتوقع لكل صفقة." />
        </Panel>
      }
      results={
        !result ? (
          <Empty message="أدخل سعر الدخول ووقف الخسارة والهدف لتظهر النتيجة." />
        ) : !result.ok ? (
          <Alert tone="error">{result.error}</Alert>
        ) : (
          <>
            <Hero
              label="نسبة العائد إلى المخاطرة"
              value={`1 : ${fmt(result.ratio)}`}
              tone={verdict(result.ratio).tone}
              sub={verdict(result.ratio).text}
            />

            <div className="card p-5">
              <p className="mb-3 text-sm font-semibold">شكل الصفقة</p>
              <div dir="ltr" className="flex h-10 overflow-hidden rounded-lg text-xs font-bold text-[#0a1220]">
                <div
                  className="flex items-center justify-center bg-down"
                  style={{ width: `${(result.riskPerUnit / (result.riskPerUnit + result.rewardPerUnit)) * 100}%` }}
                >
                  خطر
                </div>
                <div className="flex flex-1 items-center justify-center bg-up">عائد</div>
              </div>
              <p className="mt-2 flex justify-between text-xs text-muted" dir="ltr">
                <span>{direction === "long" ? "وقف الخسارة" : "الهدف"}</span>
                <span>الدخول</span>
                <span>{direction === "long" ? "الهدف" : "وقف الخسارة"}</span>
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="الخطر لكل سهم" value={`${fmt(result.riskPerUnit)} (${pct(result.riskPct)})`} tone="down" />
              <Stat label="العائد لكل سهم" value={`${fmt(result.rewardPerUnit)} (${pct(result.rewardPct)})`} tone="up" />
              <Stat label="نسبة النجاح اللازمة للتعادل" value={pct(result.breakEvenWinRatePct, 1)} tone="warn" />
              {result.expectancyR !== null && (
                <Stat
                  label="العائد المتوقع لكل صفقة (بوحدة المخاطرة)"
                  value={`${signed(result.expectancyR)} R`}
                  tone={result.expectancyR >= 0 ? "up" : "down"}
                />
              )}
              {result.totalRisk !== null && result.totalReward !== null && (
                <>
                  <Stat label="الخسارة إذا ضُرب الوقف" value={egp(result.totalRisk)} tone="down" />
                  <Stat label="الربح إذا تحقق الهدف" value={egp(result.totalReward)} tone="up" />
                </>
              )}
            </div>
            {result.expectancyR !== null && result.expectancyR < 0 && (
              <Alert tone="warn">بنسبة النجاح التي أدخلتها، هذه الصفقة تخسر في المتوسط على المدى الطويل.</Alert>
            )}
          </>
        )
      }
    />
  );
}
