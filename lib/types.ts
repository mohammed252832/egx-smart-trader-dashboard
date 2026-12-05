export type QuantMetrics = {
  filteredDrift: number | null;
  winProbability: number | null;
  recommendedAllocation: number | null;
  signalStrength: "Strong Buy" | "Buy" | "Neutral" | "Avoid" | null;
  netExpectedReturn: number | null;
};

export type Recommendation = QuantMetrics & {
  id: string;
  symbol: string;
  name: string;
  as_of: string;
  horizon_days: number;
  entry_price: number;
  target_price: number;
  stop_loss: number;
  upside_pct: number;
  risk_pct: number;
  reward_risk: number;
  score: number;
  probability: number | null;
  confidence: number | null;
  signal: string;
  sources: string[];
  return_pct: number | null;
  outcome: string | null;
};

export type DashboardStats = {
  analyzed: number | null;
  /** Average distance from entry to target for the current picks, not a realised return. */
  avgUpside: number | null;
};

export type PerformanceStats = {
  /** One row per symbol and recommendation date, after removing duplicate runs. */
  uniqueTrades: number;
  wins: number;
  losses: number;
  flats: number;
  /** Wins divided by decided trades (wins + losses); flats are excluded. */
  winRate: number | null;
  /** Wins divided by all evaluated trades, treating flats as non-wins. */
  winRateIncludingFlats: number | null;
  /** Mean realised return in percent, before transaction costs. */
  avgReturn: number | null;
  targetHits: number;
  stopHits: number;
  targetHitRate: number | null;
  stopHitRate: number | null;
  firstAsOf: string | null;
  lastAsOf: string | null;
};

export type PerformanceResult =
  | { ok: true; stats: PerformanceStats }
  | { ok: false };

export type LiveQuote = {
  symbol: string;
  price: number;
  change_pct: number | null;
  source: string;
  source_timestamp: string | null;
  fetched_at: string;
  delay_seconds: number;
  market_date: string | null;
};

export type MarketRefresh = {
  source: string;
  last_success_at: string | null;
  last_error: string | null;
  rows_written: number;
  source_timestamp: string | null;
  delay_seconds: number | null;
  market_date: string | null;
  updated_at: string;
};

export type DashboardData = {
  recommendations: Recommendation[];
  stats: DashboardStats;
  asOf: string | null;
  lastRunAt: string | null;
  marketDate: string | null;
  expectedSession: string | null;
  isStale: boolean;
  isEmpty: boolean;
  liveQuotes: LiveQuote[];
  marketRefresh: MarketRefresh | null;
};

export type MarketStock = {
  symbol: string;
  name: string;
  sector: string | null;
  liquidity_rank: number;
  liquidity_sessions: number;
  median_daily_value_egp: number;
  price: number;
  previous_close: number | null;
  change_pct: number | null;
  open: number | null;
  high: number | null;
  low: number | null;
  volume: number;
  turnover: number | null;
  effective_market_date: string | null;
  price_origin: "live_quote" | "daily_close";
  source: string;
  source_timestamp: string | null;
  delay_seconds: number;
  fetched_at: string | null;
};

export type MonthlyBar = {
  month_start: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  sessions: number;
  first_trade_date: string;
  last_trade_date: string;
  sources: string[];
};

export type StockChartData = {
  symbol: string;
  name: string;
  sector: string | null;
  bars: MonthlyBar[];
};

export type MarketState = "صاعد" | "هابط" | "متذبذب";

export type MarketStatePoint = {
  trade_date: string;
  index_value: number;
  change_pct: number;
  ma5: number | null;
  ma20: number | null;
  advancers: number;
  decliners: number;
  symbols: number;
  value_traded_egp: number;
  market_state: MarketState | null;
};

export type LiquidityDay = {
  trade_date: string;
  total_value_egp: number;
  total_volume: number;
  symbols_traded: number;
};

export type LiquidityLeader = {
  symbol: string;
  name: string;
  sector: string | null;
  trade_date: string;
  close: number;
  volume: number;
  value_egp: number;
  change_pct: number | null;
  liquidity_rank: number;
};

export type LiquidRisingPick = QuantMetrics & {
  id: string;
  symbol: string;
  name: string;
  as_of: string;
  horizon_days: number;
  entry_price: number;
  target_price: number;
  stop_loss: number;
  upside_pct: number;
  risk_pct: number;
  reward_risk: number;
  score: number;
  probability: number | null;
  signal: string;
  liquidity_rank: number;
  median_daily_value_egp: number;
};

export type DataNotice = {
  id: string;
  level: "info" | "warn" | "error";
  title: string;
  body: string;
  /** Raw technical text (provider errors), shown collapsed. */
  details?: string;
  /** Optional in-app link shown under the notice. */
  href?: string;
  hrefLabel?: string;
};
