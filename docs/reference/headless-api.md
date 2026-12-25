# Headless API Reference

## Overview

`src/headless.ts` provides a headless execution module that runs simulations in a single process without Web Workers.
It is designed primarily for use in Node.js environments and is called by the CLI (`dist/cli.js`).

Computation results are bit-for-bit identical to the Worker-based version (`src/simulation-engine.ts` + `src/worker.ts`).

## Memory Warning

The module holds three `Float32Array` buffers (`totalsBuffer`, `cashesBuffer`, `ddsBuffer`) of size `simPaths × dataLen` each.
At 50,000 paths × 361 data points (`360 months` / 30 years + initial month `0`), peak memory usage is approximately **350 MB**.
This is within the Node.js default heap limit (~1.5 GB), but be cautious with large-scale runs.

## Functions

### `runSimulationHeadless(params, percentiles, options)`

```typescript
// Intended for TypeScript bundlers / test runners (Vitest, tsup);
// internal imports use ESM `.js` specifiers, so plain Node.js cannot import `.ts` directly without bundling/compilation.
import { runSimulationHeadless, type HeadlessOptions } from './src/headless.ts';
```

#### Arguments

| Argument | Type | Default | Description |
|---|---|---|---|
| `params` | `SimulationParams` | (required) | Normalized simulation parameters. Must be produced by `normalizeHeadlessParams()`. |
| `percentiles` | `number[]` | `[10,30,50,70,90]` | Normalized percentiles to compute (integers 1–99, max 5 entries). Passed directly to aggregation without re-clamping; call `normalizeHeadlessPercentiles()` for untrusted inputs. |
| `options` | `HeadlessOptions` | `{}` | Optional settings (`{ onProgress?: (percent: number) => void }`). |
| `options.onProgress` | Function | none | Progress callback `(percent: number) => void`. Called every 100 paths, and once more with `100` after the loop completes. |

#### Return Value

The return value of `aggregateResultsProduction()` with the following meta fields appended:

| Field | Type | Description |
|---|---|---|
| `percentiles` | `number[]` | Percentile levels computed (e.g., `[10, 30, 50, 70, 90]`) |
| `successRate` | `number` | Success rate (%) |
| `finalMedian` | `number` | Median total assets at final month (base currency unit) |
| `worst10MaxDd` | `number` | 10% probability level (10th percentile) maximum drawdown (fraction in `[-1, 0]`) |
| `worst5MaxDd` | `number` | 5% probability level (5th percentile) maximum drawdown (fraction in `[-1, 0]`) |
| `medianMaxUw` | `number` | 50% probability level (median) longest underwater period (months) |
| `worst10MaxUw` | `number` | 10% probability level (90th percentile) longest underwater period (months) |
| `worst10ConsecutiveSell` | `number` | 10% probability level (90th percentile) longest consecutive risk-asset sell period while below initial total assets (months) |
| `totalPercentileData` | `Float32Array[]` | Total assets percentile time series (base currency unit) |
| `cashPercentileData` | `Float32Array[]` | Cash buffer percentile time series (base currency unit) |
| `ddPercentileData` | `Float32Array[]` | Drawdown percentile time series (fraction in `[-1, 0]`) |
| `maxDdPerPath` | `Float32Array` | Maximum drawdown per path (fraction in `[-1, 0]`) |
| `maxUwPerPath` | `Float32Array` | Longest underwater period per path (months) |
| `belowInitPeriods` | `Float32Array` | Longest consecutive period below initial total assets per path (months) |
| `consecutiveSellPeriods` | `Float32Array` | Longest consecutive risk-asset sell period while below initial total assets per path (months) |
| `targetAssetMaintainRate` | `number` | Target asset maintenance rate (%) |
| `targetAssetRatio` | `number` | Target asset ratio configured (%) |
| `usedSeed` | `number` | Seed value used |
| `modelType` | `'log-normal' \| 'log-t'` | Fluctuation model used |
| `usedDf` | `number` | Degrees of freedom computed (`Math.max(2.5, ...)`, always populated even when `modelType === 'log-normal'`) |
| `currency` | `'JPY' \| 'USD'` | Currency label (no conversion applied) |
| `params` | `{ simPaths: number; totalMonths: number }` | Summary of executed path count and total months *(note: `dist/cli.js` overwrites this top-level field with the 28-key normalized input snapshot)* |
| `dataLen` | `number` | Time series length (`simYears * 12 + 1`) |

> **Important**: `Float32Array` fields (time series and per-path arrays `maxDdPerPath`, `maxUwPerPath`, `belowInitPeriods`, `consecutiveSellPeriods`) are serialized by `JSON.stringify` as indexed objects (`{"0": ...}`) rather than JSON arrays. Convert them via `Array.from()` (as done internally by the non-exported `toPlain()` helper inside `src/cli.ts`) before JSON output. In `dist/cli.js` `--no-file` / scalar summary mode, percentile time-series arrays, per-path TypedArrays, and top-level `targetAssetRatio` are intentionally omitted.

## Parameter Normalization

### `normalizeHeadlessParams(raw)`

```typescript
import { normalizeHeadlessParams, normalizeHeadlessPercentiles } from './src/core/headless-params.ts';
```

Accepts a raw input object (flat JSON in base currency units), fills missing fields with
`HEADLESS_DEFAULTS`, and applies the input clamps and corrections aligned with `getParamsFromInputs`
(note: `comparison-runner` and `analysis-runner` differ slightly by not rounding `simPaths` and zeroing `initialCashBuffer` when `cashBufferToggle` is `false`; the Comparison tab also clamps seed `0` to `1` via `setCommonSeed`). Returns a fully normalized `HeadlessParams` object.

**Input clamp layer**: `runSimulationHeadless` does not clamp input fields (aside from clamping derived `usedDf` with `Math.max(2.5, ...)`). Always call `normalizeHeadlessParams()` first.

### `normalizeHeadlessPercentiles(arr)`

Normalizes a raw percentiles array for headless/CLI execution: filters out non-numeric values (`null`, `''`, booleans, `NaN`, non-finite), rounds to integers in `1`–`99`, deduplicates, sorts ascending, caps at 5 entries, and falls back to `[10, 30, 50, 70, 90]` when empty or invalid.

### `HEADLESS_DEFAULTS`

Complete 28-key default object in `src/core/headless-params.ts` (see [Parameter Reference](./parameter-reference.md) for full descriptions and clamp bounds):

| Key | Default | Unit / Type |
|---|---|---|
| `initialRiskAsset` | `100_000_000` | Base currency unit (JPY or USD) |
| `initialCashBuffer` | `10_000_000` | Base currency unit |
| `monthlyExpense` | `300_000` | Base currency unit |
| `expenseChangeToggle` | `false` | boolean (enable scheduled withdrawal change) |
| `expenseChangeYear` | `16` | 1-indexed start year (`[2, Math.max(2, simYears)]`; Year 16 = month 181+) |
| `postChangeMonthlyExpense` | `200_000` | Base currency unit (real terms; specify explicitly in USD mode) |
| `expectedReturn` | `10.0` | % |
| `volatility` | `18.0` | % |
| `inflationRate` | `2.0` | % |
| `simYears` | `30` | years |
| `simPaths` | `10000` | paths |
| `drawdownTrigger` | `-20.0` | % |
| `drawdownReplenish` | `-5.0` | % |
| `replenishPace` | `5.0` | × monthly withdrawal |
| `guardrailTrigger` | `-20.0` | % |
| `guardrailReduction` | `-20.0` | % |
| `guardrailRelease` | `-15.0` | % |
| `infVol` | `2.0` | % |
| `infAr` | `0.5` | AR-1 coefficient (`0`–`1.0`) |
| `simDfNum` | `4.0` | degrees of freedom (`≥ 2.5`) |
| `seedNum` | `123456` | integer |
| `targetAssetRatio` | `100.0` | % (`0`–`500`) |
| `cashBufferToggle` | `false` | boolean |
| `guardrailToggle` | `false` | boolean |
| `useArInflation` | `false` | boolean |
| `useTDistribution` | `false` | boolean |
| `simDfManual` | `false` | boolean (`false` = auto DF) |
| `currency` | `'JPY'` | label string (`'JPY'` \| `'USD'`) |

## Currency Notes

- `currency` is a label (metadata) only. It does not affect any monetary calculations.
- No fixed-rate conversion ($1 = 100 JPY) is applied.
- When running in USD mode, pass monetary values in dollar units as-is.
- For a comparison between Browser UI and CLI/Headless currency handling, see [Currency Semantics in Parameter Reference](./parameter-reference.md#currency-semantics).


## Usage Example

```typescript
import { normalizeHeadlessParams } from './src/core/headless-params.ts';
import { runSimulationHeadless } from './src/headless.ts';

const params = normalizeHeadlessParams({
    initialRiskAsset: 100_000_000,  // 100M JPY
    monthlyExpense: 300_000,        // 300K JPY/month
    simPaths: 10000,
    seedNum: 123456,
});

const result = runSimulationHeadless(params, [10, 30, 50, 70, 90]);
console.log('Success rate:', result.successRate, '%');
console.log('Final median:', result.finalMedian, 'JPY');
```
