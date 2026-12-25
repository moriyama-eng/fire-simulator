# Parameter Reference

Complete list of all 28 simulation input parameters in `HEADLESS_DEFAULTS` (`src/core/headless-params.ts`), plus the separate `percentiles` option accepted by the CLI and the headless API.

For CLI usage and subcommand options, see [CLI Usage Guide](../guide/cli-usage.md).

## Parameter Table

| Key | Type | Default | Description |
|---|---|---|---|
| `initialRiskAsset` | number | 100000000 | Initial risk assets (base currency unit, ≥ 0) |
| `initialCashBuffer` | number | 10000000 | Initial cash buffer (base currency unit, ≥ 0) |
| `monthlyExpense` | number | 300000 | Initial monthly withdrawal (base currency unit, ≥ 0) |
| `expenseChangeToggle` | boolean | false | Enable single-step scheduled monthly withdrawal change |
| `expenseChangeYear` | number | 16 | 1-indexed start year for the new withdrawal (clamped to `[2, Math.max(2, simYears)]`; applies from month `12 * (N - 1) + 1`, e.g., Year 16 = month 181+; when `simYears = 1`, clamped to `2` so no switch occurs within the 1-year horizon) |
| `postChangeMonthlyExpense` | number | 200000 | Post-change monthly withdrawal in initial purchasing power / real terms (base currency unit, ≥ 0; also scales the cash buffer monthly replenishment cap `currentExpense * replenishPace`, stopping replenishment when set to `0`) |
| `expectedReturn` | number | 10.0 | Expected return (%, ≥ -99.99) |
| `volatility` | number | 18.0 | Volatility (%, ≥ 0) |
| `inflationRate` | number | 2.0 | Expected inflation rate (%, ≥ -99.99) |
| `simYears` | number | 30 | Simulation years (integer, ≥ 1) |
| `simPaths` | number | 10000 | Number of simulation paths (rounded to integer, 5000–50000) |
| `seedNum` | number | 123456 | Random seed (`Math.floor`, clamped to `[1, 99999999]`; `0` falls back to default `123456`) |
| `currency` | string | "JPY" | Currency label ("JPY" or "USD") |
| `cashBufferToggle` | boolean | false | Enable cash buffer (Browser UI defaults to `true`; Headless/CLI defaults to `false`) |
| `guardrailToggle` | boolean | false | Enable spending guardrail |
| `drawdownTrigger` | number | -20.0 | Cash drawdown threshold (%, ≤ 0) |
| `drawdownReplenish` | number | -5.0 | Replenishment stop threshold (%, ≤ 0) |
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
- `cashBufferToggle` and `guardrailToggle` must be `true` for their associated parameters (`drawdownTrigger`, `guardrailTrigger`, etc.) to take effect. Threshold values (`drawdownTrigger`, `drawdownReplenish`, `guardrailTrigger`, `guardrailRelease`) are clamped to `<= 0` via `Math.min(0, v)` (not sign-flipped; e.g., `+20` clamps to `0`). When `guardrailToggle` is `true` and `guardrailRelease < guardrailTrigger`, `guardrailRelease` is snapped up to `guardrailTrigger` via `resolveGuardrailRelease()` (no cross-validation applies between `drawdownTrigger` and `drawdownReplenish`).
- `simDfManual: false` (default) means `simDfNum` is ignored and degrees of freedom are derived automatically from `volatility`.
- `percentiles` is normalized separately from `HEADLESS_DEFAULTS` (`normalizeHeadlessPercentiles`) and accepts up to 5 integer values in the range `1`–`99`.
- **Browser UI vs Headless Differences**: In the Browser UI, `cashBufferToggle` defaults to `true` (checked), `seedToggle` defaults to random seed (`useFixedSeed: false`), `simYears` is clamped to `[5, 60]` (headless allows `>= 1`), and form inputs enforce UI-specific bounds (e.g., `expectedReturnNum` `0`–`50` and `inflationRateNum` `0`–`15` enforce a lower bound of `0`; `monthlyExpenseNum`/`postChangeMonthlyExpenseNum` max `500` in JA / `50` in EN; `simDfNum` max `30`).

## Currency Semantics

| Interface | Monetary Input Units | Display Conversion | `currency` Field Behavior |
|---|---|---|---|
| **Browser UI** | JPY mode: 億円 / 万円; EN mode: M USD / K USD (internally scaled with 1 USD = 100 JPY display convention) | UI language toggle converts display units | Not attached to simulation results; display currency follows UI language (`ja` → JPY, `en` → USD) |
| **CLI / Headless API** | Base currency units as-is (JPY yen or USD dollars) | None (raw values preserved) | Metadata label only (`'JPY'` or `'USD'`); attached to `runSimulationHeadless()` results with no exchange-rate conversion |

## URL Query Parameters (Browser UI)

The Browser UI supports 31 whitelisted URL query parameters parsed by `parseQueryParams()` (`src/core/url.ts`):

| Query Key | Maps To / Meaning | Notes |
|---|---|---|
| `asset` | `initialRiskAsset` | UI units (億円 in JA, M USD in EN) |
| `cash` | `initialCashBuffer` | UI units (万円 in JA, K USD in EN) |
| `expense` | `monthlyExpense` | UI units (万円 in JA, K USD in EN) |
| `expChg` | `expenseChangeToggle` | `'1'` = ON, `'0'` = OFF (omitted when OFF) |
| `expChgYr` | `expenseChangeYear` | 1-indexed start year (`[2, simYears]`) |
| `expChgVal` | `postChangeMonthlyExpense` | UI units (万円 in JA, K USD in EN) |
| `ret`, `vol`, `inf` | `expectedReturn`, `volatility`, `inflationRate` | Annual percentages |
| `years`, `paths`, `pct` | `simYears`, `simPaths`, `percentiles` | `pct` is comma-separated (e.g., `10,30,50,70,90`) |
| `cb`, `gr` | `cashBufferToggle`, `guardrailToggle` | `'1'` = ON, `'0'` = OFF |
| `seed`, `fixSeed`, `auto` | `seedNum`, `useFixedSeed`, auto-run | `fixSeed=1` fixes seed; `auto=1` triggers automatic run |
| `model`, `dfAuto`, `dfNum` | `useTDistribution`, `!simDfManual`, `simDfNum` | `model`: `'log-normal'` or `'log-t'`; `dfAuto=1` = Auto DF |
| `infModel`, `infVol`, `infAr` | `useArInflation`, `infVol`, `infAr` | `infModel=1` = AR-1 variable inflation |
| `ddTrig`, `ddRepl`, `replPace` | `drawdownTrigger`, `drawdownReplenish`, `replenishPace` | Cash buffer thresholds and pace |
| `grTrig`, `grRel`, `grRed` | `guardrailTrigger`, `guardrailRelease`, `guardrailReduction` | Guardrail thresholds and adjustment rate |
| `tar` | `targetAssetRatio` | Target asset ratio at end (%, `0`–`500`) |
| `lang` | Display language | `'ja'` or `'en'` (case-insensitive, single occurrence) |
