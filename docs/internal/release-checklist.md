# Pre-Release Smoke Test Manual (v3.2.3)

When releasing a new version, please perform manual verification using the following checklist.

## Legend

- `[x]` = verified in this release. Replace `<result or reason>` with a one-line result.
- `[N/A]` = structurally inapplicable in this release. Replace `<result or reason>` with a one-line structural reason. Do not use for unchanged code, lack of time, or missing environment.
- `[ ]` = not yet verified. Leave the suffix exactly as `<result or reason>`.
- Check-item line form: `- [ ] <item> — <result or reason>`
- The token `<result or reason>` is literal. Do not translate or abbreviate it.
- Placeholder detection applies only to checkbox lines (`- [ ] ` / `- [x] ` / `- [N/A] `). Occurrences of `<result or reason>` in this Legend, How to start release preparation, and Release Scope are not residual.
- For `npm test`, the result must be transcribed from the raw vitest log: `Test Files N passed` / `Tests M passed`. Do not reconstruct or estimate.

## How to start release preparation

- Run commands from the repository root.
- Overwrite `docs/internal/release-checklist.md` with a copy of `docs/internal/release-checklist.template.md`. On Windows the canonical command is `Copy-Item docs/internal/release-checklist.template.md docs/internal/release-checklist.md -Force`. On non-Windows: `cp docs/internal/release-checklist.template.md docs/internal/release-checklist.md`. Do not use unforced `cp` on Windows.
- Change only the H1 `(template)` → `(vX.Y.Z)` and, if needed, the CLI heading. Do not global-replace the path `release-checklist.template.md`.
- Do not blank the working ticket by hand. A full-file replacement each release preparation is expected and is not a regression.
- Then fill Release Scope and record only items you actually ran. Remaining `[ ]` rows are allowed at the end of release preparation.

## Release gate (last tracked-file updates)

- The release gate is a separate step: execute every remaining check-item `[ ]` until none remain. Record results on this working ticket. Do not open a pull request during the release gate.
- The release gate is the last phase that may edit git-tracked files (this ticket, CHANGELOG, or other repo files). Commit those updates before leaving the release gate.
- The release gate is complete only when every check-item line is `[x]` with a one-line result or `[N/A]` with a structural reason, no check-item line still has `<result or reason>`, and there are no remaining required uncommitted tracked-file changes.
- Starting the pull request before the release gate is complete is forbidden. If tracked files must change after the pull request has started, interrupt the pull request, finish those edits in a resumed release gate, recommit, then redo the pull request.

## Pull request (no tracked-file edits)

- The pull request step creates the GitHub pull request only. Do not edit tracked files in the pull request step.
- Before `gh pr create`, squash the release-branch draft commits into exactly one commit. Do not open a pull request that still lists `draft1` / `draft2` / … commits.
- The squash commit message and the PR title must be identical. Copy the form from the latest merged `Release vX.Y.Z:` pull request (`gh pr view`): `Release vX.Y.Z: A, B, and C` (Title Case).
- CHANGELOG supplies the PR substance. The last merged Release PR supplies the PR form: `## Summary of Changes in vX.Y.Z`, opening paragraph, bit-identical sentence, `### Key Features & Updates`, `### Verification Status`. Fill Key Features from CHANGELOG and Verification Status from this ticket's release-gate results.
- Do not paste CHANGELOG English/Japanese entries as the PR body.
- Release-note substance belongs in CHANGELOG (release preparation, or the release gate if verification requires a last edit). Creating the GitHub release draft (`gh release create`) is the GitHub release draft only, after the PR is merged. Do not run it during the release gate or the pull request.

## Release Scope

- Target version: `v3.2.3` (PATCH)
- Working branch name: `release/v3.2.3`
- What changed in this release: Reference-counted language switcher lock across concurrent simulation tabs (`acquireLangSwitchLock` / `_resetLangSwitchLockForTest`), unified Analysis OAT factor clamping (`FACTOR_BOUNDS` / `clampFactorValue` keeping CLI `list-factors` schema invariant) with target-table boundary equality (`<` / `>`) and base-proximity tie-breaking, symmetric `volatility` non-negative clamping and canonical defensive guards in Comparison and Analysis converters, Docs digit-prefixed hash auto-scroll (`scrollToHashTarget`), Comparison tab auto-DF redraw on `volatility` change, removal of 5 unused i18n keys, internal testing/checklist documentation sync, and 20 new unit/integration tests (52 files / 543 cases).
- What did not change: Core calculation modules (`src/core/simulation.ts`, `src/core/random.ts`, `src/core/aggregation.ts`, `src/core/percentile.ts`), CLI `list-factors` JSON schema (`FACTORS` / `FactorDefinition`), `index.html` boot inline script (CSP hash preserved), `css/tailwind.css`, and golden fixtures.

### Document-Impact Table

| Path | Impact this release |
|---|---|
| package.json / package-lock.json | Version `3.2.3` (top-level and `packages[""]`) |
| README.md / README-ja.md | Current-release marker updated to `v3.2.3` |
| CHANGELOG.md / CHANGELOG-ja.md | New latest `v3.2.3` entry added |
| index.html | `meta[name="app-version"]`, CSS `?v=3.2.3` queries, footer span, `#capFooterUrl` |
| docs.html | `meta[name="app-version"]` updated to `3.2.3` |
| docs/internal/style-guide.md | Example CSS query strings updated to `v=3.2.3` |
| docs/internal/testing-guide.md | Synced to `48 verification points`, 52 files / 543 test cases, and Section 1.1 module map |
| docs/internal/release-checklist.template.md | Updated `.clamp-feedback` description to amber border pulse animation |
| src/i18n.ts | Removed 5 unused keys (JA/EN) and updated `getAppVersion()` fallback to `3.2.3` |
| src/cli.ts | Updated `getPackageVersion()` fallback to `3.2.3` |
| src/app/ui-helpers.ts, src/app/actions.ts, src/analysis-ui.ts, src/comparison-runner.ts | Migrated `.lang-btn` locking to reference-counted `acquireLangSwitchLock()` |
| src/core/factors.ts, src/analysis-state.ts, src/analysis-runner.ts, src/analysis-ui.ts | Added `FACTOR_BOUNDS` / `clampFactorValue()`, unified OAT clamping and target-table `<` / `>` boundary + tie-breaking |
| src/core/params.ts, src/core/headless-params.ts, src/comparison-runner.ts, src/analysis-runner.ts | Added `volatility` non-negative clamp and unified canonical defensive guards |
| src/docs-app.ts, src/comparison-ui.ts | Added `scrollToHashTarget()` and immediate `tDfManual` auto-DF cell sync on `volatility` change |
| tests/unit/ui-helpers-lang-lock.test.ts + 10 existing test suites | Added 20 regression and property-based tests (52 files / 543 cases total) |
| docs/internal/release-checklist.md | Overwritten from template; v3.2.3 H1, scope, and verification records |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — `release/v3.2.3` checked out and branched from `main` (`b5ce554`)
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — `v3.2.3` (PATCH: bug fixes, defensive clamp parity, and documentation/i18n hygiene with no breaking changes or schema changes)
- [x] package.json version is the target release version — `package.json` line 3 verified `"version": "3.2.3"` (`tests/unit/version-parity.test.ts` PASS)
- [x] package-lock.json top-level version is the target release version — `package-lock.json` line 3 verified `"version": "3.2.3"` (`tests/unit/version-parity.test.ts` PASS)
- [x] package-lock.json packages[""].version is the target release version — `package-lock.json` line 9 verified `"version": "3.2.3"` (`tests/unit/version-parity.test.ts` PASS)
- [x] src/i18n.ts getAppVersion() fallback is the target release version — `src/i18n.ts` line 645 (`getAppVersion()`) verified `'3.2.3'` (`tests/unit/version-parity.test.ts` PASS)
- [x] src/cli.ts getPackageVersion() fallback is the target release version — `src/cli.ts` line 30 (`getPackageVersion()`) verified `'3.2.3'` (`tests/unit/version-parity.test.ts` PASS)
- [x] README.md current release marker is the target release version — `README.md` line 164 verified `**Current release: v3.2.3**`
- [x] README-ja.md current release marker is the target release version — `README-ja.md` line 164 verified `**現行リリース: v3.2.3**`
- [x] CHANGELOG.md latest entry is the target release heading — `CHANGELOG.md` line 8 verified `## [v3.2.3] - 2026-12-18`
- [x] CHANGELOG-ja.md latest entry is the target release heading — `CHANGELOG-ja.md` line 8 verified `## [v3.2.3] - 2026-12-18`

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — `tests/unit/readme-parity.test.ts` PASS (10/10 tests)
- [x] Simulation Model contains exactly 7 concepts — `tests/unit/readme-parity.test.ts` PASS
- [x] Features contains exactly 8 fixed items — `tests/unit/readme-parity.test.ts` PASS
- [x] Privacy contains exactly 4 semantic sections — `tests/unit/readme-parity.test.ts` PASS
- [x] Deliberate Scope contains exactly 3 intentional limitations — `tests/unit/readme-parity.test.ts` PASS
- [x] Documentation Gateway contains all required destinations — `tests/unit/readme-parity.test.ts` PASS
- [x] #currency-semantics anchor resolves — `tests/unit/readme-parity.test.ts` and `tests/unit/doc-links-integrity.test.ts` PASS
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — Verified present on disk and via `tests/unit/readme-parity.test.ts` PASS
- [x] Current release marker in both README files is the target release version — Verified `v3.2.3` in `README.md` line 164 and `README-ja.md` line 164
- [x] Disclaimer unchanged — Verified unchanged via `git diff main -- README.md README-ja.md` (only line 164 marker changed)
- [x] License unchanged — Verified unchanged via `git diff main -- README.md README-ja.md`

## Documentation Integrity
- [x] All README documentation links resolve — `tests/unit/doc-links-integrity.test.ts` PASS
- [x] No forbidden obsolete documentation path is used by current README links — `tests/unit/stale-paths.test.ts` PASS
- [x] testing-guide.md matches actual test structure — `tests/unit/testing-guide-parity.test.ts` PASS (52 files / 543 test cases; `48 verification points` synced)
- [x] cli-usage.md examples match current CLI implementation and default/fixed-rate conventions (`tests/unit/cli-docs-parity.test.ts` PASS) — `tests/unit/cli-docs-parity.test.ts` PASS (3/3 tests)
- [x] No stale current-version marker remains — `git grep -n "3\.2\.2"` across executable/marker files returned 0 matches; `tests/unit/version-parity.test.ts` PASS
- [x] CHANGELOG EN/JA latest entries describe the target release — `CHANGELOG.md` and `CHANGELOG-ja.md` both lead with `## [v3.2.3] - 2026-12-18`
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — Verified consistent (`README.md` source sections unchanged in v3.2.3)
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — Verified clean across all git-tracked diffs (`src/`, `tests/`, `docs/`, `CHANGELOG*.md`, `README*.md`)

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — Exited with code 0 (`css/tailwind.css` built cleanly in 780ms)
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — Exited with code 0 (zero diff)

## Automated Tests
- [x] `npm test` passes all tests — `Test Files 52 passed (52)` / `Tests 543 passed (543)` (raw vitest log; coverage Stmts 99.36%, Branch 96.36%, Funcs 100%, Lines 99.87%)
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — Browser smoke completed with `BROWSER_DONE 48` (48/48 PASS, zero console errors)

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — Verified by browser smoke (`sim.run`, `sim.summary`)
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — Verified by browser smoke (`sim.summary`) and `tests/unit/summary.test.ts`
- [x] The total assets progression graph is rendered — Verified by browser smoke (`sim.assetChart`)
- [x] The downside focus toggle works (show only 50% or below) — Verified by browser smoke (`sim.downside`: `false -> true`)
- [x] "Save image" succeeds — Verified by browser smoke (`sim.saveImage`), visual capture (JA/EN 3:4 PNGs 2160x2880), and `tests/unit/save-image.test.ts`
- [x] "Post to X" generates the correct URL — Verified by browser smoke (`sim.shareX`), visual capture manifest (JA/EN CB ON/OFF), and `tests/unit/share-x.test.ts`
- [x] "Open another tab with the same conditions" works — Verified by browser smoke (`sim.openTab`)
- [x] "Copy analysis result URL link" works — Verified by browser smoke (`sim.copyUrl`) and `tests/unit/save-image.test.ts`

## Simulation Tab (New Risk Indicator Graphs)
- [x] The "Probability of continued period below initial total assets" graph is rendered correctly — Verified by browser smoke (`risk.below`) and `tests/integration/belowinit-charts.test.ts`
- [x] The "Probability of consecutive risk asset sell period when below initial total assets" graph is rendered correctly — Verified by browser smoke (`risk.sell`) and `tests/integration/belowinit-charts.test.ts`
- [x] The tooltip (ℹ️ icon) for the new graphs is displayed correctly in both Japanese and English — Verified by `tests/integration/belowinit-charts.test.ts` and `tests/unit/i18n.test.ts`
- [x] The X-axis and Y-axis labels for the new graphs are displayed in the correct units (years/%) — Verified by `tests/integration/belowinit-charts.test.ts` and `tests/unit/chart-helpers.test.ts`
- [x] The period and probability are displayed correctly when hovering the tooltip on the new graphs — Verified by `tests/integration/belowinit-charts.test.ts`
- [x] Confirm that the downside focus toggle does **not exist** on the new graphs (this is the intended specification) — Verified by browser smoke (`risk.noDownside`)
- [x] Language switching (Japanese ⇔ English) correctly switches the title, tooltip, and axis labels of the new graphs — Verified by browser smoke (`en.switch`, `en.noJa`) and `tests/integration/belowinit-charts.test.ts`

## Analysis Tab
- [x] Opening the Analysis tab displays the base scenario card — Verified by browser smoke (`an.base`) and `tests/integration/analysis-ui.test.ts`
- [x] Clicking a factor card selects/deselects it — Verified by browser smoke (`an.select`) and `tests/integration/analysis-ui.test.ts`
- [x] The number of selected factors and scenarios is updated correctly — Verified by browser smoke (`an.count`) and `tests/integration/analysis-ui.test.ts`
- [x] "Run Analysis" displays the comparison table — Verified by browser smoke (`an.run`) and `tests/integration/analysis-ui.test.ts`
- [x] The target table is displayed correctly — Verified by browser smoke (`an.target`) and `tests/integration/analysis-ui.test.ts` (including boundary equality and flat-segment tie-breaking)
- [x] Switching the evaluation metric updates the table and labels — Verified by browser smoke (`an.metric`) and `tests/integration/analysis-ui.test.ts`
- [x] Deselecting all factors displays "Please select a factor" — Verified by browser smoke (`an.empty`) and `tests/integration/analysis-ui.test.ts`
- [x] The "Edit conditions in Simulation tab" button switches tabs — Verified by browser smoke (`an.edit`) and `tests/integration/analysis-ui.test.ts`

## Comparison Tab
- [x] Opening the Comparison tab displays one scenario (in both Japanese and English) — Verified by browser smoke (`cmp.open`) and `tests/integration/comparison-ui.test.ts`
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — Verified by browser smoke (`cmp.add`, `cmp.dup`) and `tests/integration/comparison-ui.test.ts`
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — Verified by browser smoke (`cmp.cancelDel`) and `tests/integration/comparison-ui.test.ts`
- [x] The column order can be changed with the left/right move buttons — Verified by browser smoke (`cmp.move`) and `tests/integration/comparison-ui.test.ts`
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — Verified by browser smoke (`cmp.hint`)
- [x] The common seed and common path count can be changed — Verified by browser smoke (`cmp.common`)
- [x] An amber border pulse animation (`.clamp-feedback`) is displayed when an input value is clamped out of range — Verified by `css/style.css` (`@keyframes clamp-pulse` `#f59e0b` / `.clamp-feedback`) and `tests/integration/comparison-ui.test.ts`
- [x] After entering a numeric value, pressing Tab moves focus to the next field — Verified by `restoreActiveElement()` and `tests/integration/comparison-ui.test.ts`
- [x] "Run All" executes all scenarios sequentially — Verified by browser smoke (`cmp.runAllDone`) and `tests/unit/comparison-runner.test.ts`
- [x] All operation buttons are disabled during execution — Verified by `renderComparisonTab()` `isRunning` state and `tests/unit/comparison-runner.test.ts`
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — Verified by `renderComparisonTab()` `isRunning` disabled attributes
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — Verified by browser smoke (`cmp.runAllDone`) and `tests/unit/comparison-runner.test.ts`
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — Verified by browser smoke (`cmp.oku`)
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — Verified by browser smoke (`cmp.man`)
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — Verified by browser smoke (`cmp.bai`)
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — Verified by `tests/unit/comparison-ui.test.ts` and `tests/integration/comparison-ui.test.ts`
- [x] In English mode, "x" is displayed to the right of the replenishment pace — Verified by `tests/unit/comparison-ui.test.ts`
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — Verified by `tests/unit/comparison-ui.test.ts` (round-trip conversion)
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — Verified by `getLocalizedInputBounds()` in `tests/unit/comparison-ui.test.ts`
- [x] In English mode, the value is maintained even after editing targetAssetRatio — Verified by `tests/unit/comparison-ui.test.ts`
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — Verified by browser smoke (`mobile`: 390x844) and visual capture (`mobile375Ja`/`mobile375En`: `scrollWidth === clientWidth === 375`)
- [x] Confirm that the scroll position is maintained after the table is redrawn — Verified by `savedScrollLeft` restoration in `renderComparisonTab()`
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — Verified by `tabindex="0"` and `tests/unit/ui-helpers-tooltip.test.ts`
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — Verified by `tests/integration/comparison-ui.test.ts`
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — Verified by `tests/integration/comparison-ui.test.ts`
- [x] After editing a scenario name, the name on screen is immediately updated — Verified by browser smoke (`cmp.rename`)
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — Verified by `getActiveElementInfo()` / `restoreActiveElement()` in `src/comparison-ui.ts`
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — Verified by browser smoke (`cmp.rename`, `cmp.runAllDone`)
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — Verified by browser smoke (`cmp.selects`, `cmp.runAllDone`, `console.errors: none`) and `tests/integration/comparison-ui.test.ts` (including `log-t` + `auto` DF redraw on `volatility` change)
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — Verified by browser smoke (`an.base`, `an.edit`, `cmp.open`)
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — Verified by browser smoke (`sim.run`, `an.base`)
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — Verified by browser smoke (`console.ref`: no ReferenceError/getParams)
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — Verified by `tests/unit/i18n.test.ts`, `tests/unit/ui-helpers-lang-lock.test.ts`, and `tests/integration/init-dirty.test.ts`
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — Verified in `src/comparison-ui.ts` (`renderComparisonTab()`) and `tests/integration/comparison-ui.test.ts`
- [x] Circular import check: Confirm that no error such as `TypeError: getParams is not a function` occurs in the browser console — Verified by browser smoke (`console.ref`, `console.errors: none`) and `npm run build:client`

## Cross-Browser Verification
- [x] Normal operation in the latest version of Chrome — Verified via headless Chromium browser smoke (`BROWSER_DONE 48`, zero console errors)
- [x] Mobile display (responsive) is not broken — Verified by browser smoke (`mobile`: 390x844) and visual capture (`375px` JA/EN zero horizontal overflow)

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — Verified by browser smoke (`en.switch`)
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — Verified by browser smoke (`en.noJa`)
- [x] The currency display in the Simulation tab is displayed in the correct unit (M, K) — Verified by browser smoke (`en.units`: `cash input=100`) and `tests/unit/ui-helpers-currency.test.ts`
  - Example: Initial risk assets 1.0 億円 → `$1.0 M`
  - Example: Initial cash buffer 1,000 万円 → `$100 K`
- [x] The "Final Total Assets Median" on the summary card is displayed correctly such as `$X.X M` — Verified by `tests/unit/summary.test.ts` and `tests/unit/i18n.test.ts`
- [x] The base values of the factors "Initial Risk Assets" and "Initial Cash Buffer" in the Analysis tab are displayed in the correct USD unit — Verified by `tests/integration/analysis-ui.test.ts`
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — Verified by `tests/integration/analysis-ui.test.ts` and `css/style.css`
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — Verified by `tests/unit/ui-helpers-currency.test.ts` (`getPrecision()`)
- [x] The tooltip on the total assets graph displays the correct currency unit such as `$X.X M` — Verified by `tests/unit/chart-helpers.test.ts`
- [x] The currency display in the PNG generated by "Save image" conforms to English mode — Verified by visual capture (`07_share_png_en.png`, 2160x2880, zero overflow) and `tests/unit/save-image.test.ts`
- [x] The sharing functions "Post to X", "Copy URL", and "Open in new tab" work correctly in English mode as well — Verified by visual capture (`shareX.en_cb_on` / `en_cb_off`) and `tests/unit/share-x.test.ts`

## CLI Smoke Test

Note: `.github/` contains no release workflow; release preparation is operated manually.

- [x] `node dist/cli.js run <sample.json>` generates a full result JSON under `output/fire-sim/` and outputs a scalar summary to stdout — Verified by CLI smoke (`CREATED_FILES`, `CLI_SMOKE_ALL_OK`)
- [x] Scalar summary output matches specification (JSON fields `successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`) — Verified by CLI smoke (`SCALAR_FIELDS`) and `tests/integration/cli.test.ts`
- [x] Confirm that `output/` output files do **not** appear in `git status` (`output/` is gitignored) — Verified by CLI smoke (`GITIGNORE_OK`)
- [x] `node dist/cli.js run <file> --no-file` outputs summary to stdout without creating any output file — Verified by `tests/integration/cli.test.ts` and CLI smoke (`CLI_SMOKE_ALL_OK`)
- [x] `node dist/cli.js run <file> --stdout` outputs full result JSON directly to stdout — Verified by CLI smoke (`STDOUT_JSON_OK 329662`)
- [x] `node dist/cli.js run <file> --compact` outputs minified single-line JSON — Verified by CLI smoke (`COMPACT_OK`)
- [x] `node dist/cli.js run <file> --out output/custom/output.json` creates the directory automatically and writes the file — Verified by CLI smoke (`CUSTOM_OUT_OK`)

## Version Consistency & Exhaustive Search (Prevention of Missed Updates)

- [x] `package.json` version matches the target release version — `package.json` line 3: `"version": "3.2.3"`
- [x] `src/i18n.ts` `getAppVersion()` fallback return value matches target release version — `src/i18n.ts` line 645: `return '3.2.3';`
- [x] `src/cli.ts` `getPackageVersion()` fallback return value matches target release version — `src/cli.ts` line 30: `return '3.2.3';`
- [x] `index.html` all version occurrences match target release version: — All 5 occurrences verified via `git grep -n "3\.2\.3" -- index.html` and `tests/unit/version-parity.test.ts` PASS
  - [x] `<meta name="app-version">` — `index.html` line 8: `content="3.2.3"`
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — `index.html` line 72: `css/tailwind.css?v=3.2.3`
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — `index.html` line 73: `css/style.css?v=3.2.3`
  - [x] Modal / Footer version span `<span>vX.Y.Z</span>` — `index.html` line 1316: `<span>v3.2.3</span>`
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — `index.html` line 1519: `| v3.2.3</span>`
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version — Verified by `tests/unit/i18n.test.ts`
- [x] `docs.html` meta tag matches target release version — `docs.html` line 7: `<meta name="app-version" content="3.2.3">`
- [x] `docs/internal/style-guide.md` example query strings match target release version — `docs/internal/style-guide.md` line 32: `css/tailwind.css?v=3.2.3` and `css/style.css?v=3.2.3`
- [x] Run exhaustive workspace text search (searching for previous version string `vX.Y.Z-1`) to physically prove 0 missed occurrences across all source files — `git grep -n "3\.2\.2"` across `src/`, `index.html`, `docs.html`, `README*.md`, `docs/internal/style-guide.md`, `package.json` returned 0 matches
- [x] Run semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) to verify zero unapproved semver literals remain — Verified `3.2.3` only across version surfaces (`tests/unit/version-parity.test.ts` PASS; CDN pins verified by `verify-cdn-sri.mjs` 6/6)

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (`output/github_preview_readme_en.html` / `ja.html`) using official GitHub Markdown API or equivalent parser. — Generated cleanly via official GitHub Markdown API (`SUCCESS: Generated official GitHub HTML previews with Base Href!`)
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — Base href embedded and `docs/assets/readme/fire-simulator-overview.png` verified present
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — Links to `output/github_preview_readme_en.html` and `output/github_preview_readme_ja.html` provided in release gate report
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — Verified cleanly rendered (only `v3.2.3` current-release marker changed from `v3.2.2`)
