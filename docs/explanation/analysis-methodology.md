# Analysis Methodology

This document explains how the Sensitivity Analysis tab computes and displays results.

Source files: `src/analysis-runner.ts`, `src/analysis-ui.ts`.

## Overview

The Analysis tab runs a one-factor-at-a-time (OAT) sensitivity analysis. For each selected factor, it runs up to 4 additional simulations (all other factors held constant), then displays how each metric changes across the factor range.

## Factor Levels and the 5-Level Scale

Each factor is varied across 5 levels: `[-2, -1, 0, +1, +2]` (defined in `src/analysis-runner.ts`).

- **Level 0** is the baseline. It is **skipped** during the loop because the baseline simulation has already been run separately and its results are stored as `baseScenario`. Only levels `[-2, -1, +1, +2]` produce new simulations — a total of 4 simulations per factor.
- The value applied at each level is clamped to the factor's UI-unit domain via `clampFactorValue(factor.key, baseValue + factor.step * level)` using `FACTOR_BOUNDS` (`src/core/factors.ts`).

From `src/analysis-runner.ts`:
```typescript
for (const level of [-2, -1, 0, 1, 2]) {
    if (level === 0) continue; // Skip baseline (already executed)
    const clampedUiValue = AS.clampFactorValue(factor.key, baseValue + factor.step * level);
    applyFactorChange(modifiedEp, factor, clampedUiValue);
    ...
}
```

## Unit Scaling (`applyFactorChange`)

Each factor definition includes a `scale` field that converts UI units to raw simulation units.
For example, `initial_risk_asset_jpy` uses `scale: 1e8` (1 億), so a UI value of `1.0` maps to `100,000,000` in the parameter.

```typescript
// src/analysis-runner.ts
export function applyFactorChange(ep: BaseEffectiveParams, factor: FactorDefinition, value: number): void {
    const scaledValue = factor.scale && factor.scale !== 1
        ? Math.round(value * factor.scale)
        : value;
    ep[factor.paramKey] = scaledValue;
}
```

The 10 factors and their steps are listed in [Metrics Glossary](../reference/metrics-glossary.md).

> **Note on Scheduled Monthly Withdrawal Change**: When `expenseChangeToggle` is enabled, the `monthly_expense_jpy` sensitivity factor varies only the **initial monthly withdrawal** (`monthlyExpense`); `postChangeMonthlyExpense` and `expenseChangeYear` remain fixed at their base scenario values.

## Linear Interpolation for the Target Table

The "Target Table" shows how much each factor must change to move a chosen metric (e.g., success rate) by a target improvement (e.g., +5 percentage points).

The calculation sorts the 5 scenario points (base + 4 clamped variants) in ascending order of **`factorValue`** and scans all adjacent intervals `[a, b]` that bracket `targetValue` (`Math.min(a.metricValue, b.metricValue) <= targetValue <= Math.max(a.metricValue, b.metricValue)`):

- When `denom = b.metricValue - a.metricValue` is non-zero, linear interpolation computes `candidate = a.factorValue + ((targetValue - a.metricValue) / denom) * (b.factorValue - a.factorValue)`.
- When `denom === 0` (flat or boundary-clamped duplicate plateau), the endpoint closer to `baseVal` (`|a.factorValue - baseVal| <= |b.factorValue - baseVal|`) is selected without division by zero.
- Across all bracketing candidates, the candidate minimizing `Math.abs(candidate - baseVal)` is chosen using a strict inequality (`dist < bestDist`) so equidistant two-solution ties deterministically prefer the smaller `factorValue`.

From `src/analysis-ui.ts`:
```typescript
points.sort((a, b) => (a.factorValue - b.factorValue) || (a.metricValue - b.metricValue));
// Scan all adjacent bracketing intervals [a, b]:
const denom = b.metricValue - a.metricValue;
const candidate = denom === 0
    ? (Math.abs(a.factorValue - baseVal) <= Math.abs(b.factorValue - baseVal) ? a.factorValue : b.factorValue)
    : a.factorValue + ((targetValue - a.metricValue) / denom) * (b.factorValue - a.factorValue);
```

If no adjacent interval brackets `targetValue` (strictly outside all scenario metric ranges), the row shows "Out of range."

## Trend Judgment (Compare Cards)

The per-factor comparison cards show the direction and magnitude of each factor's effect.
The displayed values are the raw metric readings at each of the 4 non-baseline levels;
no additional trend-fitting is applied — the sign of the change relative to the base is used directly to color the delta (green = improvement, red = degradation based on the metric direction).

## Progress Reporting

Total scenarios = 1 (base) + Σ(4 per selected factor). Progress is reported via `onProgress({ done, total })` after each simulation completes, allowing the UI to update a progress bar in real time.
