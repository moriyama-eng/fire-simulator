# Pre-Release Smoke Test Manual (v3.2.4)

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

- Target version: `v3.2.4` (PATCH)
- Working branch name: `release/v3.2.4`
- What changed in this release: Fixed Analysis tab target table lower-flat tie-break sign inversion (`src/analysis-ui.ts`), fixed `updateDfPanel()` `volatility = 0` display and stepper non-`NaN` fallback (`src/app/ui-helpers.ts`) plus integer-only rounding on `#simYearsNum` / `#simPathsNum` (`index.html`), added Inter `@font-face` / `.app-title` / sticky heading `scroll-margin-top` (`docs.html`) and 80ms hash-scroll timer generation guard (`src/docs-app.ts`), locked `#commonSeedToggle` while running and removed unused imports/properties (`src/comparison-ui.ts`), aligned `simYears` normalization before `clampExpenseChangeYear()` (`src/comparison-runner.ts`, `src/analysis-runner.ts`), added 11 regression tests (53 files / 554 cases), synced documentation (`analysis-methodology.md`, `parameter-reference.md`, `testing-guide.md`, `release-checklist.template.md`), and swept all 11 version surfaces to `3.2.4`.
- What did not change: Core mathematical calculation modules (`src/core/simulation.ts`, `src/core/random.ts`, `src/core/aggregation.ts`, `src/core/percentile.ts` — 0 bytes modified), CLI `list-factors` JSON schema, `index.html` boot-time `<head>` inline `<script>` and CSP SHA-256 hash, and `css/tailwind.css` (zero diff).

### Document-Impact Table

| Path | Impact this release |
|---|---|
| package.json / package-lock.json | Version 3.2.4 |
| README.md / README-ja.md | Current-release marker only (`v3.2.4`) |
| CHANGELOG.md / CHANGELOG-ja.md | New latest `v3.2.4` entry only |
| index.html | meta, CSS queries, footer, `#capFooterUrl`, `data-integer-only="true"` on `#simYearsNum` / `#simPathsNum` |
| docs.html | meta, Inter `@font-face` (`400/600/700/800`), `.app-title`, `#docs-content h1..h4` `scroll-margin-top: 72px` |
| docs/internal/style-guide.md | Example CSS query strings (`3.2.4`) |
| src/i18n.ts | `getAppVersion()` fallback version (`3.2.4`) |
| src/cli.ts | `getPackageVersion()` fallback version (`3.2.4`) |
| src/analysis-ui.ts | `updateTargetTableContent()` `factorValue`-ascending all-interval interpolation & tie-break fix |
| src/app/ui-helpers.ts | `updateDfPanel()` `safeNumber` non-negative clamp, shared `parseOrRestoreStepperValue()` |
| src/docs-app.ts | 80ms hash-scroll timer generation check (`reqId !== loadRequestId`) |
| src/comparison-ui.ts | `#commonSeedToggle` running-time lock + label styling, unused imports & `OutputRowDef` cleanup |
| src/comparison-runner.ts / src/analysis-runner.ts | `simYears` `Math.max(1, Math.round(safeNumber(...)))` before `clampExpenseChangeYear()` |
| docs/explanation/analysis-methodology.md | Synced `FACTOR_BOUNDS` clamping and updated target table interpolation algorithm |
| docs/reference/parameter-reference.md | Added clamp bounds for `expectedReturn`, `volatility`, `inflationRate`, `simYears`, `guardrailReduction`, `infVol` |
| docs/internal/testing-guide.md | Synced Section 1.1 (`factors.ts`, `ui-helpers.ts`) and live test counts (53 files / 554 cases) |
| docs/internal/release-checklist.template.md | Neutralized README preview output wording |
| tests/unit/ui-helpers-stepper.test.ts | New unit regression suite for `updateDfPanel()`, stepper non-`NaN` fallback, and integer-only `blur` rounding |
| tests/integration/analysis-ui.test.ts / comparison-ui.test.ts / tests/unit/docs-render.test.ts / comparison-runner.test.ts / analysis-runner.test.ts | Added regression tests for lower-flat interpolation, running toggle lock, 80ms timer generation guard, and `simYears` normalization |
| docs/internal/release-checklist.md | Overwritten from template; `v3.2.4` H1, scope, and verification records |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — `release/v3.2.4` checked out from `main` (`49b3fb6`)
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — PATCH `v3.2.4` (bug fixes, defensive guards, docs sync; no breaking changes or new features)
- [x] package.json version is the target release version — `package.json` `"version": "3.2.4"` verified (`version-parity.test.ts` PASS)
- [x] package-lock.json top-level version is the target release version — `package-lock.json` top-level `"version": "3.2.4"` verified
- [x] package-lock.json packages[""].version is the target release version — `package-lock.json` `packages[""].version` `"3.2.4"` verified
- [x] src/i18n.ts getAppVersion() fallback is the target release version — `src/i18n.ts` `getAppVersion()` returns `'3.2.4'`
- [x] src/cli.ts getPackageVersion() fallback is the target release version — `src/cli.ts` `getPackageVersion()` returns `'3.2.4'`
- [x] README.md current release marker is the target release version — `README.md` `**Current release: v3.2.4**` verified
- [x] README-ja.md current release marker is the target release version — `README-ja.md` `**現行リリース: v3.2.4**` verified
- [x] CHANGELOG.md latest entry is the target release heading — `CHANGELOG.md` latest heading `## [v3.2.4] - 2026-12-19` verified
- [x] CHANGELOG-ja.md latest entry is the target release heading — `CHANGELOG-ja.md` latest heading `## [v3.2.4] - 2026-12-19` verified

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — verified by `tests/unit/readme-parity.test.ts` (10/10 PASS)
- [x] Simulation Model contains exactly 7 concepts — verified by `tests/unit/readme-parity.test.ts` PASS
- [x] Features contains exactly 8 fixed items — verified by `tests/unit/readme-parity.test.ts` PASS
- [x] Privacy contains exactly 4 semantic sections — verified by `tests/unit/readme-parity.test.ts` PASS
- [x] Deliberate Scope contains exactly 3 intentional limitations — verified by `tests/unit/readme-parity.test.ts` PASS
- [x] Documentation Gateway contains all required destinations — verified by `tests/unit/readme-parity.test.ts` PASS
- [x] #currency-semantics anchor resolves — verified by `tests/unit/readme-parity.test.ts` and `tests/unit/doc-links-integrity.test.ts` PASS
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — asset verified present and non-empty by `scripts/assert-client-bundle.mjs`
- [x] Current release marker in both README files is the target release version — `v3.2.4` verified by `tests/unit/version-parity.test.ts` (11/11 PASS)
- [x] Disclaimer unchanged — verified zero diff in Disclaimer section
- [x] License unchanged — verified zero diff in License section

## Documentation Integrity
- [x] All README documentation links resolve — verified by `tests/unit/doc-links-integrity.test.ts` PASS
- [x] No forbidden obsolete documentation path is used by current README links — verified by `tests/unit/stale-paths.test.ts` PASS
- [x] testing-guide.md matches actual test structure — verified by `tests/unit/testing-guide-parity.test.ts` PASS (53 files / 554 cases)
- [x] cli-usage.md examples match current CLI implementation and default/fixed-rate conventions (`tests/unit/cli-docs-parity.test.ts` PASS) — verified by `tests/unit/cli-docs-parity.test.ts` (3/3 PASS)
- [x] No stale current-version marker remains — `git grep -n "3\.2\.3"` returned 0 matches across all executable, config, and active version surfaces
- [x] CHANGELOG EN/JA latest entries describe the target release — `CHANGELOG.md` and `CHANGELOG-ja.md` both contain `## [v3.2.4] - 2026-12-19`
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — no source section changes in `v3.2.4`; parity preserved
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — audited across full diff from `main`; zero internal tokens or local paths present

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — Tailwind CLI v3.4.17 built `css/tailwind.css` cleanly in 497ms
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — exit code 0 (zero diff)

## Automated Tests
- [x] `npm test` passes all tests — `Test Files 53 passed (53)` / `Tests 554 passed (554)`
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — CLI smoke (`CLI_SMOKE_ALL_OK`), subpath smoke (11/11 PASS), and browser smoke (`BROWSER_DONE 48`) all passed

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — verified by browser smoke `sim.run` PASS
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — verified by browser smoke `sim.summary` PASS
- [x] The total assets progression graph is rendered — verified by browser smoke `sim.assetChart` PASS
- [x] The downside focus toggle works (show only 50% or below) — verified by browser smoke `sim.downside` PASS
- [x] "Save image" succeeds — verified by browser smoke `sim.saveImage` PASS and 2160x2880 PNG capture
- [x] "Post to X" generates the correct URL — verified by browser smoke `sim.shareX` PASS
- [x] "Open another tab with the same conditions" works — verified by browser smoke `sim.openTab` PASS
- [x] "Copy analysis result URL link" works — verified by browser smoke `sim.copyUrl` PASS

## Simulation Tab (New Risk Indicator Graphs)
- [x] The "Probability of continued period below initial total assets" graph is rendered correctly — verified by browser smoke `risk.below` PASS
- [x] The "Probability of consecutive risk asset sell period when below initial total assets" graph is rendered correctly — verified by browser smoke `risk.sell` PASS
- [x] The tooltip (ℹ️ icon) for the new graphs is displayed correctly in both Japanese and English — verified by browser smoke and `tests/unit/ui-helpers-tooltip.test.ts` PASS
- [x] The X-axis and Y-axis labels for the new graphs are displayed in the correct units (years/%) — verified by `tests/integration/belowinit-charts.test.ts` PASS
- [x] The period and probability are displayed correctly when hovering the tooltip on the new graphs — verified by `tests/integration/belowinit-charts.test.ts` PASS
- [x] Confirm that the downside focus toggle does **not exist** on the new graphs (this is the intended specification) — verified by browser smoke `risk.noDownside` PASS
- [x] Language switching (Japanese ⇔ English) correctly switches the title, tooltip, and axis labels of the new graphs — verified by `tests/integration/belowinit-charts.test.ts` and browser smoke `en.switch` PASS

## Analysis Tab
- [x] Opening the Analysis tab displays the base scenario card — verified by browser smoke `an.base` PASS
- [x] Clicking a factor card selects/deselects it — verified by browser smoke `an.select` PASS
- [x] The number of selected factors and scenarios is updated correctly — verified by browser smoke `an.count` PASS
- [x] "Run Analysis" displays the comparison table — verified by browser smoke `an.run` PASS
- [x] The target table is displayed correctly — verified by browser smoke `an.target` PASS and `tests/integration/analysis-ui.test.ts` (18/18 PASS)
- [x] Switching the evaluation metric updates the table and labels — verified by browser smoke `an.metric` PASS
- [x] Deselecting all factors displays "Please select a factor" — verified by browser smoke `an.empty` PASS
- [x] The "Edit conditions in Simulation tab" button switches tabs — verified by browser smoke `an.edit` PASS

## Comparison Tab
- [x] Opening the Comparison tab displays one scenario (in both Japanese and English) — verified by browser smoke `cmp.open` PASS
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — verified by browser smoke `cmp.add` / `cmp.dup` PASS and `tests/integration/comparison-ui.test.ts` PASS
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — verified by browser smoke `cmp.cancelDel` PASS
- [x] The column order can be changed with the left/right move buttons — verified by browser smoke `cmp.move` PASS
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — verified by browser smoke `cmp.hint` PASS
- [x] The common seed and common path count can be changed — verified by browser smoke `cmp.common` PASS
- [x] An amber border pulse animation (`.clamp-feedback`) is displayed when an input value is clamped out of range — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] After entering a numeric value, pressing Tab moves focus to the next field — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] "Run All" executes all scenarios sequentially — verified by browser smoke `cmp.runAllDone` PASS
- [x] All operation buttons are disabled during execution — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — verified by `tests/integration/comparison-ui.test.ts` PASS (including `#commonSeedToggle` lock)
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — verified by browser smoke `cmp.runAllDone` PASS
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — verified by browser smoke `cmp.oku` PASS
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — verified by browser smoke `cmp.man` PASS
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — verified by browser smoke `cmp.bai` PASS
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] In English mode, "x" is displayed to the right of the replenishment pace — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — verified by `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — verified by `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, the value is maintained even after editing targetAssetRatio — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — verified by browser smoke `mobile` PASS
- [x] Confirm that the scroll position is maintained after the table is redrawn — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — verified by `tests/unit/ui-helpers-tooltip.test.ts` PASS
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] After editing a scenario name, the name on screen is immediately updated — verified by browser smoke `cmp.rename` PASS
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — verified by `tests/integration/comparison-ui.test.ts` PASS
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — verified by browser smoke `cmp.selects` and `console.errors none` PASS
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — verified by browser smoke tab transitions PASS
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — verified by browser smoke `an.base` PASS
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — verified by browser smoke `console.ref` PASS
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — verified by `tests/integration/init-dirty.test.ts` PASS
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — verified in `src/comparison-ui.ts` `renderComparisonTab()`
- [x] Circular import check: Confirm that no error such as `TypeError: getParams is not a function` occurs in the browser console — verified by browser smoke `console.ref` and `console.errors none` PASS

## Cross-Browser Verification
- [x] Normal operation in the latest version of Chrome — verified by headless Chromium smoke (`BROWSER_DONE 48`, `console.errors none`)
- [x] Mobile display (responsive) is not broken — verified by mobile viewport 390x844 smoke and 375px capture (`scrollWidth === clientWidth`)

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — verified by browser smoke `en.switch` PASS
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — verified by browser smoke `en.noJa` PASS
- [x] The currency display in the Simulation tab is displayed in the correct unit (M, K) — verified by browser smoke `en.units` PASS
  - Example: Initial risk assets 1.0 億円 → `$1.0 M`
  - Example: Initial cash buffer 1,000 万円 → `$100 K`
- [x] The "Final Total Assets Median" on the summary card is displayed correctly such as `$X.X M` — verified by EN desktop/mobile captures and `tests/unit/summary.test.ts` PASS
- [x] The base values of the factors "Initial Risk Assets" and "Initial Cash Buffer" in the Analysis tab are displayed in the correct USD unit — verified by `tests/integration/analysis-ui.test.ts` PASS
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — verified by `tests/integration/analysis-ui.test.ts` PASS
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — verified by `tests/unit/ui-helpers-currency.test.ts` and `tests/unit/ui-helpers-stepper.test.ts` PASS
- [x] The tooltip on the total assets graph displays the correct currency unit such as `$X.X M` — verified by `tests/unit/chart-helpers.test.ts` PASS
- [x] The currency display in the PNG generated by "Save image" conforms to English mode — verified by 2160x2880 EN share PNG capture and `tests/unit/save-image.test.ts` PASS
- [x] The sharing functions "Post to X", "Copy URL", and "Open in new tab" work correctly in English mode as well — verified by `tests/unit/share-x.test.ts` and browser smoke PASS

## CLI Smoke Test

Note: `.github/` contains no release workflow; release preparation is operated manually.

- [x] `node dist/cli.js run <sample.json>` generates a full result JSON under `output/fire-sim/` and outputs a scalar summary to stdout — verified by CLI smoke `CREATED_FILES` and `DEFAULT_STDOUT_HEAD` PASS
- [x] Scalar summary output matches specification (JSON fields `successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`) — verified by CLI smoke `SCALAR_FIELDS` (`successRate: 90.12`, `finalMedian: 477095552`, `targetAssetMaintainRate: 80.28`, `hasExecutionTime: false`)
- [x] Confirm that `output/` output files do **not** appear in `git status` (`output/` is gitignored) — verified by CLI smoke `GITIGNORE_OK`
- [x] `node dist/cli.js run <file> --no-file` outputs summary to stdout without creating any output file — verified by `tests/integration/cli.test.ts` and CLI smoke PASS
- [x] `node dist/cli.js run <file> --stdout` outputs full result JSON directly to stdout — verified by CLI smoke `STDOUT_JSON_OK 329662`
- [x] `node dist/cli.js run <file> --compact` outputs minified single-line JSON — verified by CLI smoke `COMPACT_OK`
- [x] `node dist/cli.js run <file> --out output/custom/output.json` creates the directory automatically and writes the file — verified by CLI smoke `CUSTOM_OUT_OK`

## Version Consistency & Exhaustive Search (Prevention of Missed Updates)

- [x] `package.json` version matches the target release version — `3.2.4` verified
- [x] `src/i18n.ts` `getAppVersion()` fallback return value matches target release version — `'3.2.4'` verified
- [x] `src/cli.ts` `getPackageVersion()` fallback return value matches target release version — `'3.2.4'` verified
- [x] `index.html` all version occurrences match target release version: — all 5 occurrences verified `3.2.4` (`version-parity.test.ts` PASS)
  - [x] `<meta name="app-version">` — `content="3.2.4"` verified
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — `css/tailwind.css?v=3.2.4` verified
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — `css/style.css?v=3.2.4` verified
  - [x] Modal / Footer version span `<span>vX.Y.Z</span>` — `<span>v3.2.4</span>` verified
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — `| v3.2.4</span>` verified
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version — verified by `tests/unit/version-parity.test.ts` PASS
- [x] `docs.html` meta tag matches target release version — `<meta name="app-version" content="3.2.4">` verified
- [x] `docs/internal/style-guide.md` example query strings match target release version — `css/tailwind.css?v=3.2.4` and `css/style.css?v=3.2.4` verified
- [x] Run exhaustive workspace text search (searching for previous version string `vX.Y.Z-1`) to physically prove 0 missed occurrences across all source files — `git grep -n "3\.2\.3"` returned 0 matches across executable/config/doc surfaces
- [x] Run semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) to verify zero unapproved semver literals remain — verified by `tests/unit/version-parity.test.ts` (11/11 PASS)

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (EN / JA) using official GitHub Markdown API or equivalent parser. — Preview HTMLs generated via official GitHub Markdown API (`SUCCESS: Generated official GitHub HTML previews with Base Href!`)
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — Base Href applied automatically by preview generator; asset verified present
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — Browser-accessible EN / JA preview links provided in release gate report
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — Official GitHub Markdown API render succeeded cleanly for both `README.md` and `README-ja.md`
