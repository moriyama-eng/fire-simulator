// src/types/simulation.d.ts

export interface RngGenerators {
  rng?: () => number;
  normalGen: () => number;
  gammaRand?: (alpha: number) => number;
  tRand?: (df: number) => number;
}

export interface MonthEndState {
  isGuardrailActive: boolean;
  currentUwMonths: number;
  maxUwMonths: number;
  maxDD: number;
  isReplenishMode: boolean;
}

/** Threshold configuration passed to `evaluateMonthEnd` (all ratios expressed as non-positive decimal fractions, `<= 0`, typically in `[-1, 0]`). */
export interface MonthEndConfig {
  cashBufferToggle: boolean;
  /** Cash buffer drawdown trigger as decimal fraction (`<= 0`, typically in `[-1, 0]`). */
  ddThreshold: number;
  /** Replenishment stop drawdown threshold as decimal fraction (`<= 0`, typically in `[-1, 0]`). */
  ddReplenishThreshold: number;
  guardrailToggle: boolean;
  /** Guardrail activation drawdown threshold as decimal fraction (`<= 0`, typically in `[-1, 0]`). */
  triggerGR: number;
  /** Guardrail deactivation drawdown threshold as decimal fraction (`<= 0`, typically in `[-1, 0]`). */
  releaseGR: number;
}

export interface MonthEndEvaluationResult {
  useCashNextMonth: boolean;
  isGuardrailActive: boolean;
  isReplenishMode: boolean;
  currentUwMonths: number;
  maxUwMonths: number;
  maxDD: number;
  highWaterMark: number;
}

/** Per-path output returned by `runSinglePath`. */
export interface SinglePathResult {
  totals: Float32Array;
  cashes: Float32Array;
  /** Monthly drawdown fractions in `[-1, 0]`. */
  dds: Float32Array;
  /** Maximum drawdown fraction in `[-1, 0]`. */
  maxDD: number;
  /** Longest underwater period in months. */
  maxUW: number;
  /** Longest consecutive period below nominal initial total assets in months. */
  maxBelowInitPeriod: number;
  /** Longest consecutive risk-asset sell period while below nominal initial total assets in months. */
  maxConsecutiveSellPeriod: number;
  bankrupt: boolean;
}

export interface BatchResult {
  totals: Float32Array;
  cashes: Float32Array;
  dds: Float32Array;
  maxDds: Float32Array;
  maxUws: Float32Array;
  belowInitPeriods: Float32Array;
  consecutiveSellPeriods: Float32Array;
  bankruptCount: number;
}

/**
 * Aggregated Monte Carlo output produced by `aggregateResultsProduction` and enriched with metadata.
 * Unit conventions:
 * - Percentages (`0-100`): `successRate`, `targetAssetMaintainRate`, `targetAssetRatio`
 * - Decimal drawdown fractions (`[-1, 0]`): `ddPercentileData`, `worst10MaxDd`, `worst5MaxDd`, `maxDdPerPath`
 * - Durations (months): `medianMaxUw`, `worst10MaxUw`, `worst10ConsecutiveSell`, `maxUwPerPath`, `belowInitPeriods`, `consecutiveSellPeriods`
 * - Monetary series/scalars (base currency units): `totalPercentileData`, `cashPercentileData`, `finalMedian`
 */
export interface AggregatedMetrics {
  percentiles: number[];
  totalPercentileData: Float32Array[];
  cashPercentileData: Float32Array[];
  ddPercentileData: Float32Array[];
  successRate: number;
  finalMedian: number;
  worst10MaxDd: number;
  worst5MaxDd: number;
  medianMaxUw: number;
  worst10MaxUw: number;
  worst10ConsecutiveSell: number;
  maxDdPerPath: Float32Array;
  maxUwPerPath: Float32Array;
  belowInitPeriods: Float32Array;
  consecutiveSellPeriods: Float32Array;
  params: { simPaths: number; totalMonths: number };
  dataLen: number;
  targetAssetMaintainRate: number;
  targetAssetRatio: number;
  usedSeed?: number;
  modelType?: string;
  usedDf?: number;
  runTimeMs?: number;
  currency?: string;
}

export interface AggregateProductionOptions {
  totalsBuffer: ArrayBufferLike;
  cashesBuffer: ArrayBufferLike;
  ddsBuffer: ArrayBufferLike;
  maxDdPerPath: Float32Array | ArrayLike<number>;
  maxUwPerPath: Float32Array | ArrayLike<number>;
  belowInitPeriods?: Float32Array | ArrayLike<number>;
  consecutiveSellPeriods?: Float32Array | ArrayLike<number>;
  simPaths: number;
  dataLen: number;
  percentiles: number[];
  bankruptCount: number;
  targetAssetRatio: number;
  initialTotalAssets: number;
}
