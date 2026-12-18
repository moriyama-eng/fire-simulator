# Parameter Reference

Complete list of all 28 simulation input parameters in `HEADLESS_DEFAULTS` (`src/core/headless-params.ts`), plus the separate `percentiles` option accepted by the CLI and the headless API.

For CLI usage and subcommand options, see [CLI Usage Guide](../guide/cli-usage.md).

## Parameter Table

| Key | Type | Default | Description |
|---|---|---|---|
| `initialRiskAsset` | number | 100000000 | Initial risk assets (base currency unit) |
| `initialCashBuffer` | number | 10000000 | Initial cash buffer (base currency unit) |
| `monthlyExpense` | number | 300000 | Initial monthly withdrawal (base currency unit) |
| `expenseChangeToggle` | boolean | false | Enable single-step scheduled monthly withdrawal change |
| `expenseChangeYear` | number | 16 | 1-indexed start year for the new withdrawal (clamped to `[2, Math.max(2, simYears)]`; applies from month `12 * (N - 1) + 1`, e.g., Year 16 = month 181+; when `simYears = 1`, clamped to `2` so no switch occurs within the 1-year horizon) |
| `postChangeMonthlyExpense` | number | 200000 | Post-change monthly withdrawal in initial purchasing power / real terms (base currency unit, ≥ 0; also scales the cash buffer monthly replenishment cap `currentExpense * replenishPace`, stopping replenishment when set to `0`) |
| `expectedReturn` | number | 10.0 | Expected return (%, ≥ -99.99) |
| `volatility` | number | 18.0 | Volatility (%, ≥ 0) |
| `inflationRate` | number | 2.0 | Expected inflation rate (%, ≥ -99.99) |
| `simYears` | number | 30 | Simulation years (integer, ≥ 1) |
| `simPaths` | number | 10000 | Number of simulation paths (5000–50000) |
| `seedNum` | number | 123456 | Random seed |
| `currency` | string | "JPY" | Currency label ("JPY" or "USD") |
| `cashBufferToggle` | boolean | false | Enable cash buffer |
| `guardrailToggle` | boolean | false | Enable spending guardrail |
| `drawdownTrigger` | number | -20.0 | Cash drawdown threshold (%, ≤ 0) |
| `drawdownReplenish` | number | -5.0 | Replenishment release threshold (%, ≤ 0) |
| `replenishPace` | number | 5.0 | Replenishment pace multiplier (≥ 0) |
| `guardrailTrigger` | number | -20.0 | Guardrail trigger threshold (%, ≤ 0) |
| `guardrailReduction` | number | -20.0 | Spending reduction rate (%, -100 to 0) |
| `guardrailRelease` | number | -15.0 | Guardrail release threshold (%, ≤ 0) |
| `useTDistribution` | boolean | false | Use log-t distribution model |
| `simDfManual` | boolean | false | Manual degrees of freedom (false = auto) |
| `simDfNum` | number | 4.0 | Degrees of freedom (≥ 2.5) |
| `useArInflation` | boolean | false | Use AR-1 inflation model |
| `infVol` | number | 2.0 | Inflation volatility (%, ≥ 0) |
| `infAr` | number | 0.5 | AR-1 coefficient (0–1.0) |
| `targetAssetRatio` | number | 100.0 | Target asset maintenance ratio (%, 0–500) |
| `percentiles` | number[] | [10,30,50,70,90] | Percentiles to compute (max 5 entries) |

## Notes

- All monetary values (`initialRiskAsset`, `initialCashBuffer`, `monthlyExpense`, `postChangeMonthlyExpense`) are in base currency units. No unit conversion is applied by the simulator; pass dollar values as-is in USD mode. When using `expenseChangeToggle: true` with `currency: "USD"`, always specify `postChangeMonthlyExpense` explicitly in USD base units (otherwise the JPY-scale default `200000` is used).
- `currency` is a metadata label only. It does not affect any monetary calculation. See [Headless API Reference](./headless-api.md) for details.
- `cashBufferToggle` and `guardrailToggle` must be `true` for their associated parameters (`drawdownTrigger`, etc.) to take effect. The normalizer cross-validates these: if `guardrailTrigger > guardrailRelease` after sign normalization, `guardrailRelease` is adjusted automatically.
- `simDfManual: false` (default) means `simDfNum` is ignored and degrees of freedom are derived automatically from `volatility`.
- `percentiles` is normalized separately from `HEADLESS_DEFAULTS` (`normalizeHeadlessPercentiles`) and accepts up to 5 integer values in the range `1`–`99`.

## Currency Semantics

| Interface | Monetary Input Units | Display Conversion | `currency` Field Behavior |
|---|---|---|---|
| **Browser UI** | JPY mode: 億円 / 万円; EN mode: M USD / K USD (internally scaled with 1 USD = 100 JPY display convention) | UI language toggle converts display units | Derived from UI language (`ja` → JPY, `en` → USD) |
| **CLI / Headless API** | Base currency units as-is (JPY yen or USD dollars) | None (raw values preserved) | Metadata label only (`'JPY'` or `'USD'`); no exchange-rate conversion |
