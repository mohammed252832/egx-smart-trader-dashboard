"use client";

import { useState } from "react";
import { egp, fmtInt, pct } from "@/lib/tools/format";
import { parseNumber, zakatEstimate, type YearType, type ZakatMode } from "@/lib/tools/calc";
import { Alert, blank, Empty, Hero, NumberField, Panel, Segmented, Stat, ToolGrid } from "../ui";

const num = (value: string) => {
  if (blank(value)) return 0;
  const parsed = parseNumber(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

function Subtotal({ value }: { value: number }) {
  return (
    <span className="rounded-lg border border-line bg-page/60 px-3 py-1 text-xs text-muted">
      الإجمالي <span dir="ltr" className="font-bold text-ink">{fmtInt(value)}</span> ج.م
    </span>
  );
}

export function Calculator() {
  const [mode, setMode] = useState<ZakatMode>("trading");
  const [yearType, setYearType] = useState<YearType>("hijri");
  const [goldPrice, setGoldPrice] = useState("");
  const [stocks, setStocks] = useState("");
  const [share, setShare] = useState("30");
  const [dividends, setDividends] = useState("");
  const [brokerCash, setBrokerCash] = useState("");
  const [bank, setBank] = useState("");
  const [foreign, setForeign] = useState("");
  const [goldGrams, setGoldGrams] = useState("");
  const [silver, setSilver] = useState("");
  const [debts, setDebts] = useState("");

  const result = blank(goldPrice)
    ? null
    : zakatEstimate({
        mode,
        yearType,
        goldPrice21: parseNumber(goldPrice),
        stocksValue: num(stocks),
        zakatableSharePct: num(share),
        dividends: num(dividends),
        cash: num(brokerCash) + num(bank) + num(foreign),
        goldGrams21: num(goldGrams),
        silverValue: num(silver),
        debts: num(debts),
      });

  return (
    <ToolGrid
      inputs={
        <>
          <Panel title="نوع الاستثمار والحول">
            <Segmented
              label="كيف تتعامل مع أسهمك؟"
              value={mode}
              onChange={setMode}
              options={[
                { value: "trading", label: "مضاربة (بيع وشراء)" },
                { value: "holding", label: "استثمار طويل الأجل" },
              ]}
              hint="المضارب يعامل أسهمه كعروض تجارة، فتُزكّى قيمتها السوقية كلها. المستثمر طويل الأجل يزكّي نصيبه من الأصول الزكوية للشركات."
            />
            <Segmented
              label="نوع الحول"
              value={yearType}
              onChange={setYearType}
              options={[
                { value: "hijri", label: "هجري (2.5%)" },
                { value: "gregorian", label: "ميلادي (2.5775%)" },
              ]}
              hint="السنة الميلادية أطول بنحو 11 يوماً، فتُرفع النسبة لتعادل الهجرية."
            />
            <NumberField
              id="z-gold"
              label="سعر جرام الذهب عيار 21"
              value={goldPrice}
              onChange={setGoldPrice}
              suffix="ج.م"
              hint="خذ السعر الحالي من مصدر موثوق. النصاب = سعر الجرام × 85، بعيار 21 كما تعتمد دار الإفتاء المصرية."
            />
          </Panel>

          <div className="mt-6">
            <Panel title="الأسهم والمحفظة" aside={<Subtotal value={num(stocks) + num(dividends)} />}>
              <NumberField id="z-stocks" label="القيمة السوقية للأسهم يوم الحول" value={stocks} onChange={setStocks} suffix="ج.م" />
              {mode === "holding" && (
                <NumberField
                  id="z-share"
                  label="نسبة الأصول الزكوية في الشركات (تقدير)"
                  value={share}
                  onChange={setShare}
                  suffix="%"
                  hint="النقد والمخزون والمدينون مقسوماً على القيمة السوقية. 30% رقم تقريبي شائع عند غياب البيانات، فاستبدله بتقديرك إن توفر."
                />
              )}
              <NumberField id="z-dividends" label="أرباح موزعة مستلمة ولم تُنفق" value={dividends} onChange={setDividends} suffix="ج.م" />
            </Panel>
          </div>

          <div className="mt-6">
            <Panel title="النقود والسيولة" aside={<Subtotal value={num(brokerCash) + num(bank) + num(foreign)} />}>
              <NumberField id="z-broker" label="النقد في حساب السمسرة" value={brokerCash} onChange={setBrokerCash} suffix="ج.م" />
              <NumberField id="z-bank" label="الودائع والأرصدة البنكية" value={bank} onChange={setBank} suffix="ج.م" />
              <NumberField id="z-foreign" label="العملات الأجنبية (بما يعادلها بالجنيه)" value={foreign} onChange={setForeign} suffix="ج.م" />
            </Panel>
          </div>

          <div className="mt-6">
            <Panel title="الذهب والفضة" aside={<Subtotal value={num(goldGrams) * (blank(goldPrice) ? 0 : parseNumber(goldPrice) || 0) + num(silver)} />}>
              <NumberField
                id="z-grams"
                label="ذهب محفوظ (جرامات عيار 21)"
                value={goldGrams}
                onChange={setGoldGrams}
                suffix="جم"
                hint="اجمع السبائك والجنيهات والمشغولات محوّلةً إلى عيار 21. زكاة الحلي المستعمل للزينة مما اختلف فيه العلماء."
              />
              <NumberField id="z-silver" label="قيمة الفضة المحفوظة" value={silver} onChange={setSilver} suffix="ج.م" hint="بقيمتها السوقية الحالية، إن وُجدت." />
            </Panel>
          </div>

          <div className="mt-6">
            <Panel title="الديون">
              <NumberField
                id="z-debts"
                label="ديون حالّة خلال السنة"
                value={debts}
                onChange={setDebts}
                suffix="ج.م"
                hint="الأقساط المستحقة قريباً، ومنها قرض الهامش إن وُجد."
              />
            </Panel>
          </div>
        </>
      }
      results={
        !result ? (
          <Empty message="أدخل سعر جرام الذهب عيار 21 أولاً، ثم بيانات محفظتك، لتظهر الزكاة المقدّرة." />
        ) : !result.ok ? (
          <Alert tone="error">{result.error}</Alert>
        ) : (
          <>
            <Hero
              label={result.dueThreshold ? "الزكاة المقدّرة" : "لا زكاة بحسب هذه الأرقام"}
              value={result.dueThreshold ? egp(result.zakat) : "0 ج.م"}
              tone={result.dueThreshold ? "up" : "brand"}
              sub={
                result.dueThreshold
                  ? `${pct(result.ratePct, 4)} من الوعاء الزكوي الصافي.`
                  : "الوعاء الصافي لم يبلغ النصاب، فلا تجب الزكاة في المال بحسب هذا التقدير."
              }
            />

            <div className="card p-5">
              <p className="mb-3 text-sm font-semibold">الوعاء الزكوي مقابل النصاب</p>
              <div dir="ltr" className="relative h-4 overflow-hidden rounded-full bg-line">
                <div
                  className={`h-full rounded-full ${result.dueThreshold ? "bg-up" : "bg-brand"}`}
                  style={{ width: `${Math.min(100, (result.netBase / Math.max(result.nisabValue, 1)) * 100)}%` }}
                />
              </div>
              <p className="mt-2 text-xs leading-6 text-muted">
                الوعاء {egp(result.netBase, 0)} من نصاب {egp(result.nisabValue, 0)} ({fmtInt(result.nisabGrams21)} جرام ذهب عيار 21).
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="قيمة الأسهم الداخلة في الوعاء" value={egp(result.stocksBase, 0)} tone="brand" />
              <Stat label="قيمة الذهب والفضة" value={egp(result.goldValue + result.silverValue, 0)} tone="warn" />
              <Stat label="الوعاء قبل خصم الديون" value={egp(result.grossBase, 0)} />
              <Stat label="الوعاء بعد خصم الديون" value={egp(result.netBase, 0)} tone="up" />
            </div>

            <Alert tone="info">
              هذا تقدير حسابي فقط. تفاصيل مثل ضم الأموال وتحديد الحول وزكاة أسهم الشركات يختلف فيها أهل العلم، فاستشر جهة الفتوى التي تثق بها.
            </Alert>
          </>
        )
      }
    />
  );
}
