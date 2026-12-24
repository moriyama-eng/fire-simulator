# Metrics Glossary

Definitions of all metrics, factors, and statistical terms used in the FIRE Monte Carlo Simulator.

## Terminology

| Term | Definition |
|---|---|
| **CB (Cash Buffer)** | A risk-free cash reserve drawn from during a market crash to avoid selling risk assets at a loss. |
| **GR (Guardrail)** | A rule that automatically reduces monthly spending when assets decline below a threshold. |
| **Factor** | A simulation parameter targeted for sensitivity analysis. There are 10 factors (see below). |
| **Level** | The stage of change applied to a factor during analysis. 5 stages: −2, −1, 0, +1, +2. |
| **Base scenario** | The baseline simulation result with no changes applied to any factor. Displayed as "Base Scenario" in the UI; referenced as `baseScenario` in code. |
| **Path** | A single Monte Carlo trial — one complete simulation of all months using a unique sequence of random returns. |
| **Percentile** | The threshold value below which a given percentage of paths fall (computed for total assets, cash buffer, drawdown, and per-path risk metrics). |

## Simulation Output Metrics

### Success Rate

The fraction of simulation paths (out of `simPaths` total) in which total assets did not become bankrupt (`currentRiskAsset + currentCash <= EPSILON`, where `EPSILON = 1.0` in base currency units) at any month `t = 1..totalMonths` (inclusive of the final month). Expressed as a percentage.

Computed in `src/core/aggregation.ts`:
```
successRate = (simPaths - bankruptCount) / simPaths * 100
```

### Final Total Assets

Asset level at the final time step (`dataLen - 1`) for a given percentile. `finalMedian` is always the 50th-percentile value (`floor(0.50 * (simPaths - 1))`): it is read from `totalPercentileData` when `50` is included in `percentiles`, or computed directly via `quickselectSafe` on final-month total assets otherwise.

### Target Asset Maintenance Rate

Probability that final nominal total assets (not inflation-adjusted) are at or above `initialTotalAssets × (targetAssetRatio / 100)`, where `initialTotalAssets = initialRiskAsset + (cashBufferToggle ? initialCashBuffer : 0)` (when `cashBufferToggle` is `false`, `initialCashBuffer` is excluded).

```
targetThreshold = initialTotalAssets × (targetAssetRatio / 100)
targetAssetMaintainRate = (paths where finalAsset >= targetThreshold) / simPaths × 100
```

Source: `src/core/aggregation.ts`, `aggregateResultsProduction`.

### Maximum Drawdown (worst 5% / worst 10%)

Peak-to-trough decline in total assets across the simulation period, expressed as a non-positive fraction in `[-1, 0]` (`0` when assets never fall below a previous peak; `-1.0` on bankruptcy). `worst10MaxDd` is the 10th-percentile worst value — i.e., the 10% probability level on the Max Drawdown CDF chart.

Computed via `quickselectSafe` on `maxDdPerPath`:

```
worst5Idx  = floor(0.05 × (simPaths − 1))
worst10Idx = floor(0.10 × (simPaths − 1))
worst5MaxDd  = quickselectSafe(ddCopy, worst5Idx, ...)
worst10MaxDd = quickselectSafe(ddCopy, worst10Idx, ...)
```

Source: `src/core/aggregation.ts` (`aggregateResultsProduction`).

### Underwater Period (Stagnation Duration)

Number of consecutive months a path spends with total assets below its previous peak (high-water mark). The longest such period per path is tracked (`maxUwMonths` / `maxUwPerPath`).

For paths that go bankrupt at month `t`, the remaining simulation months (`remainingMonths = (totalMonths - t) + 1`) are added so that bankruptcy is treated as remaining underwater until the end of the simulation (`src/core/simulation.ts`).

`medianMaxUw` and `worst10MaxUw` are the 50th-percentile (50% probability level on the CCDF chart) and 90th-percentile (10% probability level) values across all paths, computed via `quickselectSafe` on `maxUwPerPath`.

### Duration Below Initial Total Assets (`belowInitPeriods`)

Number of consecutive months a path spends with post-spending nominal total assets strictly below `initialTotalAssets` (`eomAsset < initialTotalAssets`, where `initialTotalAssets` excludes `initialCashBuffer` when `cashBufferToggle` is `false` and is not inflation-adjusted). The longest consecutive streak per path is tracked as `maxBelowInitPeriod` (`belowInitPeriods`).

- The counter resets to `0` in any month where `eomAsset >= initialTotalAssets`.
- For paths that go bankrupt at month `t`, `remainingMonths = (totalMonths - t) + 1` is added as if the below-initial state persists until the end of the simulation (`src/core/simulation.ts`).

### Consecutive Loss-Sell Period (worst 10%)

Number of consecutive months a path sells risk assets (`soldFromRisk === true`) while nominal total assets are below `initialTotalAssets` (`consecutiveSellPeriods` / `maxConsecutiveSellPeriod`).

- `soldFromRisk` is `true` for direct risk-asset withdrawals, withdrawals during replenishment mode, and shortfall correction months (`currentCash < 0` or `currentRiskAsset < 0`).
- `soldFromRisk` is forced to `false` whenever `currentExpense <= 0` (even during replenishment mode), which resets the consecutive streak.
- For paths that go bankrupt at month `t`, the remaining simulation months (`remainingMonths = (totalMonths - t) + 1`) are added as if selling continues until the end of the simulation (`src/core/simulation.ts`).

`worst10ConsecutiveSell` is the 90th-percentile worst value across all paths — i.e., the 10% probability level (severe 1-in-10 case, corresponding to 10% on the CCDF chart) — computed via `quickselectSafe` on a non-mutating copy of `consecutiveSellPeriods` (defaulting to `0` when omitted or empty):

```
worst10SellIdx = floor(0.90 × (simPaths − 1))
worst10ConsecutiveSell = quickselectSafe(sellCopy, worst10SellIdx, ...)
```

Source: `src/core/aggregation.ts` (`aggregateResultsProduction`).

### Psychological Load KPIs (Summary Card Mapping & Color Heuristics)

The summary card's Psychological Load block displays three downside metrics mapped directly to the vertical "Probability" axis of the distribution charts:

| Summary Card Label (EN / JA) | Metric Field | Chart Probability Level | Corresponding Chart |
|---|---|---|---|
| `Max Drawdown (10% Prob)` / `最大下落率（発生確率10%）` | `worst10MaxDd` | 10% (10th percentile, negative) | Max Drawdown Probability |
| `Max Underwater (50% Prob)` / `最長停滞期間（発生確率50%）` | `medianMaxUw` | 50% (50th percentile) | Longest Underwater Period Probability |
| `Loss-Sell Streak (10% Prob)` / `元本割れ連続売却（発生確率10%）` | `worst10ConsecutiveSell` | 10% (90th percentile) | Consecutive Risk-Asset Sales While Below Initial Assets Probability |

> **Note on UI threshold colors**: The three-tier green / amber / rose text colors applied in `getPsychMetricColorClass()` (`src/app/summary.ts` — Max Drawdown `-30% / -50%`, Max Underwater `36 / 72 months`, Loss-Sell Streak `12 / 36 months`) are tool-specific visual heuristics for quick readability, not standardized clinical or financial stress criteria.

### CDF / CCDF Charts

Cumulative and complementary-cumulative distribution functions of per-path statistics (maximum drawdown, underwater period, duration below initial total assets, consecutive loss-sell period).

Generated by `buildCdfPoints` in `src/app/charts.ts`:

- **CDF** (`mode='cdf'`): Used by the Max Drawdown Probability chart (drawdowns converted to `%`, clamped to `[-100, 0]`, rounded to `0.1%`). For sorted data index `i`, `P(X ≤ x) = (i + 1) / simPaths × 100` (last-wins for repeated values).
- **CCDF** (`mode='ccdf'`, default): Used by the three duration charts (Longest Underwater Period, Duration Below Initial Assets, Consecutive Risk-Asset Sales). `P(X ≥ x) = (simPaths − i) / simPaths × 100` (first-wins for repeated values).
- Both modes always include the anchor point `{ x: 0, y: 100 }`.

## Analysis Factors

The 10 analysis factors and their UI-unit clamp bounds (`FACTOR_BOUNDS`) are defined in `src/core/factors.ts`. Each factor has a `step` (the unit change per level) and a `paramKey` (the simulation parameter it controls).

| Factor Key | Label | Step | Unit | UI-Unit Bounds (`FACTOR_BOUNDS`) | Parameter |
|---|---|---|---|---|---|
| `initial_risk_asset_jpy` | Initial Risk Assets | 0.1 | 億 (×10⁸ JPY) | `min: 0` | `initialRiskAsset` |
| `initial_cash_buffer_jpy` | Initial Cash Buffer | 500 | 万 (×10⁴ JPY) | `min: 0` | `initialCashBuffer` |
| `monthly_expense_jpy` | Initial Monthly Withdrawal | 5 | 万 (×10⁴ JPY) | `min: 0` | `monthlyExpense` |
| `expected_return_pct` | Expected Return | 1.0 | % | `min: -99.99` | `expectedReturn` |
| `volatility_pct` | Volatility | 1.0 | % | `min: 0` | `volatility` |
| `inflation_rate_pct` | Inflation Rate | 0.5 | % | `min: -99.99` | `inflationRate` |
| `drawdown_trigger_pct` | Drawdown Trigger | 5.0 | % | `[-100, 0]` | `drawdownTrigger` |
| `replenish_pace_x_expense` | Replenishment Pace | 0.5 | × withdrawal | `min: 0` | `replenishPace` |
| `guardrail_trigger_pct` | Guardrail Trigger | 5.0 | % | `[-100, 0]` | `guardrailTrigger` |
| `guardrail_reduction_pct` | Guardrail Reduction | 5.0 | % | `[-100, 0]` | `guardrailReduction` |

Source: `src/core/factors.ts` (10 entries, verified against `tests/unit/analysis-state.test.ts` `expect(FACTORS.length).toBe(10)`).

> **Note**: `drawdown_trigger_pct`, `replenish_pace_x_expense` require `cashBufferToggle: true`. `guardrail_trigger_pct`, `guardrail_reduction_pct` require `guardrailToggle: true`.
