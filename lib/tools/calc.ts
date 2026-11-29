/**
 * Pure calculation helpers for the investor tools.
 * No React, no I/O: every function returns either a result or a short Arabic error.
 * These are educational estimates, not investment, tax or religious advice.
 */

export type Failure = { ok: false; error: string };
type Success<T> = { ok: true } & T;
export type Outcome<T> = Success<T> | Failure;

const fail = (error: string): Failure => ({ ok: false, error });
const positive = (value: number) => Number.isFinite(value) && value > 0;
const nonNegative = (value: number) => Number.isFinite(value) && value >= 0;

/** Parses user input: Arabic-Indic digits, Arabic decimal mark and thousands separators are accepted. */
export function parseNumber(raw: string): number {
  const normalized = raw
    .replace(/[٠-٩]/g, (digit) => String("٠١٢٣٤٥٦٧٨٩".indexOf(digit)))
    .replace(/[۰-۹]/g, (digit) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit)))
    .replace(/٫/g, ".")
    .replace(/[,،٬\s]/g, "");
  if (normalized === "" || normalized === "." || normalized === "-") return Number.NaN;
  return Number(normalized);
}

/* ------------------------------------------------------------------ */
/* Risk / reward                                                       */
/* ------------------------------------------------------------------ */

export type Direction = "long" | "short";

export type RiskRewardInput = {
  direction: Direction;
  entry: number;
  stop: number;
  target: number;
  /** Optional number of shares. */
  quantity: number | null;
  /** Optional expected win rate in percent, used for expectancy. */
  winRatePct: number | null;
};

export type RiskRewardResult = {
  riskPerUnit: number;
  rewardPerUnit: number;
  ratio: number;
  riskPct: number;
  rewardPct: number;
  breakEvenWinRatePct: number;
  /** Expected result per 1 unit of risk (in R), when a win rate is given. */
  expectancyR: number | null;
  totalRisk: number | null;
  totalReward: number | null;
};

export function riskReward(input: RiskRewardInput): Outcome<RiskRewardResult> {
  const { direction, entry, stop, target, quantity, winRatePct } = input;
  if (![entry, stop, target].every(positive)) return fail("أدخل سعر الدخول ووقف الخسارة والهدف كأرقام أكبر من صفر.");

  if (direction === "long") {
    if (!(stop < entry)) return fail("في صفقة الشراء يجب أن يكون وقف الخسارة أقل من سعر الدخول.");
    if (!(target > entry)) return fail("في صفقة الشراء يجب أن يكون الهدف أعلى من سعر الدخول.");
  } else {
    if (!(stop > entry)) return fail("في صفقة البيع على المكشوف يجب أن يكون وقف الخسارة أعلى من سعر الدخول.");
    if (!(target < entry)) return fail("في صفقة البيع على المكشوف يجب أن يكون الهدف أقل من سعر الدخول.");
  }
  if (quantity !== null && !positive(quantity)) return fail("الكمية يجب أن تكون رقماً أكبر من صفر.");
  if (winRatePct !== null && !(winRatePct >= 0 && winRatePct <= 100)) return fail("نسبة النجاح يجب أن تكون بين 0 و100.");

  const riskPerUnit = Math.abs(entry - stop);
  const rewardPerUnit = Math.abs(target - entry);
  const ratio = rewardPerUnit / riskPerUnit;
  const breakEvenWinRatePct = (riskPerUnit / (riskPerUnit + rewardPerUnit)) * 100;
  const expectancyR = winRatePct === null ? null : (winRatePct / 100) * ratio - (1 - winRatePct / 100);

  return {
    ok: true,
    riskPerUnit,
    rewardPerUnit,
    ratio,
    riskPct: (riskPerUnit / entry) * 100,
    rewardPct: (rewardPerUnit / entry) * 100,
    breakEvenWinRatePct,
    expectancyR,
    totalRisk: quantity === null ? null : riskPerUnit * quantity,
    totalReward: quantity === null ? null : rewardPerUnit * quantity,
  };
}

/* ------------------------------------------------------------------ */
/* Position size                                                       */
/* ------------------------------------------------------------------ */

export type PositionSizeInput = { capital: number; riskPct: number; entry: number; stop: number };

export type PositionScenario = { riskPct: number; shares: number; value: number };

export type PositionSizeResult = {
  riskAmount: number;
  riskPerShare: number;
  shares: number;
  positionValue: number;
  positionPctOfCapital: number;
  actualRisk: number;
  actualRiskPct: number;
  /** True when the capital, not the risk budget, limited the size. */
  limitedByCapital: boolean;
  scenarios: PositionScenario[];
};

function sharesFor(capital: number, riskPct: number, entry: number, riskPerShare: number) {
  const byRisk = Math.floor((capital * (riskPct / 100)) / riskPerShare);
  const byCapital = Math.floor(capital / entry);
  return { shares: Math.max(0, Math.min(byRisk, byCapital)), limited: byRisk > byCapital };
}

export function positionSize(input: PositionSizeInput): Outcome<PositionSizeResult> {
  const { capital, riskPct, entry, stop } = input;
  if (!positive(capital)) return fail("أدخل رأس المال كرقم أكبر من صفر.");
  if (!(riskPct > 0 && riskPct <= 100)) return fail("نسبة المخاطرة يجب أن تكون أكبر من 0 وحتى 100.");
  if (!positive(entry) || !positive(stop)) return fail("أدخل سعر الدخول ووقف الخسارة كأرقام أكبر من صفر.");
  if (entry === stop) return fail("وقف الخسارة لا يمكن أن يساوي سعر الدخول.");

  const riskPerShare = Math.abs(entry - stop);
  const { shares, limited } = sharesFor(capital, riskPct, entry, riskPerShare);
  const positionValue = shares * entry;
  const actualRisk = shares * riskPerShare;

  return {
    ok: true,
    riskAmount: capital * (riskPct / 100),
    riskPerShare,
    shares,
    positionValue,
    positionPctOfCapital: (positionValue / capital) * 100,
    actualRisk,
    actualRiskPct: (actualRisk / capital) * 100,
    limitedByCapital: limited,
    scenarios: [0.5, 1, 2].map((pct) => {
      const scenario = sharesFor(capital, pct, entry, riskPerShare);
      return { riskPct: pct, shares: scenario.shares, value: scenario.shares * entry };
    }),
  };
}

/* ------------------------------------------------------------------ */
/* Net profit after fees                                               */
/* ------------------------------------------------------------------ */

export type NetProfitInput = {
  buy: number;
  sell: number;
  quantity: number;
  /** Brokerage commission per side, percent. */
  commissionPct: number;
  /** Any other per-side charge (exchange fees, taxes), percent. */
  otherPct: number;
};

export type NetProfitResult = {
  buyValue: number;
  sellValue: number;
  grossProfit: number;
  buyFees: number;
  sellFees: number;
  totalFees: number;
  netProfit: number;
  netReturnPct: number;
  breakEvenSell: number;
};

export function netProfit(input: NetProfitInput): Outcome<NetProfitResult> {
  const { buy, sell, quantity, commissionPct, otherPct } = input;
  if (!positive(buy) || !positive(sell)) return fail("أدخل سعر الشراء وسعر البيع كأرقام أكبر من صفر.");
  if (!positive(quantity)) return fail("الكمية يجب أن تكون رقماً أكبر من صفر.");
  if (!nonNegative(commissionPct) || !nonNegative(otherPct)) return fail("العمولة والرسوم لا يمكن أن تكون سالبة.");

  const fee = (commissionPct + otherPct) / 100;
  if (fee >= 1) return fail("إجمالي العمولة والرسوم يجب أن يكون أقل من 100%.");

  const buyValue = buy * quantity;
  const sellValue = sell * quantity;
  const buyFees = buyValue * fee;
  const sellFees = sellValue * fee;
  const grossProfit = sellValue - buyValue;
  const net = grossProfit - buyFees - sellFees;

  return {
    ok: true,
    buyValue,
    sellValue,
    grossProfit,
    buyFees,
    sellFees,
    totalFees: buyFees + sellFees,
    netProfit: net,
    netReturnPct: (net / (buyValue + buyFees)) * 100,
    breakEvenSell: (buy * (1 + fee)) / (1 - fee),
  };
}

/* ------------------------------------------------------------------ */
/* Compound growth                                                     */
/* ------------------------------------------------------------------ */

export type GrowthInput = {
  initial: number;
  monthly: number;
  annualPct: number;
  years: number;
  inflationPct: number;
};

export type GrowthPoint = { year: number; deposits: number; value: number };

export type GrowthResult = {
  finalValue: number;
  totalDeposits: number;
  totalProfit: number;
  multiple: number | null;
  realValue: number | null;
  series: GrowthPoint[];
};

function balanceAfterMonths(input: GrowthInput, months: number): number {
  const i = input.annualPct / 100 / 12;
  if (i === 0) return input.initial + input.monthly * months;
  const growth = Math.pow(1 + i, months);
  return input.initial * growth + input.monthly * ((growth - 1) / i);
}

/** Monthly compounding at (annual rate / 12), with deposits at each month end. */
export function compoundGrowth(input: GrowthInput): Outcome<GrowthResult> {
  const { initial, monthly, annualPct, years, inflationPct } = input;
  if (!nonNegative(initial) || !nonNegative(monthly)) return fail("المبلغ الابتدائي والإيداع الشهري لا يمكن أن يكونا سالبين.");
  if (initial === 0 && monthly === 0) return fail("أدخل مبلغاً ابتدائياً أو إيداعاً شهرياً.");
  if (!(annualPct >= 0 && annualPct <= 100)) return fail("العائد السنوي يجب أن يكون بين 0 و100%.");
  if (!Number.isInteger(years) || years < 1 || years > 50) return fail("عدد السنوات يجب أن يكون رقماً صحيحاً من 1 إلى 50.");
  if (!(inflationPct >= 0 && inflationPct <= 100)) return fail("التضخم يجب أن يكون بين 0 و100%.");

  const series: GrowthPoint[] = [];
  for (let year = 0; year <= years; year += 1) {
    series.push({
      year,
      deposits: initial + monthly * 12 * year,
      value: balanceAfterMonths(input, year * 12),
    });
  }
  const last = series[series.length - 1];

  return {
    ok: true,
    finalValue: last.value,
    totalDeposits: last.deposits,
    totalProfit: last.value - last.deposits,
    multiple: last.deposits > 0 ? last.value / last.deposits : null,
    realValue: inflationPct > 0 ? last.value / Math.pow(1 + inflationPct / 100, years) : null,
    series,
  };
}

/* ------------------------------------------------------------------ */
/* Zakat estimate                                                      */
/* ------------------------------------------------------------------ */

export type ZakatMode = "trading" | "holding";
export type YearType = "hijri" | "gregorian";

export type ZakatInput = {
  mode: ZakatMode;
  yearType: YearType;
  /** EGP per gram of 21-karat gold. */
  goldPrice21: number;
  stocksValue: number;
  /** Share of the companies' assets that are zakatable (holding mode only), percent. */
  zakatableSharePct: number;
  /** Dividends received and still held. */
  dividends: number;
  cash: number;
  /** Grams of 21-karat gold owned (bars, coins or jewellery kept as savings). */
  goldGrams21: number;
  /** Market value of silver kept as savings, EGP. */
  silverValue: number;
  /** Debts due within the year. */
  debts: number;
};

export type ZakatResult = {
  ratePct: number;
  nisabGrams21: number;
  nisabValue: number;
  stocksBase: number;
  goldValue: number;
  silverValue: number;
  grossBase: number;
  netBase: number;
  dueThreshold: boolean;
  zakat: number;
};

export const HIJRI_RATE_PCT = 2.5;
/** Solar-year equivalent of 2.5% (365 / 354 days), commonly rounded to 2.5775%. */
export const GREGORIAN_RATE_PCT = 2.5775;
/**
 * Nisab = value of 85 grams of 21-karat gold, the standard adopted by Egypt's Dar al-Ifta.
 * (Schools that count only pure gold use 85 g of 24-karat, about 97.14 g of 21-karat.)
 */
export const NISAB_GRAMS_21 = 85;

export function zakatEstimate(input: ZakatInput): Outcome<ZakatResult> {
  const { mode, yearType, goldPrice21, stocksValue, zakatableSharePct, dividends, cash, goldGrams21, silverValue, debts } = input;
  if (!positive(goldPrice21)) return fail("أدخل سعر جرام الذهب عيار 21 لحساب النصاب.");
  if (![stocksValue, dividends, cash, goldGrams21, silverValue, debts].every(nonNegative)) return fail("القيم لا يمكن أن تكون سالبة.");
  if (!(zakatableSharePct >= 0 && zakatableSharePct <= 100)) return fail("نسبة الأصول الزكوية يجب أن تكون بين 0 و100%.");

  const ratePct = yearType === "hijri" ? HIJRI_RATE_PCT : GREGORIAN_RATE_PCT;
  const stocksBase = mode === "trading" ? stocksValue : stocksValue * (zakatableSharePct / 100);
  const goldValue = goldGrams21 * goldPrice21;
  const grossBase = stocksBase + dividends + cash + goldValue + silverValue;
  const netBase = Math.max(0, grossBase - debts);
  const nisabValue = NISAB_GRAMS_21 * goldPrice21;
  const dueThreshold = netBase >= nisabValue;

  return {
    ok: true,
    ratePct,
    nisabGrams21: NISAB_GRAMS_21,
    nisabValue,
    stocksBase,
    goldValue,
    silverValue,
    grossBase,
    netBase,
    dueThreshold,
    zakat: dueThreshold ? netBase * (ratePct / 100) : 0,
  };
}

/* ------------------------------------------------------------------ */
/* Allocation advisor                                                  */
/* ------------------------------------------------------------------ */

export type RiskLevel = "low" | "medium" | "high";
export type Goal = "growth" | "income" | "preserve";
export type AssetKey = "equities" | "gold" | "fixed" | "cash";

export type AllocationInput = { capital: number; risk: RiskLevel; goal: Goal; years: number };

export type AllocationSlice = { key: AssetKey; pct: number; amount: number };

export type AllocationResult = {
  slices: AllocationSlice[];
  /** Largest share of the equities bucket for a single stock, percent. */
  singleStockCapPct: number;
  /** The same cap expressed as a share of the whole portfolio, percent (1 decimal). */
  singleStockCapOfPortfolioPct: number;
  /** Maximum loss to accept on one trade, percent of capital. */
  riskPerTradePct: number;
  riskPerTradeAmount: number;
  /** Suggested minimum number of different stocks inside the equities bucket. */
  minStocks: number;
  notes: string[];
};

/** Starting mix before goal and horizon adjustments: equities 22 / 48 / 70 for low / medium / high risk. */
const BASE: Record<RiskLevel, Record<AssetKey, number>> = {
  low: { equities: 22, gold: 13, fixed: 50, cash: 15 },
  medium: { equities: 48, gold: 12, fixed: 30, cash: 10 },
  high: { equities: 70, gold: 10, fixed: 10, cash: 10 },
};

/** No profile gets more than this share in equities, even with a long horizon and a growth goal. */
const MAX_EQUITIES = 85;

const GOAL_TILT: Record<Goal, Partial<Record<AssetKey, number>>> = {
  growth: { equities: 10, fixed: -10 },
  income: { fixed: 10, equities: -10 },
  preserve: { cash: 5, gold: 5, equities: -10 },
};

const STOCK_CAP: Record<RiskLevel, number> = { low: 10, medium: 15, high: 20 };
const TRADE_RISK: Record<RiskLevel, number> = { low: 0.5, medium: 1, high: 1.5 };
const MIN_STOCKS: Record<RiskLevel, number> = { low: 8, medium: 6, high: 5 };

function horizonTilt(years: number): Partial<Record<AssetKey, number>> {
  if (years <= 2) return { equities: -15, fixed: 10, cash: 5 };
  if (years <= 5) return { equities: -5, fixed: 5 };
  if (years >= 10) return { equities: 10, fixed: -10 };
  return {};
}

/** Rounds shares to whole percents that add up to exactly 100 (largest remainder). */
function roundToHundred(weights: Record<AssetKey, number>): Record<AssetKey, number> {
  const keys = Object.keys(weights) as AssetKey[];
  const total = keys.reduce((sum, key) => sum + weights[key], 0);
  const exact = keys.map((key) => ({ key, value: (weights[key] / total) * 100 }));
  const floors = exact.map((item) => ({ key: item.key, floor: Math.floor(item.value), rest: item.value - Math.floor(item.value) }));
  let remaining = 100 - floors.reduce((sum, item) => sum + item.floor, 0);
  const order = [...floors].sort((a, b) => b.rest - a.rest);
  const result = {} as Record<AssetKey, number>;
  for (const item of floors) result[item.key] = item.floor;
  for (const item of order) {
    if (remaining <= 0) break;
    result[item.key] += 1;
    remaining -= 1;
  }
  return result;
}

export function allocate(input: AllocationInput): Outcome<AllocationResult> {
  const { capital, risk, goal, years } = input;
  if (!positive(capital)) return fail("أدخل رأس المال كرقم أكبر من صفر.");
  if (!Number.isInteger(years) || years < 1 || years > 50) return fail("مدة الاستثمار يجب أن تكون رقماً صحيحاً من 1 إلى 50 سنة.");

  const weights: Record<AssetKey, number> = { ...BASE[risk] };
  for (const tilt of [GOAL_TILT[goal], horizonTilt(years)]) {
    for (const key of Object.keys(tilt) as AssetKey[]) weights[key] += tilt[key] ?? 0;
  }
  for (const key of Object.keys(weights) as AssetKey[]) weights[key] = Math.max(0, weights[key]);
  weights.equities = Math.min(weights.equities, MAX_EQUITIES);
  weights.cash = Math.max(weights.cash, 5);

  const pcts = roundToHundred(weights);
  const keys: AssetKey[] = ["equities", "fixed", "gold", "cash"];
  const slices = keys.map((key) => ({ key, pct: pcts[key], amount: (capital * pcts[key]) / 100 }));

  const notes: string[] = [];
  if (years <= 2) notes.push("مدتك قصيرة، لذلك خفّضنا حصة الأسهم: التذبذب قد يستغرق أكثر من مدتك ليتعافى.");
  if (years >= 10) notes.push("مدتك طويلة، فيمكن للأسهم أن تأخذ حصة أكبر لأن الزمن يخفف أثر التذبذب.");
  if (risk === "high" && years <= 5) notes.push("تحمّل مخاطرة عالية مع مدة قصيرة تركيبة صعبة؛ فكّر في رفع السيولة أو إطالة المدة.");
  if (goal === "income") notes.push("هدف الدخل يميل إلى الشهادات والودائع، مع أسهم توزّع أرباحاً بانتظام داخل حصة الأسهم.");
  if (goal === "preserve") notes.push("هدف الحفاظ على رأس المال يقدّم السيولة والذهب على النمو.");
  notes.push("احتفظ بمصاريف 6 إلى 9 شهور في مكان منفصل عن المحفظة قبل أن تستثمر، حتى لا تضطر للبيع بخسارة.");
  notes.push("أعد ضبط النسب مرة أو مرتين في السنة، أو عندما تنحرف أي حصة أكثر من 5 نقاط عن هدفها.");

  const equitiesPct = pcts.equities;
  return {
    ok: true,
    slices,
    singleStockCapPct: STOCK_CAP[risk],
    singleStockCapOfPortfolioPct: Math.round(equitiesPct * STOCK_CAP[risk]) / 100,
    riskPerTradePct: TRADE_RISK[risk],
    riskPerTradeAmount: (capital * TRADE_RISK[risk]) / 100,
    minStocks: MIN_STOCKS[risk],
    notes,
  };
}
