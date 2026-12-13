# Headless API Reference

## Overview

`src/headless.ts` provides a headless execution module that runs simulations in a single process without Web Workers.
It is designed primarily for use in Node.js environments and is called by the CLI (`dist/cli.js`).

Computation results are bit-for-bit identical to the Worker-based version (`src/simulation-engine.ts` + `src/worker.ts`).

## Memory Warning

The module holds three Float32Array buffers (`totals`, `cashes`, `dds`) of size `simPaths × dataLen` each.
At 50,000 paths × 361 months (30 years), peak memory usage is approximately **350 MB**.
This is within the Node.js default heap limit (~1.5 GB), but be cautious with large-scale runs.

## Functions

### `runSimulationHeadless(params, percentiles, options)`

```typescript
import { runSimulationHeadless } from './src/headless.ts';
```

#### Arguments

| Argument | Type | Default | Description |
|---|---|---|---|
| `params` | `Object` | (required) | Normalized simulation parameters. Must be produced by `normalizeHeadlessParams()`. |
| `percentiles` | `number[]` | `[10,30,50,70,90]` | Percentiles to compute (integers 1–99, max 5 entries). |
| `options` | `Object` | `{}` | Optional settings. |
| `options.onProgress` | Function | none | Progress callback `(percent: number) => void`. Called every 100 paths, and once more with `100` after the loop completes. |

#### Return Value

The return value of `aggregateResultsProduction()` with the following meta fields appended:

| Field | Type | Description |
|---|---|---|
| `percentiles` | `number[]` | Percentile levels computed (e.g., `[10, 30, 50, 70, 90]`) |
| `successRate` | `number` | Success rate (%) |
| `finalMedian` | `number` | Median total assets at final month |
| `worst10MaxDd` | `number` | 10% probability level (10th percentile) maximum drawdown |
| `worst5MaxDd` | `number` | 5% probability level (5th percentile) maximum drawdown |
| `medianMaxUw` | `number` | 50% probability level (median) longest stagnation period (months) |
| `worst10MaxUw` | `number` | 10% probability level (90th percentile) longest stagnation period (months) |
| `worst10ConsecutiveSell` | `number` | 10% probability level (90th percentile) longest consecutive risk-asset sell period while below initial total assets (months) |
| `totalPercentileData` | `Float32Array[]` | Total assets percentile time series (pre-conversion) |
| `cashPercentileData` | `Float32Array[]` | Cash buffer percentile time series |
| `ddPercentileData` | `Float32Array[]` | Drawdown percentile time series |
| `maxDdPerPath` | `Float32Array` | Maximum drawdown per path |
| `maxUwPerPath` | `Float32Array` | Longest stagnation period per path |
| `belowInitPeriods` | `Float32Array` | Longest period below initial total assets per path (months) |
| `consecutiveSellPeriods` | `Float32Array` | Longest risk asset sell period per path (months) |
| `targetAssetMaintainRate` | `number` | Target asset maintenance rate (%) |
| `targetAssetRatio` | `number` | Target asset ratio configured (%) |
| `usedSeed` | `number` | Seed value used |
| `modelType` | `'log-normal' \| 'log-t'` | Fluctuation model used |
| `usedDf` | `number` | Degrees of freedom used |
| `currency` | `'JPY' \| 'USD'` | Currency label (no conversion applied) |
| `params` | `{ simPaths: number; totalMonths: number }` | Summary of executed path count and total months |
| `dataLen` | `number` | Time series length (`simYears * 12 + 1`) |

> **Important**: `Float32Array` fields (time series and per-path arrays `maxDdPerPath`, `maxUwPerPath`, `belowInitPeriods`, `consecutiveSellPeriods`) cannot be serialized by `JSON.stringify` directly. Apply `toPlain()` (implemented in `src/cli.ts` / `dist/cli.js`) before JSON output. In `dist/cli.js` `--no-file` / scalar summary mode, large per-path TypedArrays are intentionally omitted during serialization.

## Parameter Normalization

### `normalizeHeadlessParams(raw)`

```typescript
import { normalizeHeadlessParams } from './src/core/headless-params.ts';
```

Accepts a raw input object (flat JSON in base currency units), fills missing fields with
`HEADLESS_DEFAULTS`, and applies the same clamps and corrections used by `getParamsFromInputs`
and `comparison-runner`. Returns a fully normalized params object.

**Clamp aggregation layer**: `runSimulationHeadless` does NOT clamp. Always call this function first.

### `HEADLESS_DEFAULTS`

| Key | Default | Unit |
|---|---|---|
| `initialRiskAsset` | `100_000_000` | Base currency unit (JPY or USD) |
| `initialCashBuffer` | `10_000_000` | Base currency unit |
| `monthlyExpense` | `300_000` | Base currency unit |
| `expenseChangeToggle` | `false` | boolean (enable scheduled withdrawal change) |
| `expenseChangeYear` | `16` | 1-indexed start year (`2`–`simYears`; Year 16 = month 181+) |
| `postChangeMonthlyExpense` | `200_000` | Base currency unit (real terms; specify explicitly in USD mode) |
| `expectedReturn` | `10.0` | % |
| `volatility` | `18.0` | % |
| `inflationRate` | `2.0` | % |
| `simYears` | `30` | years |
| `simPaths` | `10000` | paths |
| `seedNum` | `123456` | integer |
| `currency` | `'JPY'` | label string |
| `cashBufferToggle` | `false` | boolean |
| `guardrailToggle` | `false` | boolean |
| other booleans | `false` | — |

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
