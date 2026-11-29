"use client";

import { useState } from "react";
import { egp, fmt, pct, signed } from "@/lib/tools/format";
import { netProfit, parseNumber } from "@/lib/tools/calc";
import { Alert, blank, Empty, Hero, NumberField, Panel, Stat, ToolGrid } from "../ui";

export function Calculator() {
  const [buy, setBuy] = useState("10");
  const [sell, setSell] = useState("11");
  const [quantity, setQuantity] = useState("100");
  const [commission, setCommission] = useState("0.2");
  const [other, setOther] = useState("0");

  const ready = ![buy, sell, quantity].some(blank);
  const result = ready
    ? netProfit({
        buy: parseNumber(buy),
        sell: parseNumber(sell),
        quantity: parseNumber(quantity),
        commissionPct: blank(commission) ? 0 : parseNumber(commission),
        otherPct: blank(other) ? 0 : parseNumber(other),
      })
    : null;

  return (
    <ToolGrid
      inputs={
        <Panel title="بيانات الصفقة">
          <NumberField id="np-buy" label="سعر الشراء" value={buy} onChange={setBuy} suffix="ج.م" />
          <NumberField id="np-sell" label="سعر البيع" value={sell} onChange={setSell} suffix="ج.م" />
          <NumberField id="np-qty" label="الكمية" value={quantity} onChange={setQuantity} suffix="سهم" />
          <NumberField
            id="np-commission"
            label="عمولة السمسرة لكل جهة"
            value={commission}
            onChange={setCommission}
            suffix="%"
            hint="تختلف من شركة لأخرى؛ خذ النسبة من كشف حسابك. القيمة المعروضة للتجربة فقط."
          />
          <NumberField
            id="np-other"
            label="رسوم أخرى لكل جهة (اختياري)"
            value={other}
            onChange={setOther}
            suffix="%"
            hint="رسوم البورصة والمقاصة والضرائب إن وُجدت. راجع آخر النسب المعلنة قبل الاعتماد."
          />
        </Panel>
      }
      results={
        !result ? (
          <Empty message="أدخل سعر الشراء والبيع والكمية لتعرف صافي الربح." />
        ) : !result.ok ? (
          <Alert tone="error">{result.error}</Alert>
        ) : (
          <>
            <Hero
              label="صافي الربح بعد التكاليف"
              value={`${signed(result.netProfit)} ج.م`}
              tone={result.netProfit > 0 ? "up" : result.netProfit < 0 ? "down" : "brand"}
              sub={`عائدك الصافي ${pct(result.netReturnPct)} على ما دفعته شاملاً العمولة.`}
            />

            {result.grossProfit > 0 && (
              <div className="card p-5">
                <p className="mb-3 text-sm font-semibold">أين ذهب الربح الإجمالي؟</p>
                <div dir="ltr" className="flex h-8 overflow-hidden rounded-lg bg-line">
                  <div className="bg-up" style={{ width: `${Math.max(0, Math.min(100, (result.netProfit / result.grossProfit) * 100))}%` }} />
                  <div className="flex-1 bg-warn" />
                </div>
                <p className="mt-2 text-xs leading-6 text-muted">
                  أكلت التكاليف {pct(Math.min(100, (result.totalFees / result.grossProfit) * 100), 1)} من الربح الإجمالي.
                </p>
              </div>
            )}
            {result.grossProfit > 0 && result.netProfit <= 0 && (
              <Alert tone="warn">الصفقة رابحة قبل التكاليف لكنها خاسرة بعدها. التكاليف أكبر من فرق السعر.</Alert>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="الربح الإجمالي قبل التكاليف" value={`${signed(result.grossProfit)} ج.م`} tone={result.grossProfit >= 0 ? "up" : "down"} />
              <Stat label="إجمالي العمولات والرسوم" value={egp(result.totalFees)} tone="warn" />
              <Stat label="تكاليف الشراء" value={egp(result.buyFees)} />
              <Stat label="تكاليف البيع" value={egp(result.sellFees)} />
              <Stat label="سعر البيع المتعادل" value={`${fmt(result.breakEvenSell, 3)} ج.م`} tone="brand" />
              <Stat label="قيمة الشراء" value={egp(result.buyValue)} />
            </div>
          </>
        )
      }
    />
  );
}
