// src/types/params.d.ts

/**
 * Normalized simulation input parameters in base currency units (e.g., JPY or USD as-is).
 * Percentages are stored on a 0-100 / negative-percentage scale (e.g., 10.0 = 10%, -20.0 = -20%).
 */
export interface SimulationParams {
  /** Initial risk assets in base currency units (>= 0). */
  initialRiskAsset: number;
  /** Initial cash buffer in base currency units (>= 0). */
  initialCashBuffer: number;
  /** Initial monthly withdrawal in base currency units (>= 0). */
  monthlyExpense: number;
  expenseChangeToggle?: boolean;
  /** 1-indexed start year for scheduled withdrawal change (`[2, Math.max(2, simYears)]`). */
  expenseChangeYear?: number;
  /** Post-change monthly withdrawal in initial purchasing power (base currency units, >= 0). */
  postChangeMonthlyExpense?: number;
  /** Annual arithmetic expected return (%, >= -99.99). */
  expectedReturn: number;
  /** Annual volatility standard deviation (%, >= 0). */
  volatility: number;
  /** Expected annual inflation rate (%, >= -99.99). */
  inflationRate: number;
  /** Simulation horizon in years (integer, >= 1). */
  simYears: number;
  /** Number of Monte Carlo paths (`[5000, 50000]`). */
  simPaths: number;
  cashBufferToggle: boolean;
  /** Drawdown threshold to use cash buffer (%, <= 0). */
  drawdownTrigger: number;
  /** Drawdown threshold to stop replenishment mode (%, <= 0). */
  drawdownReplenish: number;
  /** Monthly replenishment pace as a multiple of monthly withdrawal (>= 0). */
  replenishPace: number;
  guardrailToggle: boolean;
  /** Drawdown threshold to activate guardrail (%, <= 0). */
  guardrailTrigger: number;
  /** Spending adjustment rate while guardrail is active (%, `[-100, 0]`). */
  guardrailReduction: number;
  /** Drawdown threshold to deactivate guardrail (%, `<= 0` and `>= guardrailTrigger` when active). */
  guardrailRelease: number;
  useArInflation: boolean;
  /** Annual inflation volatility for AR-1 model (%, >= 0). */
  infVol: number;
  /** AR-1 persistence coefficient (`[0, 1.0]`). */
  infAr: number;
  useTDistribution: boolean;
  /** `true` = manual DF (`simDfNum`); `false` = auto DF via `calcAutoDf`. Inverted from `RawInputs.simDfToggle`. */
  simDfManual: boolean;
  /** Manual Student-t degrees of freedom (>= 2.5). */
  simDfNum: number;
  /** `true` = fixed seed (`seedNum`); `false` = random seed. Inverted from `RawInputs.seedToggle`. */
  useFixedSeed?: boolean;
  /** PRNG seed integer (`[1, 99999999]`). */
  seedNum: number;
  /** Target final asset ratio relative to initial total assets (%, `[0, 500]`). */
  targetAssetRatio: number;
  /** Label-only currency metadata (`'JPY'` or `'USD'`, set by headless/CLI mode). */
  currency?: string;
}

export interface HeadlessParams extends SimulationParams {
  currency?: 'JPY' | 'USD';
}

/**
 * Unnormalized form inputs read from the Simulation tab DOM in UI display units
 * (`100M JPY` / `10K JPY` in JA mode; `M USD` / `K USD` in EN mode).
 * Note boolean polarity inversions vs `SimulationParams`:
 * - `simDfToggle`: `true` = Auto DF (whereas `simDfManual`: `true` = Manual DF)
 * - `seedToggle`: `true` = Random seed (whereas `useFixedSeed`: `true` = Fixed seed)
 */
export interface RawInputs {
  initialRiskAssetNum?: string | number;
  initialCashBufferNum?: string | number;
  monthlyExpenseNum?: string | number;
  expenseChangeToggle?: boolean;
  expenseChangeYearNum?: string | number;
  postChangeMonthlyExpenseNum?: string | number;
  expectedReturnNum?: string | number;
  volatilityNum?: string | number;
  inflationRateNum?: string | number;
  simYearsNum?: string | number;
  simPathsNum?: string | number;
  cashBufferToggle?: boolean;
  drawdownTriggerNum?: string | number;
  drawdownReplenishNum?: string | number;
  replenishPaceNum?: string | number;
  guardrailToggle?: boolean;
  guardrailTriggerNum?: string | number;
  guardrailReductionNum?: string | number;
  guardrailReleaseNum?: string | number;
  inflationModelToggle?: boolean;
  infVolNum?: string | number;
  infArNum?: string | number;
  returnModelSelect?: string;
  simDfToggle?: boolean;
  simDfNum?: string | number;
  seedToggle?: boolean;
  seedNum?: string | number;
  targetAssetRatioNum?: string | number;
  [key: string]: unknown;
}

export interface FactorDefinition {
  key: string;
  labelKey: string;
  categoryKey: string;
  catClass: string;
  unitKey: string;
  step: number;
  decimals: number;
  scale: number;
  paramKey: string;
  requiresFeature?: 'cashBuffer' | 'guardrail';
}

/**
 * Default input values in Japanese UI units (`initialRiskAsset` in 100M JPY;
 * `initialCashBuffer`, `monthlyExpense`, `postChangeMonthlyExpense` in 10K JPY).
 */
export interface DefaultsConfig {
  readonly initialRiskAsset: number;
  readonly initialCashBuffer: number;
  readonly monthlyExpense: number;
  readonly expenseChangeYear: number;
  readonly postChangeMonthlyExpense: number;
  readonly expectedReturn: number;
  readonly volatility: number;
  readonly inflationRate: number;
  readonly simYears: number;
  readonly simPaths: number;
  readonly drawdownTrigger: number;
  readonly drawdownReplenish: number;
  readonly replenishPace: number;
  readonly guardrailTrigger: number;
  readonly guardrailReduction: number;
  readonly guardrailRelease: number;
  readonly infVol: number;
  readonly infAr: number;
  readonly simDfNum: number;
  readonly seedNum: number;
  readonly targetAssetRatio: number;
}
