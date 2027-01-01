[English](./CHANGELOG.md) | [日本語](./CHANGELOG-ja.md)

# Changelog

All notable changes to this project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [v3.2.7] - 2027-01-02

### Fixed
- **Summary Card, 3:4 Share PNG & Analysis Base Card Formatting Consistency**: Replaced inline currency formatting in `src/app/summary.ts` (`finalMedian`, `initialRiskAsset`, `initialCashBuffer`) and `src/app/actions.ts` (`capRiskAsset`) with the shared `formatCurrency()` helper, and removed `{ spacedEn: true }` on `monthlyExpense` in `src/app/summary.ts`, unifying all English monetary displays to unspaced units (`$0`, `$100K`, `$1M`, `$3K`, `$5.3M` — eliminating `$0 M` / `$0 K` / `$3 K`) and Japanese risk/median assets to fixed 1-decimal `億円` (`1.0億円`). Updated the Analysis tab base scenario card in `src/analysis-ui.ts` to use `summary.grSettings` (`Guardrail` in EN) and display AR-1 variable inflation with volatility when enabled (`summary.inflation.ar1` / `summary.inflation.fixed`).
- **EN 3:4 Share PNG Upper KPI Card Alignment & Bottom Clearance**: Standardized the upper 3 KPI card title rows (`h-[60px] shrink-0`, uniform `gap-2`) and rebalanced the `446px` inner vertical budget (`h-[188px]` upper cards + `h-[128px]` lower cards) in `index.html` `#captureContainer` (preserving the `<head>` inline `<script>` CSP SHA-256 hash and LF endings), achieving `0px` baseline variance across all 3 upper KPI values in EN and JA, `20.31px` subtitle bottom clearance, and `resScrollHeight === resClientHeight === 478`.
- **Docs Viewer Mobile 375px Table Readability, Formula Scroll Affordances & Focus Visibility**: Removed the legacy `#docs-content table { display: block; overflow-x: auto; }` mobile override in `docs.html`, wrapped Markdown tables (`.docs-table-shell` with column-count tiers `sm`/`md`/`lg`/`xl`) and KaTeX display formulas (HTML5-valid `<span class="docs-math-shell">`) in non-scrolling outer shells with dynamic edge fades, unobtrusive scroll hints, and conditional keyboard/ARIA attributes (`tabindex="0"`, `role="region"`, `aria-label`) via `updateScrollableIndicators()` in `src/docs-app.ts` (`rAF` + `document.fonts.ready` + single `resize` listener), added inset `:focus-visible` outlines (`outline-offset: -2px`) and viewport overflow containment (`overflow: hidden`) so all public docs pages maintain `scrollWidth === 375` on mobile 375px.

### Changed
- **Comparison Tab Running-Time Disabled UX Unification**: Unified disabled visual states (`opacity-50 cursor-not-allowed`) while running across the 3 inline scenario checkbox toggle labels (`expenseChangeEnabled`, `cashBufferEnabled`, `guardrailEnabled`), `#commonPathsInput`, `#addScenarioBtn`, `.drag-handle`, and `.action-menu-trigger` in `src/comparison-ui.ts` and `css/style.css` (resolving `.drag-handle:active` cascade precedence and suppressing disabled hover color/background changes), and rebuilt `css/tailwind.css`.
- **README First-View Cleanup & Overview Screenshot Refresh**: Removed the broken DeepWiki badge from `README.md` and `README-ja.md`, and refreshed `docs/assets/readme/fire-simulator-overview.png` (`1400×1397`, English UI, browser default Cash Buffer ON / `$100K` with fixed seed `123456`) to showcase the Psychological Load KPIs, scheduled withdrawal toggle, and unified currency formatting.
- **Internal Documentation Synchronization**: Synchronized `docs/internal/testing-guide.md` (54 files / 567 test cases), `docs/internal/release-checklist.template.md` (unspaced USD summary examples), and `docs/internal/style-guide.md` (CSS query strings).

### Added
- **UI/UX Consistency & Docs Scroll Regression Tests (567 Tests)**: Expanded `tests/unit/summary.test.ts` (+2), `tests/unit/save-image.test.ts` (+1), `tests/integration/analysis-ui.test.ts` (+2), `tests/integration/comparison-ui.test.ts` (+1), and `tests/unit/docs-render.test.ts` (+3), bringing total coverage to 54 files / 567 test cases (99.36% statements / 96.55% branches / 100% functions / 99.87% lines).

> **Mathematical calculation algorithms and reproducibility are 100% preserved; for normalized inputs, core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.2.6 against historical golden fixtures.**

## [v3.2.6] - 2026-12-25

### Fixed
- **Simulation Error Alert Duplicate Prefix Prevention**: Extracted `formatSimulationAlertMessage()` in `src/app/actions.ts` and updated `runMain()` so `error.simFailed` and already-prefixed error strings no longer duplicate the generic failure prefix in JA/EN alerts, while preserving detailed error reasons for distinct exceptions and non-`Error` values.
- **Public & Explanation Documentation Accuracy**: Updated `README.md` / `README-ja.md` (recommending the Documentation Viewer for equation-heavy explanation docs), `docs/guide/getting-started.md` (Comparison tab shared seed behavior), `docs/reference/parameter-reference.md` (UI lower-bound differences for `expectedReturnNum` and `inflationRateNum`), `docs/reference/headless-api.md` (`analysis-runner` alignment and Comparison tab `setCommonSeed` seed `0` clamping), `docs/explanation/analysis-methodology.md` (`guardrailRelease` coupled adjustment, `modifiedEp` cloning, `>= 95%` `analysis.successRateHigh` message replacement, and `if (denom === 0)` interpolation parity), and `docs/explanation/mathematical-model.md` (cash-buffer replenishment preconditions rendered cleanly with KaTeX across all 41 equations with 0 errors).
- **CLI Help Output Alignment**: Updated `printHelp()` in `src/cli.ts` to document `list-factors [--compact]`, `-h, --help`, `-v, --version`, and `--compact` support across both `run` and `list-factors`.

### Changed
- **UI Copy, Tooltips & Initial HTML Fallback Synchronization**: Refined JA/EN tooltips, punctuation, and terminology consistency in `src/i18n.ts` (`FIRE成功率`, `資産設定` / `Asset Settings`, `Expected inflation rate`, `Longest Underwater Period Probability`, `シミュレーション結果のURLリンクをコピー`, Cash Buffer / Guardrail / Analysis / Comparison tooltips), aligned `src/core/state.ts` dirty-tooltip fallback strings with `button.tooltipDirty`, localized `<meta name="description">` and synced all 12 corresponding `data-i18n` / `data-i18n-html` initial Japanese fallbacks in `index.html` (preserving the `<head>` inline `<script>` CSP SHA-256 hash and LF endings), and synced `tests/fixtures/dom-snippet.html`.
- **Dead CSS/Class Cleanup, Comments, JSDoc & Internal Documentation Synchronization**: Removed 43 unreferenced `tooltip-{right,center,left}-align` classes (`index.html` × 38, `src/app/summary.ts` × 5) and unused `.spinner` / `@keyframes spin` rules (`css/style.css`), updated comments and JSDoc across 18 `src/` files (zero changes to the 8 core calculation modules) and 6 unit test files, and synchronized `docs/internal/{testing-guide,style-guide,release-checklist.template}.md` (including live 54 files / 558 cases parity and runnable Section 5.3 DOM test pattern).

### Added
- **Error Formatting & CLI Help Regression Tests (558 Tests)**: Added `tests/unit/actions-error.test.ts` (4 unit test cases covering JA/EN `error.simFailed`, distinct `Error`/`error.*`, prefix deduplication, and non-`Error` inputs) and expanded `tests/integration/cli.test.ts` `--help` assertions (`-h`, `-v`, `--compact`), bringing total coverage to 54 files / 558 cases (99.36% statements / 96.55% branches / 100% functions / 99.87% lines).

> **Mathematical calculation algorithms and reproducibility are 100% preserved; for normalized inputs, core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.2.5 against historical golden fixtures.**

## [v3.2.5] - 2026-12-24

### Fixed
- **Public & Reference Documentation Accuracy, Completeness & KaTeX Compatibility**: Audited and corrected discrepancies across `README.md`, `README-ja.md`, `docs/guide/{overview,getting-started,cli-usage}.md`, `docs/reference/{parameter-reference,metrics-glossary,headless-api}.md`, `docs/explanation/{analysis-methodology,decision-timing,mathematical-model,reproducibility}.md`, and `CHANGELOG*.md` (including `calcAutoDf()` boundaries, AR-1 inflation defaults and formulas, `useArInflation` / `targetAssetRatio` / `guardrailRelease` clamping semantics, `EPSILON` bankruptcy behavior, `docs/guide/overview.md` heading hierarchy, and removal of `marked`-corrupted `\!` / `\%` / unescaped `_` sequences in `docs/explanation/mathematical-model.md` so all 39 KaTeX equations render cleanly with 0 errors and 0 literal `!` artifacts).
- **3:4 Share PNG Layout & Docs Mobile 375px Horizontal Overflow**: Refined `#captureContainer` in `index.html` and `saveImage()` in `src/app/actions.ts` by expanding Psychological Load subheading clearance (`mb-3.5`), aligning all 3 upper KPI card titles (`pt-3.5`), resizing temporary chart export dimensions to `1400px × 540px` (matching the 2.58 frame aspect ratio to remove horizontal letterboxing, fully restored in `try/finally`), and removing `tabular-nums` inside `#captureContainer` to eliminate `html2canvas` date/numeric spacing glitches. Fixed mobile 375px horizontal overflow in `docs.html` (`scrollWidth` 760px → 375px) via `#docs-main { min-width: 0 }`, scrollable `.katex-display`, and `@media (max-width: 768px)` topbar truncation and scrollable tables.
- **UI Tooltip, Wording & Initial HTML Fallback Synchronization**: Refined JA/EN tooltip explanations, summary wording, and English terminology consistency (`paths` / `10th percentile`) in `src/i18n.ts`, unified `comparison.median_max_uw` to `comparison.medianMaxUw` in `src/comparison-ui.ts` (with regression coverage in `tests/unit/i18n.test.ts`), synced all 168 `data-i18n` / `data-i18n-html` initial Japanese fallbacks in `index.html`, and updated `#autoDfDisplay` initial display (`4.2`).

### Changed
- **HTML Accessibility, CSS & Config Hygiene**: Added 22 explicit `<label for="...">` associations and removed duplicate `mb-3` in `index.html` (preserving the `<head>` inline `<script>` CSP hash and LF endings), removed unused `class="dark"` and redundant `role="navigation"` in `docs.html`, removed 5 dead CSS blocks and unreachable `.tooltip-*-align .tooltip-text` rules in `css/style.css`, unified Analysis legend swatches (`#ef4444` / `#818cf8`) with tornado bars, consolidated duplicate `.comparison-table` width rules, removed `'./docs.html'` from `tailwind.config.cjs` (rebuilt `css/tailwind.css`), and removed redundant `"src/*"` in `tsconfig.app.json`.
- **Code Comments, JSDoc & Internal Documentation Synchronization**: Audited and corrected outdated comments and JSDoc across `src/` (including `src/core/` with 0 executable code changes), `scripts/`, `tests/`, and `vitest.config.ts`. Synchronized `docs/internal/{testing-guide,style-guide,release-checklist.template}.md` with current test layout (53 files / 554 cases), currency formatting conventions, and version-agnostic checklist placeholders.

> **Mathematical calculation algorithms and reproducibility are 100% preserved; for normalized inputs, core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.2.4 against historical golden fixtures.**

## [v3.2.4] - 2026-12-19

### Fixed
- **Analysis Tab Target Table Lower-Flat Tie-Break & Sign-Inversion Fix**: Updated `updateTargetTableContent()` in `src/analysis-ui.ts` to sort scenario points by `factorValue` ascending (tie-breaking by `metricValue` ascending), scan all adjacent intervals `[a, b]` bracketing `targetValue`, select the endpoint closer to `baseVal` on zero-slope (`denom === 0`) segments, and pick the candidate minimizing `Math.abs(candidate - baseVal)` with a strict inequality (`dist < bestDist`) for deterministic tie-breaking. Eliminates sign inversion and mis-interpolation on lower-flat plateaus (e.g., `final_p10_jpy = 0`, `worst10_max_dd = -1.0`) and boundary-clamped one-sided flats (e.g., `drawdown_trigger_pct`).
- **Auto-DF `volatility = 0` Display, Stepper Non-`NaN` Fallback & Integer-Only Rounding**: Updated `updateDfPanel()` in `src/app/ui-helpers.ts` to use `Math.max(0, safeNumber(volatilityInput.value, DEFAULTS.volatility))` so `volatility = 0` accurately renders `calcAutoDf(0) = 30.0` instead of falling back to `18.0`. Extracted `parseOrRestoreStepperValue()` in `setupHybridInputs()` to handle empty, whitespace (`Number("") === 0` pitfall), and invalid text identically across stepper buttons and `blur` without writing `"NaN"`. Added `data-integer-only="true"` to `#simYearsNum` and `#simPathsNum` in `index.html` while keeping the boot-time `<head>` inline `<script>` and CSP hash unchanged.
- **Docs Viewer Self-Hosted Inter Fonts, Title Color, Sticky Scroll Margin & 80ms Timer Generation Guard**: Added `@font-face` declarations (`400 / 600 / 700 / 800`, `url('css/fonts/Inter-*.woff2')`), `.app-title` (`#a5b4fc`), and `#docs-content h1..h4 { scroll-margin-top: 72px; }` to `docs.html` so Vite 8 resolves `@font-face` and `<link rel="preload">` to identical hashed `./assets/Inter-*.woff2` URLs. Added `if (reqId !== loadRequestId) return;` inside the 80ms hash-scroll timer in `src/docs-app.ts` to prevent stale hash scrolling after rapid navigation.
- **Comparison Tab Running-Time `#commonSeedToggle` Lock & Runner `simYears` Clamp Symmetry**: Disabled `#commonSeedToggle` and styled its outer `<label>` with `opacity-50 cursor-not-allowed` while `isRunning` is true in `src/comparison-ui.ts`. Normalized `simYears` via `Math.max(1, Math.round(safeNumber(..., DEFAULTS.simYears)))` before passing it to `clampExpenseChangeYear()` in both `convertComparisonParamsToLegacy()` (`src/comparison-runner.ts`) and `convertToLegacyParams()` (`src/analysis-runner.ts`).

### Changed
- **Unused Symbol Cleanup & Documentation Synchronization**: Removed 4 unused imports (`getParamsFromInputs`, `formatPercent`, `formatYears`, `formatNumber`) and 2 unused `OutputRowDef` / `OUTPUT_ROWS` properties (`unitKey`, `isPercentage`) in `src/comparison-ui.ts`. Synced `docs/explanation/analysis-methodology.md`, `docs/reference/parameter-reference.md`, `docs/internal/testing-guide.md` (Section 1.1 & live counts), and `docs/internal/release-checklist.template.md` (neutral README preview wording).

### Added
- **Expanded Regression Test Suite (554 Tests)**: Added 11 unit and integration regression tests across new `tests/unit/ui-helpers-stepper.test.ts` and 5 existing suites (`tests/integration/analysis-ui.test.ts`, `tests/integration/comparison-ui.test.ts`, `tests/unit/docs-render.test.ts`, `tests/unit/comparison-runner.test.ts`, `tests/unit/analysis-runner.test.ts`), bringing total coverage to 53 files / 554 cases (99.36% statements / 96.55% branches / 100% functions / 99.87% lines).

> **Mathematical calculation algorithms and reproducibility are 100% preserved; for normalized inputs, core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.2.3 against historical golden fixtures.**

## [v3.2.3] - 2026-12-18

### Fixed
- **Reference-Counted Language Switcher Lock Across Concurrent Tabs**: Added `acquireLangSwitchLock()` (returning an idempotent one-shot release closure) and `_resetLangSwitchLockForTest()` in `src/app/ui-helpers.ts` while preserving zero `state.ts` dependency and Node safety. Migrated `runMain()` (`src/app/actions.ts`), `executeAnalysis()` (`src/analysis-ui.ts`), and `runAllScenarios()` (`src/comparison-runner.ts`) to reference-counted locking so `.lang-btn` remains disabled until all concurrent simulations complete.
- **Analysis Tab OAT Factor Clamping Unification & Target Table Boundary Equality**: Added a separate `FACTOR_BOUNDS` map and `clampFactorValue()` helper in `src/core/factors.ts` (preserving `FACTORS` and CLI `list-factors` JSON schema invariance) covering all 10 factors (including `[-100, 0]` for `drawdown_trigger_pct`, `guardrail_trigger_pct`, and `guardrail_reduction_pct`, `>= 0` for non-negative factors, and `>= -99.99` for `expected_return_pct` / `inflation_rate_pct`). Unified clamping across `getGeneratedValues()` (`src/analysis-state.ts`), `runAnalysis()` (`src/analysis-runner.ts`), and `updateTargetTableContent()` / `renderCompareCards()` (`src/analysis-ui.ts`), updated out-of-range detection from `<=` / `>=` to `<` / `>` so exact boundary matches are treated as in-range, and added base-proximity tie-breaking for duplicate boundary levels and flat segments (`denom === 0`).
- **Volatility Non-Negative Clamp & Cross-Path Defensive Guard Parity**: Applied `clampNonNegative` to `volatility` symmetrically in `getParamsFromInputs()` (`src/core/params.ts`), `normalizeHeadlessParams()` (`src/core/headless-params.ts`), `convertComparisonParamsToLegacy()` (`src/comparison-runner.ts`), and `convertToLegacyParams()` (`src/analysis-runner.ts`). Unified `convertComparisonParamsToLegacy()` and `convertToLegacyParams()` onto canonical `src/core/params.ts` helpers (`clampNonNegative`, `clampNonPositive`, `clampRange`, `clampMinDf`, `resolveGuardrailRelease`).
- **Docs Hash Auto-Scroll & Comparison Tab Auto-DF Sync**: Added `scrollToHashTarget()` in `src/docs-app.ts` using `document.getElementById(decodeURIComponent(hash.slice(1)))` with malformed-encoding and non-DOM guards to fix `SyntaxError` on digit-prefixed heading IDs (e.g., `#1-asset-update-log-normal-model`). Updated `processInputValue()` in `src/comparison-ui.ts` to immediately sync the `t_df_manual` `(Auto)` display cell via `calcAutoDf(volatility)` when `volatility` changes under `log-t` + `auto` mode without full table re-render.

### Changed
- **Unused i18n Key Cleanup & Internal Documentation Synchronization**: Removed 5 unreferenced i18n keys (`analysis.scenarioCount`, `analysis.estTime`, `chart.tooltip.dead`, `chart.tooltip.ddWorse`, `chart.tooltip.uwLonger`) from both JA and EN dictionaries in `src/i18n.ts`. Synced `docs/internal/testing-guide.md` (`48 verification points` and live test counts/map) and `docs/internal/release-checklist.template.md` (`amber border pulse animation (.clamp-feedback)`).

### Added
- **Expanded Regression & Property-Based Test Suite (543 Tests)**: Added 20 unit and integration tests across new `tests/unit/ui-helpers-lang-lock.test.ts` and 10 existing suites (`params.test.ts`, `headless.test.ts`, `pbt-core.test.ts`, `analysis-state.test.ts`, `analysis-runner.test.ts`, `analysis-ui.test.ts`, `comparison-runner.test.ts`, `comparison-ui.test.ts`, `docs-render.test.ts`, `i18n.test.ts`), bringing total coverage to 52 files / 543 cases (99.36% statements / 96.36% branches / 100% functions / 99.87% lines; 100% on `src/core/factors.ts`).

> **Mathematical calculation algorithms and reproducibility are 100% preserved; for normalized inputs, core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.2.2 against historical golden fixtures.**

## [v3.2.2] - 2026-12-15

### Fixed
- **Running-Time Language Switch Split-Brain Guard & Button Locking**: Added synchronous cross-tab running-state detection (`isAnySimulationRunning()` in `src/app/init.ts`, importing `src/comparison-state.ts` and `src/analysis-state.ts` statically to eliminate dynamic-import race windows) and blocked `setLanguage()` inside `setupLangSwitcher()` (with defense-in-depth in the `languageChanged` listener) whenever main, Analysis, or Comparison simulations are running. Added `setLangButtonsDisabled()` in `src/app/ui-helpers.ts` (with Node-safe `typeof document === 'undefined'` guard) and disabled `.lang-btn` across `runMain()` (`src/app/actions.ts`), `executeAnalysis()` (`src/analysis-ui.ts`, moving `#runAnalysisBtn` early-return before state mutation and guarding `AS.setRunning(false)` so `errorMessage` is preserved), and `runAllScenarios()` (`src/comparison-runner.ts`), styled via `.lang-btn:disabled` and `.lang-btn:hover:not(:disabled)` in `css/style.css`.
- **Hybrid Input Decimal Precision Retention, URL Reproducibility & Stepper Bound Symmetry**: Fixed `getPrecision()` in `src/app/ui-helpers.ts` to take `Math.max(stepDecimals, valueDecimals)` capped at `10`, normalizing IEEE-754 trailing noise and scientific notation via `countDecimals()` while preserving explicit `.0` step literals (`step="1.0"` / `step="5.0"`). Prevents truncation of second-decimal EN values (e.g., `2.55`, `1.75`, `1.25`) on `blur`, URL restoration (`applyParsedParams()`), and stepper operations, eliminates zero-padding on out-of-range clamps (e.g., `-0.123` -> `0.0`), and unifies stepper `updateValue()` `min`/`max` parsing with `parseAttrBound()` + `Number.isFinite()`.
- **Action Button Feedback Timer State & Language Protection**: Replaced unconditional 2-second button resets in `saveImage()` and `copySimUrl()` (`src/app/actions.ts`) with `WeakMap`-backed state tracking (`captureActionButtonState()`, `restoreActionButton()`, `scheduleActionButtonRestore()`). Preserves `originalHtml` across overlapping re-clicks, re-applies `[data-i18n]` labels in the active language, and restores `disabled` and `title` (`tooltipDirty` / `tooltipDisabled`) accurately against live `getLastSimResult()`, `getIsRunning()`, and `getIsResultDirty()` state across both success timers and error/fallback paths.

### Changed
- **Dependency Update (`@xmldom/xmldom` `0.9.8` -> `0.9.12`)**: Updated pinned `@xmldom/xmldom` in `package.json` and `package-lock.json` from deprecated `0.9.8` to latest stable `0.9.12` (zero `deprecated` flag, zero `npm audit` vulnerabilities, full SVG sanitizer compatibility).

### Added
- **Expanded Regression Test Suite (523 Tests)**: Added 8 unit and integration regression tests across `tests/integration/init-dirty.test.ts`, `tests/unit/ui-helpers-currency.test.ts`, `tests/integration/query-params.test.ts`, `tests/unit/save-image.test.ts`, and `tests/unit/svg-sanitizer.test.ts` (51 files / 523 cases, 99.35% statements / 99.87% lines), and synced `docs/internal/testing-guide.md`.

> **Mathematical calculation algorithms and reproducibility are 100% preserved; for normalized inputs, core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.2.1 against historical golden fixtures.**

## [v3.2.1] - 2026-12-15

### Fixed
- **Language Switch Idempotency & Currency Input Formatting**: Added a 3-layer guard against repeated clicks on the active language button (`setupLangSwitcher()` in `src/app/init.ts`, `prevLang` check in `setLanguage()` in `src/i18n.ts`, and per-input `dataset.currencyLang` idempotency plus language validation in `convertCurrencyInputs()` in `src/app/ui-helpers.ts`), eliminating 10x / 0.1x currency input corruption. Fixed `<input type="number">` value erasure in `convertCurrencyInputs()` by omitting commas on `monthlyExpenseNum` / `postChangeMonthlyExpenseNum` and restricting comma formatting to integer digits only on `initialCashBufferNum`.
- **Cross-Surface Withdrawal Formatting, Input Clamping & Defensive Guards**: Extracted shared non-finite-guarded withdrawal formatters (`formatMonthlyManNumber`, `formatMonthlyUsdK`, `formatMonthlyWithdrawal`) in `src/i18n.ts` to preserve 1-decimal JA display across the summary card, Analysis base card (`src/analysis-ui.ts`), 3:4 share PNG (`saveImage()` ON/OFF), and X share text (`buildXShareText()` ON/OFF), while unifying zero and tiny rounded values (`$20`) to `$0` (eliminating `$0K` / `$0 K` across UI and EN tooltip). Unified empty-input default restoration with `cashBufferToggle` `input`-event sync and null-safe `min`/`max` attribute parsing in `setupHybridInputs()`, aligned pre-execution DOM clamping in `runMain()` (adding `monthlyExpenseNum`, scoping `postChangeMonthlyExpenseNum` to toggle-ON only, and silencing clamp rings on in-range decimal rounding), resolved `flashClampRing()` timer races with a `WeakMap`, unified locale-safe EN currency fallbacks in `src/core/params.ts` and `src/params-accessor.ts`, added non-negative/integer defensive guards in `src/core/simulation.ts` and `src/analysis-runner.ts`, added `getIsResultDirty()` guard to `saveImage()`, added `aria-controls` / `aria-expanded` synchronization on `#expenseChangeToggle`, and refined the Comparison tab EN `expense_change_year` row (`Change from (Year)` without trailing unit).

### Added
- **Expanded Regression & Property-Based Test Suite (515 Tests) & Documentation Parity**: Added 22 unit and integration tests across 2 new files (`tests/unit/ui-helpers-expense-change.test.ts`, `tests/unit/save-image.test.ts`) and 13 existing suites (51 files / 515 cases, 99.35% statements / 99.87% lines), covering PBT 3/4 scheduled withdrawal invariants, high-precision currency round-trips, repeated language-button clicks, `WeakMap` clamp-ring concurrency, `saveImage()` ON/OFF restoration, Analysis/Comparison scheduled withdrawal paths, direct `runSinglePath` defensive guards, and CLI T9 scheduled withdrawal round-trip reproducibility. Synced `docs/reference/metrics-glossary.md`, `docs/explanation/decision-timing.md`, `docs/reference/parameter-reference.md`, `docs/explanation/analysis-methodology.md`, `docs/guide/getting-started.md`, `docs/internal/testing-guide.md`, and `docs/internal/release-checklist.template.md` (`getPackageVersion()`).

> **Mathematical calculation algorithms and reproducibility are 100% preserved; for normalized inputs, core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.2.0 against historical golden fixtures.**

## [v3.2.0] - 2026-12-13

### Added
- **Single-Step Scheduled Monthly Withdrawal Change (Core, Headless API & CLI)**: Added 3 backward-compatible parameters (`expenseChangeToggle`, `expenseChangeYear`, `postChangeMonthlyExpense`) across `src/types/params.d.ts`, `src/core/params.ts`, `src/core/headless-params.ts` (25 -> 28 parameters), and `src/core/simulation.ts`. Uses a 1-indexed start year (`2..simYears`, default `16` = month `181` onward, switching at `t > Math.max(1, expenseChangeYear - 1) * 12`) and initial purchasing power (real terms) adjusted once by the existing fixed or AR-1 inflation multiplier. Preserves RNG consumption order (Common Random Numbers) and guarantees bit-for-bit identical results to `v3.1.1` when disabled (`expenseChangeToggle: false`).
- **Progressive-Disclosure UI, Cross-Tab Support & Unified Error Feedback**: Added an inline toggle (`Scheduled change`) directly beneath `Initial monthly withdrawal` in `index.html`, expanding 2 integer/currency stepper inputs (`Change from Year`, `New monthly withdrawal`) and a live two-period schedule summary (`Yr 1–15` / `Yr 16–30`, single-year boundary labels, percentage delta badge, and fixed/AR-1 inflation note) only when enabled (`src/app/ui-helpers.ts`, `src/app/init.ts`). Maintained strict consistency with existing inputs via automatic clamping and 0.5-second rose clamp rings (including non-destructive `simYearsNum` typing, `data-integer-only="true"` rounding, and pre-execution DOM clamping in `runMain()`). Extended `src/params-accessor.ts`, Analysis tab (`src/analysis-*.ts`, with OFF-state default normalization for cache stability and `Initial monthly withdrawal` EN factor label), and Comparison tab (`src/comparison-*.ts`, with per-column dynamic `max`, `simYears` sync, and `.clamp-feedback`).
- **URL Sharing, 3:4 Share PNG, X Share & Test/Documentation Parity (493 Tests)**: Extended `src/core/url.ts` (`expChg`, `expChgYr`, `expChgVal` omitted when OFF; self-contained `max` alignment on restore), `src/app/summary.ts` (0.5K decimal preservation in EN), `src/app/actions.ts` (`#captureContainer` compact scheduled layout with EN `Withdrawal:` label & `text-[22px]` and clean OFF restoration; dedicated `share.x.template.scheduled` keeping all JA/EN worst cases including decimal inputs within `<= 260` X weighted characters), and `src/i18n.ts`. Added 22 unit and integration tests including `tests/unit/simulation-expense-change.test.ts` and `tests/unit/cli-docs-parity.test.ts` (49 files / 493 cases) and synced `docs/explanation/decision-timing.md`, `docs/reference/parameter-reference.md`, `docs/reference/headless-api.md`, `docs/guide/cli-usage.md`, `docs/internal/testing-guide.md`, `docs/internal/release-checklist.template.md`, `README.md`, and `README-ja.md`.

> **Mathematical calculation algorithms and reproducibility are 100% preserved; when scheduled withdrawal change is OFF, core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.1.1 against historical golden fixtures.**

## [v3.1.1] - 2026-12-08

### Fixed
- **Psychological Load KPI Probability Labels & Chart-Linked Tooltips**: Fixed the English `P10` mislabeling on `worst10ConsecutiveSell` (90th percentile / 10% exceedance probability) and unified all psychological load KPI labels across summary cards, 3:4 share PNGs (`index.html`, `text-[22px] whitespace-nowrap` for 1-line fit), and X share text (`src/i18n.ts`) to match the probability distribution charts (`10% Prob` / `50% Prob` in EN; `発生確率10%` / `発生確率50%` on UI and `確率10%` / `確率50%` in PNG/X in JA). Replaced percentile jargon in psychological load tooltips with plain probability descriptions referencing the exact corresponding chart titles and the bankruptcy continuation rule (also synced to `chart.uw.tooltip` and its static fallback in `index.html`).
- **Summary Card Layout, Accessibility & Tooltip Positioning**: Unified psychological load KPI cards (`src/app/summary.ts`) to a `flex-col` layout with top-right aligned `ℹ️` triggers across desktop and mobile, removed stray downward arrow symbols, stacked the mobile block header cleanly (`flex-col sm:flex-row`) with clear click/tap navigation copy, eliminated nested interactive elements by separating a sibling `<button type="button">` (`z-10`, `focus-visible:ring-2`, localized `aria-label`) from `.tooltip-container` (`z-index: 110`), added consistent `ℹ️` tooltips to `FIRE Success Rate` and empty-state `Target Asset Maintenance Rate`, improved dirty-state dimming (`opacity-60`), scoped dynamic `[data-i18n]` updates to `#summaryCardContainer`, unified `formatMonthsAsYears()` to `years` in English, and added vertical flip/viewport clamping to `positionTooltip()` (`src/app/ui-helpers.ts`).
- **X Share Text Readability & Documentation Parity**: Unified JA and EN `share.x.template` with formal headers and ` | ` delimiters (eliminating `/` collision with `$3K/mo`) under a uniform `<= 260` X weighted character limit (`tests/unit/share-x.test.ts`), added 5 new unit tests across `tests/unit/summary.test.ts` and `tests/unit/ui-helpers-tooltip.test.ts` (47 files / 471 cases), and synced `docs/reference/metrics-glossary.md`, `docs/reference/headless-api.md`, `docs/guide/cli-usage.md`, `docs/guide/getting-started.md`, and `docs/internal/testing-guide.md`.

> **Mathematical calculation algorithms and reproducibility are 100% preserved; core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.1.0 against historical golden fixtures.**

## [v3.1.0] - 2026-12-06

### Added
- **Psychological Load KPI Metric (`worst10ConsecutiveSell`)**: Added `worst10ConsecutiveSell` (90th-percentile worst consecutive loss-sell period in months) to `AggregatedMetrics` (`src/types/simulation.d.ts`), computed non-destructively via `quickselectSafe` in `aggregateResultsProduction()` (`src/core/aggregation.ts`) with `0` fallback for empty/undefined input, exposed in the CLI default scalar summary JSON (`src/cli.ts`), and documented in `docs/reference/metrics-glossary.md`.
- **Summary Card Psychological Load KPIs & Mobile-First UX**: Enhanced `src/app/summary.ts` with a dedicated 3-metric Psychological Load section (Max Drawdown P10, Max Underwater Median, Loss-Sell Streak P10) using WCAG AA threshold color coding (`text-emerald-400` / `text-amber-400` / `text-rose-400`), strict mobile-first DOM ordering (Basic KPIs -> Psychological Load KPIs -> Parameters), smooth-scroll navigation to corresponding CCDF chart cards (`#ddHistCanvas`, `#uwHistCanvas`, `#sellChartCanvas`) with keyboard support, isolated `32x32px` accessible `ℹ️` tooltip triggers (`stopPropagation`), zero-CLS empty-state placeholders, and subtle `opacity-75` dimming in dirty state.
- **3:4 Single-Image Share PNG & Save-to-Share Toast**: Redesigned `#captureContainer` (`index.html`, `css/style.css`, `src/app/actions.ts`) to a 3:4 (`1080x1440`, `scale: 2` -> `2160x2880`) mobile-X-readable layout with a 2-tier 3-column results grid incorporating all 3 psychological load KPIs (with dynamic threshold color reset across repeated saves), canvas font size floors (`>= 24px` labels, `>= 40px` psychological KPIs, `>= 48px` basic KPIs), and an accessible auto-dismissing toast (`role="status" aria-live="polite"`) guiding users to attach the saved PNG on X.
- **Standalone X Share Text & Weighted Character Count Tests (466 Tests)**: Redesigned `share.x.template` (EN/JA) in `src/i18n.ts` and extracted `buildXShareText()` in `src/app/actions.ts` for blank-line-chunked standalone tweets containing assumptions, success rate, psychological load KPIs, and share URL within 240 X weighted characters (`>= 40`-weight margin under the 280 limit). Added 10 new unit tests across `tests/unit/aggregation.test.ts`, `tests/unit/summary.test.ts`, and `tests/unit/share-x.test.ts` (46 files / 466 cases) plus CLI summary key coverage and `docs/internal/testing-guide.md` parity.

### Fixed
- **Cash Buffer OFF Share Output Consistency**: Fixed `saveImage()` (`#capCash`) and `shareToX()` (`buildXShareText()`) in `src/app/actions.ts` so disabling `cashBufferToggle` outputs `OFF` in the share PNG and `(No Cash)` (and its localized Japanese equivalent) in X share text instead of leaking the hidden `initialCashBuffer` value.

> **Mathematical calculation algorithms and reproducibility are 100% preserved; core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.0.4 against historical golden fixtures.**

## [v3.0.4] - 2026-11-28

### Fixed
- **Core Parameter Clamping, Worker Robustness & Runtime Type Safety**: Aligned `getParamsFromInputs` (`src/core/params.ts`) clamping bounds with `normalizeHeadlessParams` (`initialRiskAsset`/`initialCashBuffer`/`monthlyExpense >= 0`, `expectedReturn`/`inflationRate >= -99.99`, `simYears >= 1`, `guardrailReduction` in `[-100, 0]`, `guardrailRelease` cross-validation, `infVol >= 0`, `infAr` in `[0, 1.0]`, `seedNum` in `[1, 99999999]`, `targetAssetRatio` in `[0, 500]`), bounded random seed generation in `src/app/actions.ts` to `[1, 99999999]`, and updated the guardrail release DOM write-back check to compare raw input via `safeNumber`. Unified `simDf`/`usedDf` lower-bound clamping to `2.5` across `src/core/simulation.ts`, `src/simulation-engine.ts`, and `src/headless.ts`, replaced unsafe `as Float32Array` casts in `src/core/aggregation.ts` with runtime-safe `Float32Array` conversion, hardened `runSimulation` (`src/simulation-engine.ts`) with `simPaths <= 0` validation, `worker.onmessageerror` handling, preserved `error.cause`, 100% completion progress reporting, and optional `AbortSignal` support, and filtered boolean/null/empty inputs in `normalizeHeadlessPercentiles`.
- **UI Safety, Accessibility, i18n & Docs-Links Polish**: Wrapped `saveImage()` style and chart mutations in outer `try / finally` (`src/app/actions.ts`), fixed double `?` query separators for `.md` links in `src/docs-links.ts`, removed duplicate `max="50000"` on `#simPathsNum` and added ARIA `role="tablist"` / `role="tab"` / `role="tabpanel"` attributes in `index.html`, eliminated duplicate `renderAnalysisTab()` invocation on `languageChanged`, removed 14 unreferenced i18n keys (both `ja`/`en`), completed the English `cb.ddReplenish.tooltip` replenishment start condition, fixed USD boundary rounding rollovers (`$1K`/`$1M`/`$1B`) in `formatCurrency()`, and removed dead code and inaccurate comments.
- **Security Scripts, Build/CI Pipelines & Documentation Parity**: Added intermediate-directory symlink walking and `internal;` post-realpath/ENOENT checks to `scripts/lib/confinement.mjs`, failed loudly on missing Worker URL constructors with Vite 8 backtick literal support in `scripts/assert-client-bundle.mjs` and `scripts/smoke-subpath-server.mjs`, fixed `fetchWithRetry` timer cleanup in `scripts/verify-cdn-sri.mjs`, narrowed rename retries to transient FS error codes in `scripts/copy-docs.mjs`, switched CI workflows (`test.yml`, `deploy.yml`) to `npm run test:coverage` with `pretest:coverage` and `timeout-minutes: 15`, deduplicated redundant CI/build steps, removed dead `vitest.config.ts` `outputFile.json` and `retry: 2` (set to `0`), removed unused `@types/sortablejs` and `tests/helpers/i18n-mock.ts`, modernized `tests/fixtures/generate-*.js` for Node 22+ execution, and synced KaTeX External Resources and technical details across `README.md`, `README-ja.md`, `docs/guide/overview.md`, `reproducibility.md`, `metrics-glossary.md`, `style-guide.md`, `release-checklist.template.md`, `cli-usage.md`, and `testing-guide.md`.

### Added
- **Expanded Regression Test Suite (456 Tests)**: Added 13 unit and integration regression tests covering `getParamsFromInputs` clamping, `simDf`/`usedDf >= 2.5`, `runSimulation` error/abort/progress handling, runtime `Float32Array` conversion, USD boundary rounding, English replenishment tooltip, `.md` query link resolution, intermediate symlink and `internal;` confinement, non-transient `copy-docs` failure, and `belowinit-charts` / `comparison-ui` execution verification.

> **Mathematical calculation algorithms and reproducibility are 100% preserved; core simulation results remain bit-for-bit identical to v2.x and v3.0.0–v3.0.3 against historical golden fixtures.**

## [v3.0.3] - 2026-11-27

### Fixed
- **Post-Bankruptcy Drawdown Series & Rate Lower-Bound Guards**: Fixed `src/core/simulation.ts` so bankrupt paths fill all remaining months in `dds` with `-1.0` (-100% drawdown) instead of leaving `0%` after bankruptcy, correcting `ddPercentileData` distortion in later years. Added defensive lower-bound clamps for `expectedReturn`, `inflationRate`, and `guardrailReduction` across `simulation.ts` and `headless-params.ts`, and hardened `normalizeHeadlessParams` to sanitize `NaN`, `±Infinity`, `null`, empty strings, non-numeric strings, explicit `undefined`, and non-boolean flags.
- **Aggregation Percentile Ordering & CLI Argument Parsing**: Fixed `src/core/aggregation.ts` to sort `ks` before `multiSelectTrue` (preserving caller percentile order) and compute `finalMedian` directly from final-month totals when `50` is omitted or `percentiles` is empty. Fixed `src/cli.ts` to support the implicit default `run` subcommand (`node dist/cli.js <file.json>`), reject missing/flag `--out` values, and reject JSON array roots with exit code `1`.
- **Frontend Dirty State, Tooltip Leaks, Docs Race & Tab Concurrency**: Consolidated `isResultDirty` in `src/core/state.ts` so dirty warning badges and share/compare/copy guards work reliably. Eliminated orphaned tooltip DOM nodes and `window` `scroll` listener leaks in `src/app/ui-helpers.ts` (removing duplicate implementation in `src/comparison-ui.ts`). Added `AbortController` + request sequence guards to `loadDoc()` in `src/docs-app.ts`. Extended `runSimulation` with an optional per-call `progressCallback?: ProgressCallback | null` so analysis/comparison tabs never clobber the main progress callback, added re-entry and analysis-running language-switch guards, fixed English-mode cash buffer OFF→ON default restoration (`$100K`), removed duplicate `#scenarioCount` prefix, corrected inverted English `asset.riskAsset.tooltip`, escaped `s.error` HTML, preserved capture heading `<svg>` icons, guarded `lastExecutedParams` against failed runs, prevented `0/0` `NaN` bar widths, and added `'noopener,noreferrer'` to `window.open`.
- **Documentation Integrity, Security Scripts, CI & Tests**: Fixed `Stagnation Period` definition in `docs/reference/metrics-glossary.md`, KaTeX inline escaping in `mathematical-model.md` and `reproducibility.md`, SPA-safe internal link for Currency Semantics (`parameter-reference.md` / `headless-api.md`), heading hierarchy in `getting-started.md`, exit codes in `cli-usage.md`, and CI documentation in `testing-guide.md`. Unified `scripts/smoke-subpath-server.mjs` onto `verifyConfinedPath`, switched 4 verification scripts to `fileURLToPath`, restricted `.github/workflows/deploy.yml` `build` job to `contents: read`, and fixed false-positive stream assertions in `tests/unit/dev-middleware.test.ts`.

### Added
- **Expanded Regression Test Suite (443 Tests)**: Added 21 unit and integration regression tests covering post-bankruptcy drawdown series, headless parameter sanitization, unsorted percentiles, CLI defaults, dirty state sync, tooltip cleanup, HTML escaping, KaTeX escaping, and real-stream dev-middleware verification.

> **Core path survival (`successRate`), final wealth (`finalMedian`), maximum drawdown (`maxDD`), stagnation duration (`maxUW`), and PRNG reproducibility remain bit-for-bit identical to v2.x and v3.0.0–v3.0.2; only post-bankruptcy monthly `ddPercentileData` entries are corrected from `0` to `-1.0`.**

## [v3.0.2] - 2026-10-31

### Fixed
- **Stale Documentation & Code Comments Sweep**: Updated outdated `.js` module file extensions and historic version/issue references across documentation (`docs/`), entry HTML (`index.html`), source code comments (`src/`), and test suites (`tests/`) to point accurately to current TypeScript files (`.ts`).
- **HTML Tooltip & CI Trigger Hygiene**: Removed duplicate note `<span>` and erroneous `data-i18n` attribute in `index.html` drawdown replenish tooltip. Updated `.github/workflows/deploy.yml` push triggers to track only `[main]` branch.
- **Ambient Type Declarations & Unused Property Cleanup**: Removed obsolete ambient module declarations (`declare module '*/...js'`) in `src/types/global.d.ts`, removed dead execution timer state `lastMainExecutionMs`, and removed unused `isLowerBetter` property from comparison UI output definitions.

### Added
- **Automated Parity & Stale Path Regression Tests**: Strengthened `tests/unit/stale-paths.test.ts` to enforce absence of bare legacy `.js` module names across public documentation, entry HTML, and source comments. Hardened `tests/unit/testing-guide-parity.test.ts` to verify existence of all target modules in `docs/internal/testing-guide.md` Section 1.1 and all referenced helper/fixture files on disk.

> **Mathematical calculation engine and reproducibility are fully preserved; core simulation results remain bit-for-bit identical to v2.x, v3.0.0, and v3.0.1.**

## [v3.0.1] - 2026-10-18

### Fixed
- **Target Asset Ratio 0% Handling in UI and URL Paths**: Fixed an issue where entering `0` (or `0.0`) for `targetAssetRatio` in the UI or loading it via URL query parameter (`tar=0.0`) incorrectly evaluated to the default value of 100% due to falsy `||` coercion. `targetAssetRatio` now preserves `0%` across UI, CLI, and URL round-trip paths (`Number.isFinite` check), matching the `[0, 500]` specification and headless API behavior.
- **Default Value Fallback Key Alignment in `getParamsFromInputs`**: Fixed a parameter resolution bug where `getParamsFromInputs` queried `DEFAULTS` using `...Num` input keys (e.g., `expectedReturnNum`), which did not match `DEFAULTS` property names (e.g., `expectedReturn`), causing omitted or invalid inputs to fall back to `0` instead of configured defaults. Introduced a type-safe input-to-default key mapping table (`INPUT_TO_DEFAULT_KEY`) and strengthened `safeNumber` to properly fall back to defaults on `null`, empty string, whitespace, and non-numeric values without type assertion casting.

> **Mathematical calculation engine and reproducibility are fully preserved; core simulation results remain bit-for-bit identical to v2.x and v3.0.0.**

## [v3.0.0]

### Added
- **Modern Vite Build System**: Introduced Vite as the build pipeline and development server for client static assets (`dist/client/`) and ESM Web Worker bundling (`src/worker.ts`), providing lightning-fast HMR and optimized production bundles.
- **Node.js CLI Bundle via tsup**: Configured `tsup` build for `src/cli.ts` outputting standalone executable `dist/cli.js` with `#!/usr/bin/env node` banner and ESM format (`npm run build:cli`), fully preserving existing CLI command-line workflows and `package.json` bin compatibility (`fire-sim`).
- **Comprehensive TypeScript Type Definitions**: Added complete domain interfaces and types across simulation models, parameter schemas, calculation results, factor definitions, and UI state models.
- **GitHub Pages Deployment Pipeline**: Added a modern two-job GitHub Pages deployment workflow (`.github/workflows/deploy.yml`) with least-privilege token permissions, relative base path (`./`) support for subpath hosting, and subpath server smoke verification.
- **Documentation SPA & TypeScript Modularization**: Modularized docs viewer into TypeScript (`src/docs-app.ts`, `src/docs-links.ts`, `src/url-utils.ts`), featuring KaTeX mathematical formula rendering, Vite dev-server markdown middleware, asset path confinement, SVG sanitization, and client-side SPA routing.
- **Expanded 42 Test Suites**: Expanded automated test suite to 42 test files with 385 test cases (35 unit test files / 336 cases, 7 integration test files / 49 cases), adding comprehensive coverage for path confinement, dev middleware, docs link resolution, LaTeX rendering, and SVG sanitization.

### Changed
- **Full TypeScript Migration**: Completely migrated the entire codebase from JavaScript to TypeScript:
  - **Core Calculation Engine**: `src/core/` (random numbers, simulation paths, aggregation, percentile, format, state, URL, params, factor definitions).
  - **CLI & Headless Execution**: `src/cli.ts` and `src/headless.ts`.
  - **Web Worker**: `src/worker.ts` with native Vite ESM worker instantiation.
  - **UI Controllers & Subsystems**: `src/app.ts`, `src/app/` controllers, `src/analysis-*.ts`, `src/comparison-*.ts`, `src/i18n.ts`, and `src/lang-detect.ts`.
  - **All 42 Test Suites**: All 35 unit tests and 7 integration tests written in TypeScript (`.test.ts`).
  - Completely decommissioned and deleted the legacy `js/` directory and root `cli.js`.
- **Strict Zero-`any` Type Safety**: Enforced strict TypeScript configuration across all sub-projects (`tsconfig.app.json`, `tsconfig.node.json`, `tsconfig.tests.json`) via composite solution references (`tsc -b`), ensuring 0 compilation errors and zero `any` usage. Input boundaries use `unknown` with narrowing type guards.
- **Preserved Bit-for-Bit Mathematical Reproducibility**: Maintained zero-algorithmic-diff fidelity in the core calculation engine. All random variable drawing sequences, loop indexing, and mathematical formulas are strictly preserved, verified 100% bit-for-bit against historical golden fixtures.

> **Mathematical calculation engine and reproducibility are fully preserved; core simulation results remain bit-for-bit identical to v2.x.**

## [v2.9.0]

### Added
- **Property-Based Testing (PBT) Suite**: Introduced `fast-check` (^4.10.1) deterministic property-based test suite (`tests/unit/pbt-core.test.js`) with fixed seed (42) and 100 iterations covering percentiles monotonic non-decreasing invariant, percentile input normalization idempotence, headless params clamping bounds, and simulation URL round-trip serialization.
- **Shared Worker Stub Helper**: Extracted reusable `StubWorker` class to `tests/helpers/stub-worker.js` with comprehensive unit tests achieving 100% statement, line, and branch coverage.
- **Boundary and Edge Case Coverage**: Added comprehensive test cases for non-existent scenario deletion and duplication capacity limits in `tests/unit/comparison-state.test.js`, Gamma generator `alpha < 1.0` in `tests/unit/random.test.js`, and deficit compensation under monthly withdrawal in `tests/unit/simulation-edge-cases.test.js`.

### Changed
- **Test Runner Modernization (Vitest 4.x)**: Upgraded test runner to Vitest 4.1.11 and `@vitest/coverage-v8` 4.1.11. Implemented test environment isolation with default `node` environment and per-file `// @vitest-environment jsdom` directives for DOM-dependent tests, significantly accelerating local and CI execution.
- **Asynchronous Waiting Utility**: Refactored `tests/helpers/async-utils.js` to prioritize native `vi.waitFor` delegation with preserved diagnostic failure messages and a robust polling fallback.
- **Runtime and CI Modernization**: Elevated Node.js engine baseline to `>=22` (`package.json`, `package-lock.json`, and `docs/guide/cli-usage.md`) and expanded GitHub Actions CI matrix to test both Node.js 22 and 24.

> **Simulation algorithm and calculation logic are unchanged; simulation-core source files remain untouched.**

## [v2.8.7]

### Fixed
- **Version Fallback Sync & Guard**: Updated `getAppVersion()` fallback literal in `js/i18n.js` to `2.8.7` and added automated test in `tests/unit/i18n.test.js` to verify fallback consistency against `package.json`.
- **RNG Call Order Documentation**: Corrected `docs/explanation/reproducibility.md` to accurately describe deterministic random variable draws (1 normal draw for AR-1 inflation; normal or Student-t using normal+gamma for market return).
- **Code Hygiene & Smell Removal**: Completely removed unreferenced stub `_setAvailableFactorsForTest()` and hack comments in `js/analysis-state.js`. Removed internal `★` comment marker in `js/i18n.js`. Refactored `v2.7.1+` historical comments in `index.html` and `js/core/url.js` to focus strictly on architectural execution invariants.
- **Fixture & CLI Documentation Cleanup**: Translated residual Japanese comment in `tests/fixtures/analysis-dom-snippet.html` to English. Standardized `meta` object fields in `docs/guide/cli-usage.md` example JSON to semantic placeholders (`<semver>`, `<ISO 8601 UTC timestamp>`).
- **Release Gate Hardening**: Updated `docs/internal/release-checklist.template.md` with semver allowlist scan check, `js/i18n.js` fallback verification, and structured Document-impact table template.

> **Simulation algorithm and calculation logic are unchanged; simulation-core source files remain untouched.**

## [v2.8.6]

### Fixed
- Internal: Removed agent markers and translated internal hardcoded texts to i18n variables.

## [v2.8.5]

### Added
- **Automated tests for remaining engine and app gaps**: Dedicated cases for RNG generators, `runWorkerBatch` export from `js/worker.js`, currency input conversion, bankruptcy remaining-months and AR inflation completion, UI vs headless default percentile difference, analysis `error.noBase` / `error.noFactors` and per-level params, analysis `successRateHigh` / `outOfRange` display, comparison delete-confirm cancel, `params-accessor`, Japanese URL cash/expense round-trip, simulation-engine Worker-stub orchestration, summary cards, and init dirty wiring (including display-toggle exclusion).

### Changed
- **Test suite hygiene**: Removed low-signal duplicates (including the full i18n snapshot freeze and the analysis-full-flow stand-in) and merged overlapping cases. Gold-canary JSON files were not regenerated.
- **testing-guide current facts**: Counts and module map now match Vitest (28 files / 263 cases). Documented that most tests still mock `runSimulation`, with the engine stub file as the exception; comparison delete-confirm cancel is covered.
- **Worker batch export**: Path work in `js/worker.js` is exported as `runWorkerBatch`. The worker `onmessage` handler is a thin wrapper and attaches only in a worker global. The `progress` / `complete` message contract is unchanged.

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).

## [v2.8.4]

### Changed
- **Public release-checklist wording**: Replaced implementation-flow identifiers in the canonical `docs/internal/release-checklist.template.md` with public process names. The procedure is unchanged: overwrite the working ticket from the template at release preparation and record only items actually run (leftover unchecked rows are allowed there); the release gate runs remaining checks and is the last tracked-file update, then commit; the pull request does not edit tracked files and requires draft commits to be squashed to one; the GitHub release draft is created only after the pull request is merged. Historical changelog entries are unchanged.

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).

## [v2.8.3]

### Fixed
- **Analysis tab factor deselection**: Removed unreachable dead code for 0-factor branch in result cards (`#cardTarget`, `#cardCompare`) and cleaned up unused `analysis.noFactors` i18n key. Confirmed and tested that deselecting all factors properly hides both result cards and disables the "Run Analysis" button.
- **CLI smoke test checklist specification**: Updated `docs/internal/release-checklist.template.md` to match the canonical JSON scalar summary specification (`successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`).

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).

## [v2.8.2]

### Added
- **GitHub Pages Overview document** (`docs/guide/overview.md`): README excerpt for visitors who land on `docs.html` without opening the GitHub README. Covers Overview, Psychological Load, Privacy (Local Processing / External Resources / Explicit Sharing / Automatic Transmission), Deliberate Scope (Taxation / Variable foreign-exchange modeling / Social security / pension systems), and Disclaimer. `README.md` remains the single source of truth (one-way sync). Developer-only README sections (Features, CLI, License, Documentation, and others) are intentionally excluded.

### Changed
- **docs.html default document**: Opening `docs.html` with no `?doc=` now loads `guide/overview` instead of `guide/getting-started`. Explicit `?doc=guide/getting-started` is unchanged. The 404 recovery link points to Overview.
- **Documentation manifest**: `overview` is the first Guide entry so the Pages nav matches the new landing document.
- **README Documentation gateway**: Added Overview as a destination in `README.md` and `README-ja.md` (10 destinations; English/Japanese parity maintained).
- **Release checklist process**: Each release-prep cycle now overwrites `docs/internal/release-checklist.md` from `docs/internal/release-checklist.template.md`. Marks are `[x]` (one-line result required), `[N/A]` (structural reason only), and `[ ]` (leave the literal `<result or reason>` suffix). Carrying `[x]` or prior results from the previous version is forbidden. Clearing remaining `[ ]` is Release Phase (last tracked-file updates, then commit). Release Phase creates the pull request without further repo edits: squash draft commits into one commit whose message equals the PR title (`Release vX.Y.Z: A, B, and C`, copied from the latest merged Release PR); CHANGELOG supplies the body substance and that previous PR supplies the body form (`Summary of Changes` / `Key Features & Updates` / `Verification Status`). The GitHub release draft is Release Phase after merge.

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).

## [v2.8.1]

### Changed
- **README 3.0**: Redesigned `README.md` and `README-ja.md` as a documentation gateway. New 13-section structure: Hero, Overview (with Psychological Load subsection), Screenshot, Simulation Model (7 concepts explicitly as one model), Ways to Use It (Browser UI / Analysis / Comparison / Headless CLI hierarchy with `run` + `list-factors`), Features (8 fixed taxonomy with semantic purposes), Privacy (4 sections: Local Processing, External Resources, Explicit Sharing, Automatic Transmission), Deliberate Scope (Taxation, Variable foreign-exchange modeling, Social security / pension systems), Documentation (9 exact destinations), Version / Update History, CLI, Disclaimer, License. English/Japanese parity maintained throughout.

### Added
- **Screenshot asset** (`docs/assets/readme/fire-simulator-overview.png`): Product-oriented screenshot at 1400×869, Simulation tab, fixed seed 123456, HEADLESS_DEFAULTS parameter values, log-normal return model, percentiles [10, 30, 50, 70, 90], showing FIRE Success Rate, Final Assets (Median), Target Asset Maintenance Rate, and Total Assets (Percentiles) chart.

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).
> README-only release: no application code, simulation engine, worker, headless implementation, CLI, CSS, tests, or existing documentation body changes.

## [v2.8.0]

### Changed
- **Tailwind Static Build Setup**: Removed Tailwind Play CDN (`cdn.tailwindcss.com`) and switched to pre-compiled `css/tailwind.css` built via Tailwind CLI strictly pinned to `3.4.17`. JavaScript remains 100% zero-build (ES Modules).
- **Self-Hosted Inter Fonts**: Subsetting 6 weights (300, 400, 500, 600, 700, 800) from Inter v4.1 via `pyftsubset` into `css/fonts/Inter-*.woff2` with SIL OFL license (`css/fonts/OFL.txt`). Completely removed Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`) from both `index.html` and `docs.html`.
- **HTML Lang Synchronization**: `setLanguage(lang)` in `js/i18n.js` now updates `document.documentElement.lang` synchronously.

### Fixed
- **FOUC Prevention Gate**: Implemented an inline paint-gate style (`html.app-loading body { visibility: hidden; }`) and boot script in `index.html`, preventing initial render flicker for non-default languages. Gate is removed immediately after query parameter application in `js/app/init.js` with a 3000ms safety timeout.

### Refactored
- **Pure URL Options Functions**: Extracted URL options creation into `js/app/actions-url-options.js` (`getCopyUrlOptions`, `getShareUrlOptions`, `getCompareUrlOptions`), removing duplicate inline object literals in `js/app/actions.js`.

### Changed (CI)
- **CI Workflow & CSS Freshness Verification**: Updated `.github/workflows/test.yml` to `actions/checkout@v5` and `actions/setup-node@v5` (Node 24 native). Added `npm run build:css` and `git diff --exit-code -- css/tailwind.css` freshness verification step prior to running unit/integration tests.

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).

## [v2.7.1]

### Fixed
- **URL Reproduction Bug (Double Currency Conversion)**: Fixed a bug where "Copy Result URL" / "Open same conditions" caused the copied tab to show different cash/expense values and results from the original. The root cause was `setLanguage` being called inside `applyQueryParams`, which dispatched `languageChanged` and triggered `convertCurrencyInputs` before `applyParsedParams` could set the URL values — causing a double-conversion.

### Changed
- **Boot-time Language Resolution**: Initial display language is now resolved synchronously at page load, before any ESM module initializes. `navigator.language` is respected for first-time visitors with no `localStorage` entry. Existing users with a stored language preference are unaffected.
- **Language SSOT Unified**: `globalThis.__currentLang` is now the single source of truth for language state. `params.js` no longer reads `localStorage` directly — it calls `getLanguage()` from `i18n.js`, eliminating the SSOT bypass and uncaught exception risk.

### Added
- **Header Docs Link with SVG Icon**: Enhanced the Docs link in the header with a dedicated document SVG icon and distinct styling, separating it from language-switch buttons.
- **`js/lang-detect.js`**: New module exporting `resolveInitialLang()` as a pure, testable function mirroring the boot-time language resolution logic.

### Changed (cleanup)
- **Chart.js Duplicate Load Removed**: Removed the unversioned `chart.js` CDN `<script>` tag (the pinned `@4.4.1` version is retained).
- **Summary Card CLS Mitigated**: Added an outer wrapper `div` with `min-height: 220px` around `#summaryCardContainer` to reduce Cumulative Layout Shift before simulation results are displayed.

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).
> Language resolution, URL reproduction bug fix, docs navigation, and version sync update; no calculation logic or CLI output schema changes.

## [v2.7.0]

### Added
- **Documentation Restructuring**: Organized docs into 4 clear categories: `guide/` (Getting Started, CLI Usage Guide), `reference/` (Parameter Reference, Metrics Glossary, Headless API Reference), `explanation/` (Mathematical Model, Reproducibility, Analysis Methodology, Simulation Decision Timing), and `internal/` (Release Checklist).
- **Standalone Documentation Viewer (`docs.html`)**: Built a CDN-driven, zero-build single-page markdown viewer with sidebar navigation, table of contents (TOC) auto-generation, KaTeX math rendering, and security isolation for internal docs.
- **Header Link to Documentation**: Added a prominent "Docs" link to the header bar of `index.html` with visual separator.

### Changed
- **Unified Branding & Title Styling**: Standardized all documentation titles to "FIRE Monte Carlo Simulator Docs" and introduced a `.app-title` CSS class for clean single-color headers without gradient text clipping.
- **Mathematical Derivation Accuracy**: Corrected the Ito drift adjustment derivation in `docs/explanation/mathematical-model.md` to explicitly state the 12-month log-normal expectation horizon formula $E[\exp(\mu_{\text{annual}} + \sigma_{\text{annual}} Z)] = 1 + \mu_{\text{arith}}$ and exact geometric growth rate.
- **Documentation-to-Code Audit**: Verified all 9 public documentation files against the core simulation engine and random number generator (`js/core/**`), fixing SoT references and Student-t algorithm naming.

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).
> Documentation, UI title styling, and version sync update; no calculation logic or CLI output schema changes.

## [v2.6.1]

### Added
- **Design Philosophy documented in README**: Added a "Design Philosophy" section to `README.md` and `README-ja.md` documenting the simulator's core axis (psychological load during drawdown), intentional scope limits (taxation, currency exchange, social security), and three interfaces matched to depth of use (browser UI, Analysis / Comparison tabs, headless CLI).

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).
> Documentation-only update and version sync; no logic, CLI, or output schema changes.

## [v2.6.0]

### Added
- **Complete provenance params in CLI output**: The `params` field in all three `run` output modes (`--stdout`, file, and scalar summary) now contains the full set of normalized (post-clamp) input parameters, whitelist-picked from `HEADLESS_DEFAULTS` keys. Previously only four fields (`simPaths`, `simYears`, `seedNum`, `currency`) were included. Now all fields — including `expectedReturn`, `volatility`, `useTDistribution`, toggle flags, etc. — are present.
- **Top-level `percentiles` in scalar summary**: The normalized percentiles array used in the run is now included as a top-level field in scalar summary output. (It was already present in `--stdout` and file outputs via the spread of `simResult`.)
- **`meta` field in all output modes**: All three output modes now include a `meta` object with `toolVersion` (semver string) and `generatedAt` (ISO 8601 UTC timestamp, `YYYY-MM-DDTHH:mm:ss.sssZ`).
- **Round-trip reproducibility**: Spreading the output `params` to the top level and attaching the top-level `percentiles` is sufficient to reproduce the exact same run. Clamp idempotency guarantees bit-identical results.
- **CLI Responsibility Boundary documented**: Added a "CLI Responsibility Boundary (Design Policy)" section to `docs/cli-usage.md`, explicitly recording deliberately excluded features (`analyze`/`compare`/`sweep` subcommands, CSV/graph output, full per-path time-series, `--schema`, input auto-unwrap) as final decisions to prevent re-proposals.

> **Simulation algorithm and calculation results are unchanged** (100% bit-for-bit match).
> The CLI output JSON schema change is an intentional backward-compatible extension:
> new fields are added; no existing fields are removed or renamed.

## [v2.5.0]

### Removed
- **ZIP Export (Beta) from Analysis Tab**: Removed the "Export ZIP (Beta)" button and all related functionality (`js/analysis-output.js`, ZIP event handler in `analysis-ui.js`, `exportZipBtn` DOM element).
  - **Reason**: Addition of the CLI tool provides a more robust data export path; removing the browser-based ZIP export simplifies the tool and eliminates the JSZip third-party dependency.
  - **User impact**: Analysis results remain fully accessible via the comparison cards in the Analysis tab. No simulation or analysis logic is affected.
  - **Technical change**: Removed JSZip CDN `<script>` tag from `index.html`; removed `analysis.exportZip`, `analysis.zipping`, `zipDone`, `error.noResult`, `error.noJSZip`, and `error.zipFailed` i18n keys.

## [v2.4.2]

### Changed
- **Unified Null Label in Total Asset Graph Tooltip**: Unified the display for null / undefined values in the total asset graph to `label: —` (U+2014) across languages, extracting the pure function `formatAssetTooltipLabel`.
- **Language Switch Button Cleanup**: Removed the `(experimental)` label from the language switch button.
- **Separation of Update History to CHANGELOG**: Moved past update history from `README.md` / `README-ja.md` to independent `CHANGELOG.md` / `CHANGELOG-ja.md` files. Integrated monthly processing order specifications into `docs/decision-timing.md`.

## [v2.4.1]

### Changed
- **Extraction of common clamp helpers**: Extracted unit-independent pure clamp functions (`clampSimPaths`, `clampNonPositive`, `clampNonNegative`, `clampRange`, `clampMinDf`, `resolveGuardrailRelease`) into `js/core/params.js` for common reference in both UI and headless execution paths.
- **Cleanup of trace tags**: Removed internal trace tags (`M2`, `M4`, `M5`, `M6`, `M7`, `L1`) while maintaining the original meaning of comments.
- **Expansion of test suite**: Added Worker↔Headless bitwise equivalence verification tests (T8: 1/3/8 worker parallel setup) and unit tests for common clamp functions (T10).
- **Clarification of documentation & CLI specifications**: Clarified `outputFile` field behavior in CLI stdout output mode and added currency semantics comparison table.
- No changes to external UI specs, simulation algorithms, or calculation outputs (100% bit-for-bit match).

## [v2.4.0]

### Added
- **Headless execution function (`runSimulationHeadless`)**: Added single-process execution function without Web Workers. Results are bitwise identical to the Worker version.
- **CLI (`cli.js`)**: Added command-line interface supporting `run` and `list-factors` subcommands. Full results output to `.temp/fire-sim/`, scalar summaries to stdout.
- **Input units**: Accepts monetary values in base currency units (JPY or USD). No fixed-rate conversion ($1=100 JPY) is performed.
- No changes to external specifications (UI, simulation results, operation).

## [v2.3.2]

### Changed
- **Internationalization (i18n)**: Translated all documentation, code comments, and Markdown files into English.
- **Code comment cleanup**: Removed internal tags (`Bug #NN`, `FIX-NN`, `REQ-NN`, etc.) and organized comments in natural English.
- No changes to external specifications (UI, simulation results, operation).

## [v2.3.1]

### Changed
- **Refactoring of internal structure**: Split `app.js` into functional modules (state, charts, summary, ui-helpers, actions, init) to significantly improve readability and maintainability.
- **Chart.js error fix**: Resolved `Cannot read properties of null` error during language switching by adding guard logic (`if (!chart || !chart.data) return;`) to `applyDownsideFocus`.
- **Fixed import source for `buildCdfPoints`**: Fixed `buildCdfPoints` import source from `app.js` to `app/charts.js` to improve test maintainability.
- No changes to external specifications (UI, simulation results, operation).

## [v2.3.0]

### Added
- **Addition of new risk metrics (Initial Total Asset Deficit charts)**:
  - Added two new CCDF (Complementary Cumulative Distribution Function) graphs to the Simulation tab:
    - **Initial Total Asset Deficit Duration Probability**: Visualizes the probability distribution of how many consecutive months total assets remain below initial starting assets.
    - **Consecutive Risk Asset Sale Duration under Initial Asset Deficit**: Visualizes the probability distribution of consecutive months risk assets were drawn during an initial asset deficit.
  - Enables users to evaluate psychological load and behavioral risks near asset bottoms.
  - Increases total graphs to 6 for multi-angle risk analysis.
- **Expansion of internal data flow**:
  - Added `maxBelowInitPeriod` and `maxConsecutiveSellPeriod` to `runSinglePath` return values and implemented buffer transfers between Workers.
  - `aggregateResultsProduction` includes new metrics in return values, establishing foundation for chart rendering and ZIP output.
- **Expansion of test suite**:
  - Added 7 unit test cases in `tests/unit/simulation.test.js` for new metrics.
  - Added fixture (`reference-belowinit-results.json`) and generation script (`generate-belowinit-reference.js`) for reproducibility testing.
  - Added integration tests (`tests/integration/belowinit-charts.test.js`) verifying new chart rendering and language switching.
  - Confirmed existing reproducibility tests (`reference-results.json`) continue to pass.

## [v2.2.0]

### Added
- **Addition of Comparison tab**:
  - Configure and execute multiple independent scenarios side-by-side to compare main output metrics in tabular format.
    - **Note**: Default scenario names ('Scenario 1', 'Scenario X', 'Copy of X') are fixed English strings to prevent unintended mutation during language switching.
  - Support up to 10 scenarios with clone, delete, and reorder functionality.
  - "Overwrite with Simulation Tab values" button reflects current simulation conditions into scenarios.
  - Automatic currency unit conversion in English mode ($1 = 100 JPY fixed rate) with 'K', 'M' unit labels next to input fields.
  - Expanded test suite with unit and integration tests for Comparison tab.

## [v2.1.0]

### Added
- **Target Asset Retention Probability**:
  - Calculates and displays the probability of retaining specified percentage of initial total assets at simulation end.
  - Added "End Target Assets (%)" input field under Asset Settings. 100% corresponds to principal retention probability.
  - Displayed as new metric in summary card and included in ZIP output CSV/JSON.
  - Nominal evaluation without inflation adjustment (noted in tooltip).
- **Addition of English mode (experimental)**:
  - Enabled switching part of interface to English via top-right language button (`English (experimental)`).
  - Currency display converted to USD ($1 = 100 JPY fixed rate). Internal calculations remain in JPY.
  - **Note**: English mode is experimental implementation; layout overflow or untranslated parts may exist.

## [v2.0.0]

### Added
- **Addition of Analysis tab**:
  - Added "Analysis" tab at top of main screen for One-way Sensitivity Analysis (OAT) based on baseline scenario.
  - Select 10 factor types with 5 sensitivity levels.
  - Visualize scenario results (FIRE success rate, final asset 10th percentile, max DD 10th percentile) in tables and factor comparison cards.
  - Export analysis results in ZIP format containing summary.csv, comparison_summary.csv, metadata/*.json, manifest.json.
  - Existing main screen features remain unchanged.
- **Expansion of test suite and documentation**:
  - Added unit and integration tests for 4 modules (analysis-state, analysis-runner, analysis-output, analysis-ui).
  - Built automated test suite of ~110 test cases across 20 files.
  - Documented test philosophy, fixture design guidelines, and contribution guide in `tests/README.md`.
  - Replaced unmaintainable E2E tests with integration tests.

## [v1.10.0]

### Changed
- **Significantly improved memory efficiency of aggregation process**:
  - Changed `aggregateResultsProduction` to sequential transposition method, reducing peak memory usage during 50,000 paths.
  - Transposed and freed buffers one type at a time (total assets / cash / drawdown) to lower browser memory load.
  - Simulation results are completely consistent with v1.9.0.

## [v1.9.0]

### Changed
- **Code structure refactoring**: Separated pure logic into `js/core/` to improve testability and maintainability.
- **Introduction of automated testing**: Built unit and integration tests using Vitest + jsdom for automatic verification of calculation logic reproducibility and UI state transitions.
- **Consolidation of URL construction logic**: Centralized URL generation process into `buildSimulationUrl` function.
- **Clarification of state management**: Separated dirty state after input changes and button control into `state.js`.
- **Documentation of monthly determination criteria**: Documented in `docs/decision-timing.md` that all determinations are based on post-spending total assets.
- **Introduction of CI pipeline**: Added GitHub Actions workflow running tests automatically on push.

## [v1.8.3]

### Changed
- **Change of internal calculation unit (10,000 yen → yen)**: Unified internal monetary calculations from 10,000 yen to yen. UI display units remain unchanged.
- **Maintenance of bankruptcy determination accuracy**: Adjusted bankruptcy threshold (EPSILON) to 1 yen.
- **Improvement of display control toggle behavior**: Fixed bug where condition change warning was erroneously displayed when operating "Show only 50% or below" toggle on graphs.

## [v1.8.2]

### Changed
- **Fix of default value for initial risk assets**: Unified default value with UI display unit (10,000 yen).
- **Prohibition of result sharing after input changes (stale state management)**: Disabled share, save, and compare buttons when input values change after simulation run.
- **Complete unification of monthly processing order**: Unified all determinations to post-spending total assets basis.
- **Full stop response in case of Worker errors**: Safely stop all Workers on error and restore UI.
- **Unification of simulation count upper limit**: Unified upper limit between UI and internal logic to 50,000.
- **Improvement of stepper button usability**: Supported single-click increment/decrement and improved keyboard accessibility.

## [v1.8.1]

### Changed
- **Improvement of UI feedback**: Displayed temporary success message on "Save image" button and fixed tooltip overflow on mobile screens.
- **Improvement of stability**: Strengthened fallback processing to alert immediately if an error occurs during execution.
- **Improvement of code quality**: Defined numerical micro-thresholds as constants for better maintainability.

## [v1.8.0]

### Added
- **Automatic formatting of percentile input**: Automatically clean, deduplicate, and sort percentile inputs up to 5 items.
- **Revamp of percentile line color gradient**: Dynamically determine percentile line colors using red-to-green gradient based on line count and rank.
- **Downside focus feature**: Added "Show only 50% or below" toggle to graphs for instant filtering of pessimistic-to-median scenarios.
- **URL query parameter support**: Support automatic parameter filling and execution via URL query parameters (`auto=1`).
- **Addition of "Open another tab with the same conditions" button**: Open URL in new tab with fixed input conditions and random seed for strict comparison.
