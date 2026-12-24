# Simulation Decision Timing

## Monthly Processing Order

In this Monte Carlo simulator (`src/core/simulation.ts`), each month `t` is executed in the following order:

1. **Update inflation rate and multiplier**: Compute the inflation multiplier for month `t` (fixed compounding or AR-1 variable inflation).
2. **Apply market return**: Multiply the risk-asset balance by the current month's market return (log-normal or log-t distribution).
3. **Execute spending (withdrawal)**: Deduct the inflation-adjusted monthly spending from assets according to the withdrawal source, cash-buffer state, replenishment mode, and spending guardrail decided at the end of the previous month. When the optional **scheduled monthly withdrawal change** is enabled (`expenseChangeToggle: true`), the base monthly spending (entered in initial purchasing power / real terms) switches from `monthlyExpense` to `postChangeMonthlyExpense` starting at the 1-indexed year `expenseChangeYear` — i.e., from month `t = 12 * (expenseChangeYear - 1) + 1` (`t > 12 * (expenseChangeYear - 1)`; for example, Year 16 applies from month 181 onward) — and is then adjusted by the cumulative inflation multiplier (and guardrail adjustment if active). Because this schedule is predetermined rather than threshold-triggered, it applies directly on the scheduled month without the end-of-month decision lag. During cash-buffer replenishment mode, the monthly replenishment cap (`currentExpense * replenishPace`) also scales with the active `currentExpense`; setting `postChangeMonthlyExpense` to `0` stops replenishment (`0 * replenishPace = 0`) from the change year onward.
4. **Bankruptcy check (immediate termination)**: Immediately after withdrawal, if `currentRiskAsset + currentCash <= EPSILON` (`EPSILON = 1.0`), the path is marked bankrupt at month `t`: balances are zeroed, `dds` is filled with `-1.0` from month `t` through `totalMonths`, remaining months `(totalMonths - t) + 1` are added to underwater / below-initial / consecutive-sell streaks, and the monthly loop terminates via `break`.
5. **Zero-withdrawal & shortfall correction**: If `currentExpense <= 0`, `soldFromRisk` is cleared to `false` (even during replenishment mode). If `currentCash < 0`, the shortfall is transferred from `currentRiskAsset` (setting `soldFromRisk = true`); if `currentRiskAsset < 0`, the shortfall is covered from `currentCash` (also keeping `soldFromRisk = true`).
6. **Confirm post-spending total assets**: Compute end-of-month total assets `eomAsset = currentRiskAsset + currentCash` and end-of-month drawdown `eomDD = Math.min(0, (eomAsset - Math.max(highWaterMark, EPSILON)) / Math.max(highWaterMark, EPSILON))`.
7. **End-of-month evaluation (`evaluateMonthEnd`) and risk streak updates**: Based on `eomAsset` and `eomDD`, evaluate all threshold rules (results apply to the next month's withdrawal) and update below-initial (`eomAsset < initialTotalAssets`) and consecutive loss-sell (`isBelowInit && soldFromRisk`) streaks.

### Threshold Boundary Conditions (Inclusive)

All end-of-month threshold checks in `evaluateMonthEnd` (`src/core/simulation.ts`) are inclusive:

- Cash buffer activation: `eomDD <= ddThreshold`
- Guardrail activation: `eomDD <= triggerGR`
- Guardrail deactivation: `eomDD >= releaseGR` (checked in an `else if` branch after activation, so when `triggerGR === releaseGR` and `eomDD === triggerGR`, **activation takes precedence**)
- New high-water mark & replenishment start: `eomAsset >= highWaterMark`
- Replenishment stop: `eomDD <= ddReplenishThreshold` (evaluated when `eomAsset < highWaterMark`)

## Post-Spending Evaluation Rationale

All threshold decisions (cash-buffer withdrawal switching, guardrail activation/deactivation, replenishment mode transitions) are made using **end-of-month total assets after spending**. This produces more realistic, conservative behavior because both market fluctuations and the retiree's own living-expense withdrawals directly affect asset levels.

## Next-Month Action Lag

End-of-month decisions (cash-buffer usage, guardrail state, replenishment mode) take effect starting in the **following month's** withdrawal processing. This models the real-world lag between observing an asset decline at month-end and adjusting spending or withdrawal sources in the next month.
