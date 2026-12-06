# Pre-Release Smoke Test Manual (v3.1.0)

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

- Target version: `v3.1.0` (MINOR from `v3.0.4`)
- Working branch name: `release/v3.1.0`
- What changed in this release: Added `worst10ConsecutiveSell` (90th-percentile worst consecutive loss-sell period in months) to `AggregatedMetrics`, `aggregateResultsProduction()` (non-destructive `quickselectSafe` with `0` fallback), CLI default scalar summary JSON (`src/cli.ts`), and `docs/reference/metrics-glossary.md`; added Psychological Load KPI block (Max Drawdown P10, Max Underwater Median, Loss-Sell Streak P10) to the summary card (`src/app/summary.ts`) with WCAG AA threshold colors, mobile-first DOM order, smooth-scroll navigation to CCDF charts with keyboard support, isolated `32x32px` accessible `ℹ️` tooltips (`stopPropagation`), zero-CLS empty state, and `opacity-75` dirty dimming; redesigned `#captureContainer` (`index.html`, `css/style.css`, `src/app/actions.ts`) to 3:4 (`1080x1440`, `scale: 2` -> `2160x2880`) with a 2-tier 3-column results grid, dynamic threshold color reset, canvas font floors, and an accessible save-to-share toast (`role="status" aria-live="polite"`); redesigned standalone EN/JA `share.x.template` (`src/i18n.ts`, `buildXShareText()`) within 240 X weighted characters (`>= 40`-weight margin); fixed Cash Buffer OFF display inconsistency in `saveImage()` and `shareToX()`; and added 10 new unit tests plus CLI summary coverage and `docs/internal/testing-guide.md` parity (46 files / 466 cases).
- What did not change: Core simulation mathematical formulas, PRNG sequence, and frozen golden fixtures (`reference-results.json`, `headless-reference-results.json`, `reference-belowinit-results.json`) remain 100% bit-for-bit identical.

### Document-Impact Table

| Path | Impact this release |
|---|---|
| package.json / package-lock.json | Version 3.1.0 |
| README.md / README-ja.md | Current-release marker v3.1.0 |
| CHANGELOG.md / CHANGELOG-ja.md | New latest v3.1.0 entry |
| index.html | meta, CSS queries, footer, `#capFooterUrl` to 3.1.0; redesigned `#captureContainer` to 3:4 (`1080x1440`) with 2-tier 3-column results grid |
| docs.html | meta to 3.1.0 |
| docs/internal/style-guide.md | Example CSS query strings to 3.1.0 |
| src/i18n.ts | `getAppVersion()` fallback 3.1.0; added EN/JA psychological KPI, capture, toast, and CB OFF keys; redesigned `share.x.template` |
| src/cli.ts | `getPackageVersion()` fallback 3.1.0; added `worst10ConsecutiveSell` to default stdout scalar summary JSON |
| src/types/simulation.d.ts, src/core/aggregation.ts, src/app/summary.ts, src/app/actions.ts | Added `worst10ConsecutiveSell`, summary card psychological KPIs & mobile-first UX, 3:4 PNG capture & toast, `buildXShareText()`, CB OFF fix |
| css/style.css, css/tailwind.css | `#captureContainer` 1440px height & heading rules, `.save-toast` styles, rebuilt Tailwind CSS |
| docs/reference/metrics-glossary.md, docs/internal/testing-guide.md | Documented `worst10ConsecutiveSell`; updated test counts (46 files / 466 cases) and Section 1.1 module map |
| tests/ | Added 10 unit tests (`aggregation.test.ts`, `summary.test.ts`, `share-x.test.ts`), CLI summary key check (`cli.test.ts`), fixture type alignment (`analysis-fixtures.ts`, `belowinit-charts.test.ts`) |
| docs/internal/release-checklist.md | Overwritten from template; v3.1.0 H1, scope, and verification records |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — Verified on `release/v3.1.0` separated from `main`
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — Verified MINOR (`3.0.4` -> `3.1.0`), backward-compatible feature additions and CB OFF bug fix
- [x] package.json version is the target release version — Verified `"version": "3.1.0"` via `version-parity.test.ts`
- [x] package-lock.json top-level version is the target release version — Verified `3.1.0` via `version-parity.test.ts`
- [x] package-lock.json packages[""].version is the target release version — Verified `3.1.0` via `version-parity.test.ts`
- [x] src/i18n.ts getAppVersion() fallback is the target release version — Verified `'3.1.0'` via `version-parity.test.ts`
- [x] src/cli.ts getCliVersion() fallback is the target release version — Verified `'3.1.0'` via `version-parity.test.ts`
- [x] README.md current release marker is the target release version — Verified `**Current release: v3.1.0**` via `version-parity.test.ts`
- [x] README-ja.md current release marker is the target release version — Verified `**現行リリース: v3.1.0**` via `version-parity.test.ts`
- [x] CHANGELOG.md latest entry is the target release heading — Verified `## [v3.1.0] - 2026-12-06` via `version-parity.test.ts`
- [x] CHANGELOG-ja.md latest entry is the target release heading — Verified `## [v3.1.0] - 2026-12-06` via `version-parity.test.ts`

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — Verified via `tests/unit/readme-parity.test.ts` (10/10 PASS)
- [x] Simulation Model contains exactly 7 concepts — Verified via `tests/unit/readme-parity.test.ts`
- [x] Features contains exactly 8 fixed items — Verified via `tests/unit/readme-parity.test.ts`
- [x] Privacy contains exactly 4 semantic sections — Verified via `tests/unit/readme-parity.test.ts`
- [x] Deliberate Scope contains exactly 3 intentional limitations — Verified via `tests/unit/readme-parity.test.ts`
- [x] Documentation Gateway contains all required destinations — Verified via `tests/unit/readme-parity.test.ts`
- [x] #currency-semantics anchor resolves — Verified via `tests/unit/readme-parity.test.ts`
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — Verified via `tests/unit/readme-parity.test.ts`
- [x] Current release marker in both README files is the target release version — Verified `v3.1.0` in both files via `version-parity.test.ts`
- [x] Disclaimer unchanged — Verified unchanged in `README.md` and `README-ja.md`
- [x] License unchanged — Verified unchanged in `README.md` and `README-ja.md`

## Documentation Integrity
- [x] All README documentation links resolve — Verified via `tests/unit/doc-links-integrity.test.ts` (1/1 PASS)
- [x] No forbidden obsolete documentation path is used by current README links — Verified via `tests/unit/stale-paths.test.ts` and `doc-links-integrity.test.ts`
- [x] testing-guide.md matches actual test structure — Verified via `tests/unit/testing-guide-parity.test.ts` (46 files / 466 cases, 100% parity)
- [x] cli-usage.md examples match current CLI implementation — Verified via `tests/integration/cli.test.ts` and automated CLI smoke suite (`CLI_SMOKE_ALL_OK`)
- [x] No stale current-version marker remains — Verified 0 occurrences of `3.0.4` in executable sources and `version-parity.test.ts` (11/11 PASS)
- [x] CHANGELOG EN/JA latest entries describe the target release — Verified `v3.1.0` EN/JA parity
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — Verified all mirrored sections remain consistent with `README.md`
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — Verified zero leaked internal workflow identifiers or local scratch paths in tracked files

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — Verified exit code 0 (Tailwind CLI v3.4.17 minified output)
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — Verified clean rebuild and zero diff after freeze commit

## Automated Tests
- [x] `npm test` passes all tests — `Test Files 46 passed (46)` / `Tests 466 passed (466)` via `vitest run --coverage --maxWorkers=2` (Stmts 99.32%, Branch 96.42%, Funcs 100%, Lines 99.86%)
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — Verified `BROWSER_DONE 48` (48/48 checks PASS, zero console errors) and `CLI_SMOKE_ALL_OK`

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — Verified via browser smoke (`PASS sim.run`)
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — Verified via browser smoke (`PASS sim.summary`) and desktop/mobile screenshots including new psychological load KPIs
- [x] The total assets progression graph is rendered — Verified via browser smoke (`PASS sim.assetChart`)
- [x] The downside focus toggle works (show only 50% or below) — Verified via browser smoke (`PASS sim.downside toggled false -> true`)
- [x] "Save image" succeeds — Verified via browser smoke (`PASS sim.saveImage`) and real PNG downloads (`2160x2880`, 0.91–1.26 MB, JA/EN/CB OFF) plus save toast
- [x] "Post to X" generates the correct URL — Verified via browser smoke (`PASS sim.shareX`) and `tests/unit/share-x.test.ts` (4/4 PASS)
- [x] "Open another tab with the same conditions" works — Verified via browser smoke (`PASS sim.openTab`)
- [x] "Copy analysis result URL link" works — Verified via browser smoke (`PASS sim.copyUrl`)

## Simulation Tab (New Risk Indicator Graphs)
- [x] The "Probability of continued period below initial total assets" graph is rendered correctly — Verified via browser smoke (`PASS risk.below`) and `belowinit-charts.test.ts`
- [x] The "Probability of consecutive risk asset sell period when below initial total assets" graph is rendered correctly — Verified via browser smoke (`PASS risk.sell`) and `belowinit-charts.test.ts`
- [x] The tooltip (ℹ️ icon) for the new graphs is displayed correctly in both Japanese and English — Verified via `belowinit-charts.test.ts` and `i18n.test.ts`
- [x] The X-axis and Y-axis labels for the new graphs are displayed in the correct units (years/%) — Verified via `belowinit-charts.test.ts` and `chart-helpers.test.ts`
- [x] The period and probability are displayed correctly when hovering the tooltip on the new graphs — Verified via `belowinit-charts.test.ts` and `chart-helpers.test.ts`
- [x] Confirm that the downside focus toggle does **not exist** on the new graphs (this is the intended specification) — Verified via browser smoke (`PASS risk.noDownside`)
- [x] Language switching (Japanese ⇔ English) correctly switches the title, tooltip, and axis labels of the new graphs — Verified via browser smoke (`PASS en.switch`, `PASS en.noJa`) and `i18n.test.ts`

## Analysis Tab
- [x] Opening the Analysis tab displays the base scenario card — Verified via browser smoke (`PASS an.base`)
- [x] Clicking a factor card selects/deselects it — Verified via browser smoke (`PASS an.select`)
- [x] The number of selected factors and scenarios is updated correctly — Verified via browser smoke (`PASS an.count`)
- [x] "Run Analysis" displays the comparison table — Verified via browser smoke (`PASS an.run`)
- [x] The target table is displayed correctly — Verified via browser smoke (`PASS an.target`)
- [x] Switching the evaluation metric updates the table and labels — Verified via browser smoke (`PASS an.metric`)
- [x] Deselecting all factors displays "Please select a factor" — Verified via browser smoke (`PASS an.empty`)
- [x] The "Edit conditions in Simulation tab" button switches tabs — Verified via browser smoke (`PASS an.edit`)

## Comparison Tab
- [x] Opening the Comparison tab displays one scenario (in both Japanese and English) — Verified via browser smoke (`PASS cmp.open`)
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — Verified via browser smoke (`PASS cmp.add`, `PASS cmp.dup`) and `comparison-state.test.ts`
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — Verified via browser smoke (`PASS cmp.cancelDel`)
- [x] The column order can be changed with the left/right move buttons — Verified via browser smoke (`PASS cmp.move`)
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — Verified via browser smoke (`PASS cmp.hint`)
- [x] The common seed and common path count can be changed — Verified via browser smoke (`PASS cmp.common`)
- [x] A red border animation is displayed when an input value is clamped out of range — Verified via `tests/integration/comparison-ui.test.ts`
- [x] After entering a numeric value, pressing Tab moves focus to the next field — Verified via `tests/integration/comparison-ui.test.ts`
- [x] "Run All" executes all scenarios sequentially — Verified via browser smoke (`PASS cmp.runAllDone`)
- [x] All operation buttons are disabled during execution — Verified via `tests/unit/comparison-runner.test.ts`
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — Verified via `tests/unit/comparison-runner.test.ts`
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — Verified via browser smoke (`PASS cmp.runAllDone`) and `comparison-runner.test.ts`
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — Verified via browser smoke (`PASS cmp.oku`)
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — Verified via browser smoke (`PASS cmp.man`)
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — Verified via browser smoke (`PASS cmp.bai`)
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — Verified via browser smoke (`PASS en.units`) and `ui-helpers-currency.test.ts`
- [x] In English mode, "x" is displayed to the right of the replenishment pace — Verified via `tests/unit/i18n.test.ts` and `comparison-ui.test.ts`
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — Verified via `tests/unit/ui-helpers-currency.test.ts`
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — Verified via `tests/unit/ui-helpers-currency.test.ts`
- [x] In English mode, the value is maintained even after editing targetAssetRatio — Verified via `tests/unit/comparison-ui.test.ts`
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — Verified via browser smoke (`PASS mobile viewport 390x844`) and CSS sticky rules
- [x] Confirm that the scroll position is maintained after the table is redrawn — Verified via `tests/unit/comparison-ui.test.ts`
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — Verified via `tabindex="0"` and `aria-label` in `index.html` and `src/app/summary.ts`
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — Verified via `tests/unit/comparison-ui.test.ts`
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — Verified via `tests/unit/comparison-ui.test.ts`
- [x] After editing a scenario name, the name on screen is immediately updated — Verified via browser smoke (`PASS cmp.rename`)
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — Verified via `tests/unit/comparison-ui.test.ts`
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — Verified via `tests/unit/comparison-ui.test.ts`
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — Verified via browser smoke (`PASS cmp.selects`, `PASS console.errors none`)
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — Verified via browser smoke (`PASS an.edit`, `PASS cmp.open`) and `ui-state.test.ts`
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — Verified via browser smoke (`PASS an.base`)
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — Verified via browser smoke (`PASS console.ref`, `PASS console.errors none`)
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — Verified via `tests/integration/init-dirty.test.ts`
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — Verified via `tests/unit/comparison-ui.test.ts`
- [x] Circular import check: Confirm that no error such as `TypeError: getParams is not a function` occurs in the browser console — Verified via browser smoke (`PASS console.ref`, `PASS console.errors none`)

## Cross-Browser Verification
- [x] Normal operation in the latest version of Chrome — Verified via Playwright Chromium headless smoke (`BROWSER_DONE 48`, zero console errors) and real screenshot inspection
- [x] Mobile display (responsive) is not broken — Verified at 390x844 (`PASS mobile viewport 390x844`) and 375x812 JA/EN screenshots (`scrollWidth === clientWidth === 375`)

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — Verified via browser smoke (`PASS en.switch`)
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — Verified via browser smoke (`PASS en.noJa`) and EN screenshots
- [x] The currency display in the Simulation tab is displayed in the correct unit (M, K) — Verified via browser smoke (`PASS en.units`) and EN screenshots
  - Example: Initial risk assets 1.0 億円 → `$1.0 M`
  - Example: Initial cash buffer 1,000 万円 → `$100 K`
- [x] The "Final Total Assets Median" on the summary card is displayed correctly such as `$X.X M` — Verified via EN desktop/mobile screenshots (`$5.4 M`)
- [x] The base values of the factors "Initial Risk Assets" and "Initial Cash Buffer" in the Analysis tab are displayed in the correct USD unit — Verified via `tests/integration/analysis-ui.test.ts`
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — Verified via `css/style.css` `.target-table` rules and `analysis-ui.test.ts`
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — Verified via `tests/unit/ui-helpers-currency.test.ts`
- [x] The tooltip on the total assets graph displays the correct currency unit such as `$X.X M` — Verified via `tests/unit/chart-helpers.test.ts`
- [x] The currency display in the PNG generated by "Save image" conforms to English mode — Verified via real downloaded EN 3:4 PNG (`2160x2880`, 1.26 MB, `$1M`, `$100K`, `$3K`, `$5.3M`, zero clipping)
- [x] The sharing functions "Post to X", "Copy URL", and "Open in new tab" work correctly in English mode as well — Verified via browser smoke and `tests/unit/share-x.test.ts`

## CLI Smoke Test

Note: `.github/` contains no release workflow; release preparation is operated manually.

- [x] `node dist/cli.js run <sample.json>` generates a full result JSON under `output/fire-sim/` and outputs a scalar summary to stdout — Verified via CLI smoke (`CLI_SMOKE_ALL_OK`)
- [x] Scalar summary output matches specification (JSON fields `successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`) — Verified `successRate: 90.12`, `finalMedian: 477095552`, `worst10ConsecutiveSell: 256`, `targetAssetMaintainRate: 80.28`
- [x] Confirm that `output/` output files do **not** appear in `git status` (`output/` is gitignored) — Verified via CLI smoke (`GITIGNORE_OK`)
- [x] `node dist/cli.js run <file> --no-file` outputs summary to stdout without creating any output file — Verified via `tests/integration/cli.test.ts` and CLI smoke
- [x] `node dist/cli.js run <file> --stdout` outputs full result JSON directly to stdout — Verified via CLI smoke (`STDOUT_JSON_OK 329559`)
- [x] `node dist/cli.js run <file> --compact` outputs minified single-line JSON — Verified via CLI smoke (`COMPACT_OK`)
- [x] `node dist/cli.js run <file> --out output/custom/output.json` creates the directory automatically and writes the file — Verified via CLI smoke (`CUSTOM_OUT_OK`)

## Version Consistency & Exhaustive Search (Prevention of Missed Updates)

- [x] `package.json` version matches the target release version — Verified `3.1.0` via `version-parity.test.ts`
- [x] `src/i18n.ts` `getAppVersion()` fallback return value matches target release version — Verified `'3.1.0'` via `version-parity.test.ts`
- [x] `src/cli.ts` `getCliVersion()` fallback return value matches target release version — Verified `'3.1.0'` via `version-parity.test.ts`
- [x] `index.html` all version occurrences match target release version: — Verified all 4 surfaces via `version-parity.test.ts`
  - [x] `<meta name="app-version">` — Verified `3.1.0`
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — Verified `?v=3.1.0`
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — Verified `?v=3.1.0`
  - [x] Modal / Footer version span `<span>vX.Y.Z</span>` — Verified `<span>v3.1.0</span>`
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — Verified `| v3.1.0`
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version — Verified via `tests/unit/i18n.test.ts` and downloaded PNGs
- [x] `docs.html` meta tag matches target release version — Verified `3.1.0` via `version-parity.test.ts`
- [x] `docs/internal/style-guide.md` example query strings match target release version — Verified `?v=3.1.0` via `version-parity.test.ts`
- [x] Run exhaustive workspace text search (searching for previous version string `vX.Y.Z-1`) to physically prove 0 missed occurrences across all source files — Verified 0 occurrences of `3.0.4` across `src/`, `index.html`, `docs.html`, `dist/cli.js`
- [x] Run semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) to verify zero unapproved semver literals remain — Verified `SEMVER_SCAN_DONE` with zero residual `3.0.4`

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (`output/github_preview_readme_en.html` / `ja.html`) using official GitHub Markdown API or equivalent parser. — Verified via `generate_previews.py` (`HTML previews generated successfully.`)
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — Verified asset path `docs/assets/readme/fire-simulator-overview.png` via `readme-parity.test.ts`
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — Provided in handover report alongside full UI & 3:4 PNG visual evidence artifact
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — Verified via `generate_previews.py` and `tests/unit/readme-parity.test.ts` (10/10 PASS)
