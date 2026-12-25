# Analysis Methodology

This document explains how the Sensitivity Analysis tab computes and displays results.

Source files: `src/analysis-runner.ts`, `src/analysis-state.ts`, `src/analysis-ui.ts`, `src/core/factors.ts`.

## Overview

The Analysis tab runs a one-factor-at-a-time (OAT) sensitivity analysis. For each selected factor, it runs a total of 4 additional simulations with all other factors held constant (except that varying `guardrail_trigger_pct` above `guardrailRelease` automatically adjusts `guardrailRelease` up to `guardrailTrigger` via `resolveGuardrailRelease()`), then displays how each metric changes across the factor range.

## Factor Levels and the 5-Level Scale

Each factor is varied across 5 levels: `[-2, -1, 0, +1, +2]` (defined in `src/analysis-runner.ts`).

- **Level 0** is the baseline. It is **skipped** during the loop because the baseline simulation has already been run separately and its results are stored as `baseScenario`. Only levels `[-2, -1, +1, +2]` produce new simulations — a total of 4 simulations per factor.
- The value applied at each level is clamped to the factor's UI-unit domain via `clampFactorValue(factor.key, baseValue + factor.step * level)` using `FACTOR_BOUNDS` (`src/core/factors.ts`).

From `src/analysis-runner.ts`:
```typescript
for (const level of [-2, -1, 0, 1, 2]) {
    if (level === 0) continue; // Skip baseline (already executed)
    const modifiedEp: BaseEffectiveParams = { ...baseEp };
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

The "Target Table" shows how much each factor must change to move a chosen metric by a fixed or auto-adjusted improvement target (`src/analysis-state.ts` `getSuccessRateTargetDelta()` and `src/analysis-ui.ts`):

- **`success_rate_pct`**: Auto-adjusted from current base success rate — `>= 95%` keeps the card visible while replacing the table with the `analysis.successRateHigh` message (`delta = 0`, already high), `90%–<95%` uses `+1%pt`, `85%–<90%` uses `+2%pt`, and `<85%` uses `+5%pt`.
- **`final_p10_jpy`**: `+20,000,000 JPY` (`+$200K` in EN display units).
- **`worst10_max_dd`**: `+0.05` (`+5%pt` reduction in drawdown severity).

The calculation sorts the 5 scenario points (base + 4 clamped variants) in ascending order of **`factorValue`** and scans all adjacent intervals `[a, b]` that bracket `targetValue` (`Math.min(a.metricValue, b.metricValue) <= targetValue <= Math.max(a.metricValue, b.metricValue)`):

- When `denom = b.metricValue - a.metricValue` is non-zero, linear interpolation computes `candidate = a.factorValue + ((targetValue - a.metricValue) / denom) * (b.factorValue - a.factorValue)`.
- When `denom === 0` (flat or boundary-clamped duplicate plateau), the endpoint closer to `baseVal` (`|a.factorValue - baseVal| <= |b.factorValue - baseVal|`) is selected without division by zero.
- Across all bracketing candidates, the candidate minimizing `Math.abs(candidate - baseVal)` is chosen using a strict inequality (`dist < bestDist`) so equidistant two-solution ties deterministically prefer the smaller `factorValue`.

From `src/analysis-ui.ts`:
```typescript
points.sort((a, b) => (a.factorValue - b.factorValue) || (a.metricValue - b.metricValue));
// Scan all adjacent bracketing intervals [a, b]:
const denom = b.metricValue - a.metricValue;
let candidate: number;
if (denom === 0) {
    candidate = Math.abs(a.factorValue - baseVal) <= Math.abs(b.factorValue - baseVal)
        ? a.factorValue
        : b.factorValue;
} else {
    const fraction = (targetValue - a.metricValue) / denom;
    candidate = a.factorValue + fraction * (b.factorValue - a.factorValue);
}
```

If no adjacent interval brackets `targetValue` (strictly outside all scenario metric ranges), the row shows `"Improvement target unreachable within this factor's range."` (`analysis.outOfRange`).

## Trend Judgment (Compare Cards)

The per-factor comparison cards display all **5 levels** (`[+2, +1, 0 (base), -1, -2]`) across the three tracked metrics (`success_rate_pct`, `final_p10_jpy`, `worst10_max_dd`, where larger values are always better).

Bar colors (`positive` = green, `negative` = red, `base` = indigo) are assigned via a **global endpoint trend** (`src/analysis-ui.ts`):

- Compute `trend = metric(+2) - metric(-2)`.
- Level `0` always uses `'base'`.
- For non-baseline levels, if either endpoint is missing or `|trend| < 1e-12`, `level > 0` maps to `'positive'` and `level < 0` to `'negative'`.
- Otherwise, `level * trend > 0` maps to `'positive'` (improving direction) and `level * trend <= 0` maps to `'negative'` (worsening direction).

## Progress Reporting

Total scenarios = 1 (base) + Σ(4 per selected factor). `runAnalysis()` invokes `onProgress({ done: 0, total })` before the base simulation, runs the base scenario without emitting `done: 1`, and then calls `onProgress({ done, total })` after each factor-level simulation completes (reporting `done: 2..total`), allowing the UI to update the Run Analysis button's progress indicator in real time.
