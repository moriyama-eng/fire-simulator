# Pre-Release Smoke Test Manual (v3.1.1)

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

- Target version: `v3.1.1` (Patch)
- Working branch name: `release/v3.1.1`
- What changed in this release: Fixed English `P10` mislabeling on `worst10ConsecutiveSell` and unified psychological load KPI labels across summary cards, 3:4 share PNGs (`index.html`, `text-[22px] whitespace-nowrap`), and X share text (`src/i18n.ts`) to match the probability distribution charts (`10% Prob` / `50% Prob` in EN; `発生確率10%` / `発生確率50%` on UI and `確率10%` / `確率50%` in PNG/X in JA); refreshed psychological load tooltips to reference exact chart titles and the bankruptcy continuation rule (also synced to `chart.uw.tooltip` and `index.html`); unified psychological load KPI cards (`src/app/summary.ts`) to `flex-col` with top-right aligned `ℹ️` triggers across desktop and mobile, clean mobile block header stacking (`flex-col sm:flex-row`), non-nested `<button type="button">` A11y structure (`z-10`, `focus-visible:ring-2`, localized `aria-label`), consistent basic KPI `ℹ️` tooltips (including empty state), `opacity-60` dirty dimming, `#summaryCardContainer`-scoped `[data-i18n]` updates, and `years` unit unification in `formatMonthsAsYears()`; added vertical flip/viewport clamping to `positionTooltip()` (`src/app/ui-helpers.ts`); unified JA/EN X share text with formal headers and ` | ` delimiters under a uniform `<= 260` weighted character limit (`tests/unit/share-x.test.ts`); added 5 unit tests (`tests/unit/summary.test.ts`, `tests/unit/ui-helpers-tooltip.test.ts`, total 47 files / 471 cases); and synced `metrics-glossary.md`, `headless-api.md`, `cli-usage.md`, `getting-started.md`, and `testing-guide.md`.
- What did not change: Core Monte Carlo simulation engine, random number generation, and aggregation math (`src/core/simulation.ts`, `src/core/random.ts`, `src/core/aggregation.ts`, `tests/fixtures/`).

### Document-Impact Table

| Path | Impact this release |
|---|---|
| package.json / package-lock.json | Version 3.1.1 |
| README.md / README-ja.md | Current-release marker only (`v3.1.1`) |
| CHANGELOG.md / CHANGELOG-ja.md | New latest `v3.1.1` entry only |
| index.html | meta, CSS queries, footer, `#capFooterUrl`, `chart.uw.tooltip` fallback, `capture.psych*` (`text-[22px] whitespace-nowrap`) |
| docs.html | meta (`3.1.1`) |
| docs/internal/style-guide.md | Example CSS query strings (`?v=3.1.1`) |
| src/i18n.ts | `getAppVersion()` fallback `3.1.1`, probability KPI labels, chart-linked tooltips, `summary.psych.jumpAria`, unified ` | ` X share templates |
| src/cli.ts | `getPackageVersion()` fallback `3.1.1` |
| src/app/summary.ts, src/app/ui-helpers.ts, css/tailwind.css | `flex-col` top-right `ℹ️` layout, non-nested A11y button, `years` unit unification, `opacity-60` dirty dim, scoped `data-i18n`, `positionTooltip()` vertical flip/clamp, Tailwind rebuild |
| docs/reference/metrics-glossary.md, docs/reference/headless-api.md, docs/guide/cli-usage.md, docs/guide/getting-started.md, docs/internal/testing-guide.md | Bankruptcy continuation & heuristic color note, `worst10ConsecutiveSell` API/CLI parity, Getting Started KPI sync, test counts (47 files / 471 cases) & Section 1.1 map |
| tests/unit/summary.test.ts, tests/unit/share-x.test.ts, tests/unit/ui-helpers-tooltip.test.ts | Updated assertions and added 5 new unit tests (47 files / 471 cases) |
| docs/internal/release-checklist.md | Overwritten from template; v3.1.1 H1, scope, and verification records |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — Verified on branch `release/v3.1.1`
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — Verified PATCH (`3.1.0` -> `3.1.1`: UI/copy bug fixes, A11y/layout polish, and docs parity with no breaking or core calculation changes)
- [x] package.json version is the target release version — Verified `"version": "3.1.1"`
- [x] package-lock.json top-level version is the target release version — Verified `"version": "3.1.1"`
- [x] package-lock.json packages[""].version is the target release version — Verified `"version": "3.1.1"`
- [x] src/i18n.ts getAppVersion() fallback is the target release version — Verified `'3.1.1'`
- [x] src/cli.ts getPackageVersion() fallback is the target release version — Verified `'3.1.1'`
- [x] README.md current release marker is the target release version — Verified `**Current release: v3.1.1**`
- [x] README-ja.md current release marker is the target release version — Verified `**現行リリース: v3.1.1**`
- [x] CHANGELOG.md latest entry is the target release heading — Verified `## [v3.1.1] - 2026-12-08`
- [x] CHANGELOG-ja.md latest entry is the target release heading — Verified `## [v3.1.1] - 2026-12-08`

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — Verified via `tests/unit/readme-parity.test.ts` (10/10 PASS)
- [x] Simulation Model contains exactly 7 concepts — Verified via `tests/unit/readme-parity.test.ts`
- [x] Features contains exactly 8 fixed items — Verified via `tests/unit/readme-parity.test.ts`
- [x] Privacy contains exactly 4 semantic sections — Verified via `tests/unit/readme-parity.test.ts`
- [x] Deliberate Scope contains exactly 3 intentional limitations — Verified via `tests/unit/readme-parity.test.ts`
- [x] Documentation Gateway contains all required destinations — Verified via `tests/unit/readme-parity.test.ts` and `docs-links.test.ts`
- [x] #currency-semantics anchor resolves — Verified via `tests/unit/readme-parity.test.ts`
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — Verified via `tests/unit/readme-parity.test.ts`
- [x] Current release marker in both README files is the target release version — Verified `v3.1.1` via `tests/unit/version-parity.test.ts` (11/11 PASS)
- [x] Disclaimer unchanged — Verified unchanged
- [x] License unchanged — Verified unchanged

## Documentation Integrity
- [x] All README documentation links resolve — Verified via `tests/unit/docs-links.test.ts` (13/13 PASS)
- [x] No forbidden obsolete documentation path is used by current README links — Verified via `tests/unit/docs-links.test.ts`
- [x] testing-guide.md matches actual test structure — Verified via `tests/unit/testing-guide-parity.test.ts` (47 files / 471 cases, Section 1.1 map)
- [x] cli-usage.md examples match current CLI implementation — Verified `worst10ConsecutiveSell` added to scalar summary example and verified against `p7_cli_smoke.mjs`
- [x] No stale current-version marker remains — Verified `git grep "3\.1\.0"` returned 0 matches outside historical entries and `version-parity.test.ts` passed
- [x] CHANGELOG EN/JA latest entries describe the target release — Verified `## [v3.1.1] - 2026-12-08` in both `CHANGELOG.md` and `CHANGELOG-ja.md`
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — Verified consistent (Overview/Psychological Load/Privacy/Deliberate Scope/Disclaimer unchanged)
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — Verified 0 occurrences across git-tracked diff

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — Verified exit code 0 via `npm run build`
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — Verified exit code 0 with zero diff after `npm run build`

## Automated Tests
- [x] `npm test` passes all tests — Verified `Test Files 47 passed (47)` / `Tests 471 passed (471)`
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — Verified `BROWSER_DONE 48` (0 console errors) and `CLI_SMOKE_ALL_OK`

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — Verified via browser smoke (`PASS sim.run`)
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — Verified via browser smoke (`PASS sim.summary`)
- [x] The total assets progression graph is rendered — Verified via browser smoke (`PASS sim.assetChart`)
- [x] The downside focus toggle works (show only 50% or below) — Verified via browser smoke (`PASS sim.downside toggled false -> true`)
- [x] "Save image" succeeds — Verified via browser smoke (`PASS sim.saveImage` + 2160x2880 PNG captures JA/EN/CB OFF)
- [x] "Post to X" generates the correct URL — Verified via browser smoke (`PASS sim.shareX` + manifest URL/text verification)
- [x] "Open another tab with the same conditions" works — Verified via browser smoke (`PASS sim.openTab`)
- [x] "Copy analysis result URL link" works — Verified via browser smoke (`PASS sim.copyUrl`)

## Simulation Tab (New Risk Indicator Graphs)
- [x] The "Probability of continued period below initial total assets" graph is rendered correctly — Verified via browser smoke (`PASS risk.below`)
- [x] The "Probability of consecutive risk asset sell period when below initial total assets" graph is rendered correctly — Verified via browser smoke (`PASS risk.sell`)
- [x] The tooltip (ℹ️ icon) for the new graphs is displayed correctly in both Japanese and English — Verified via `tests/unit/i18n.test.ts` and browser smoke
- [x] The X-axis and Y-axis labels for the new graphs are displayed in the correct units (years/%) — Verified via `tests/integration/belowinit-charts.test.ts` and browser smoke
- [x] The period and probability are displayed correctly when hovering the tooltip on the new graphs — Verified via `tests/integration/belowinit-charts.test.ts`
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
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — Verified via browser smoke (`PASS cmp.add`, `PASS cmp.dup`) and `comparison-ui.test.ts`
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — Verified via browser smoke (`PASS cmp.cancelDel`)
- [x] The column order can be changed with the left/right move buttons — Verified via browser smoke (`PASS cmp.move`)
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — Verified via browser smoke (`PASS cmp.hint`)
- [x] The common seed and common path count can be changed — Verified via browser smoke (`PASS cmp.common`)
- [x] A red border animation is displayed when an input value is clamped out of range — Verified via `tests/integration/comparison-ui.test.ts`
- [x] After entering a numeric value, pressing Tab moves focus to the next field — Verified via `tests/integration/comparison-ui.test.ts`
- [x] "Run All" executes all scenarios sequentially — Verified via browser smoke (`PASS cmp.runAllDone`)
- [x] All operation buttons are disabled during execution — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — Verified via `tests/integration/comparison-ui.test.ts`
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — Verified via browser smoke (`PASS cmp.runAllDone`)
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — Verified via browser smoke (`PASS cmp.oku`)
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — Verified via browser smoke (`PASS cmp.man`)
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — Verified via browser smoke (`PASS cmp.bai`)
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — Verified via browser smoke (`PASS en.units`) and `comparison-ui.test.ts`
- [x] In English mode, "x" is displayed to the right of the replenishment pace — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — Verified via `tests/unit/ui-helpers-currency.test.ts`
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — Verified via `tests/unit/ui-helpers-currency.test.ts`
- [x] In English mode, the value is maintained even after editing targetAssetRatio — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — Verified via browser smoke (`PASS mobile viewport 390x844`)
- [x] Confirm that the scroll position is maintained after the table is redrawn — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — Verified via `tests/unit/summary.test.ts` and `tests/unit/ui-helpers-tooltip.test.ts`
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — Verified via `tests/integration/comparison-ui.test.ts`
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — Verified via `tests/integration/comparison-ui.test.ts`
- [x] After editing a scenario name, the name on screen is immediately updated — Verified via browser smoke (`PASS cmp.rename`)
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — Verified via `tests/integration/comparison-ui.test.ts`
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — Verified via browser smoke (`PASS cmp.selects`, `PASS console.errors none`)
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — Verified via browser smoke (`PASS an.edit`, `PASS cmp.open`)
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — Verified via browser smoke (`PASS an.base`)
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — Verified via browser smoke (`PASS console.ref`, `PASS console.errors none`)
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — Verified via `tests/integration/init-dirty.test.ts`
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Circular import check: Confirm that no error such as `TypeError: getParams is not a function` occurs in the browser console — Verified via browser smoke (`PASS console.ref`, `PASS console.errors none`)

## Cross-Browser Verification
- [x] Normal operation in the latest version of Chrome — Verified via Playwright headless Chromium (`BROWSER_DONE 48`, 0 console errors)
- [x] Mobile display (responsive) is not broken — Verified via browser smoke (`PASS mobile viewport 390x844`) and 375px visual capture (`scrollWidth 375 === clientWidth 375` in JA & EN)

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — Verified via browser smoke (`PASS en.switch`)
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — Verified via browser smoke (`PASS en.noJa`)
- [x] The currency display in the Simulation tab is displayed in the correct unit (M, K) — Verified via browser smoke (`PASS en.units`) and `02_desktop_en_summary.png`
  - Example: Initial risk assets 1.0 億円 → `$1.0 M`
  - Example: Initial cash buffer 1,000 万円 → `$100 K`
- [x] The "Final Total Assets Median" on the summary card is displayed correctly such as `$X.X M` — Verified via `02_desktop_en_summary.png` and `tests/unit/summary.test.ts`
- [x] The base values of the factors "Initial Risk Assets" and "Initial Cash Buffer" in the Analysis tab are displayed in the correct USD unit — Verified via `tests/integration/analysis-ui.test.ts`
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — Verified via `tests/integration/analysis-ui.test.ts`
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — Verified via `tests/unit/ui-helpers-currency.test.ts`
- [x] The tooltip on the total assets graph displays the correct currency unit such as `$X.X M` — Verified via `tests/unit/chart-helpers.test.ts`
- [x] The currency display in the PNG generated by "Save image" conforms to English mode — Verified via `07_share_png_en.png` (2160x2880, `$1M`, `$100K`, `$3K`, `years`, `v3.1.1`)
- [x] The sharing functions "Post to X", "Copy URL", and "Open in new tab" work correctly in English mode as well — Verified via browser smoke (`PASS sim.shareX`, `PASS sim.copyUrl`, `PASS sim.openTab`) and `tests/unit/share-x.test.ts`

## CLI Smoke Test

Note: `.github/` contains no release workflow; release preparation is operated manually.

- [x] `node dist/cli.js run <sample.json>` generates a full result JSON under `output/fire-sim/` and outputs a scalar summary to stdout — Verified `CREATED_FILES [ 'run-2026-12-07T15-50-14-seed123456.json' ]` via CLI smoke
- [x] Scalar summary output matches specification (JSON fields `successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`) — Verified `successRate: 90.12`, `finalMedian: 477095552`, `worst10ConsecutiveSell: 256`, `targetAssetMaintainRate: 80.28`
- [x] Confirm that `output/` output files do **not** appear in `git status` (`output/` is gitignored) — Verified `GITIGNORE_OK`
- [x] `node dist/cli.js run <file> --no-file` outputs summary to stdout without creating any output file — Verified `CLI_SMOKE_ALL_OK`
- [x] `node dist/cli.js run <file> --stdout` outputs full result JSON directly to stdout — Verified `STDOUT_JSON_OK 329559`
- [x] `node dist/cli.js run <file> --compact` outputs minified single-line JSON — Verified `COMPACT_OK`
- [x] `node dist/cli.js run <file> --out output/custom/output.json` creates the directory automatically and writes the file — Verified `CUSTOM_OUT_OK`

## Version Consistency & Exhaustive Search (Prevention of Missed Updates)

- [x] `package.json` version matches the target release version — Verified `3.1.1`
- [x] `src/i18n.ts` `getAppVersion()` fallback return value matches target release version — Verified `3.1.1`
- [x] `src/cli.ts` `getPackageVersion()` fallback return value matches target release version — Verified `3.1.1`
- [x] `index.html` all version occurrences match target release version: — Verified all 5 occurrences updated to `3.1.1`
  - [x] `<meta name="app-version">` — Verified `3.1.1`
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — Verified `?v=3.1.1`
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — Verified `?v=3.1.1`
  - [x] Modal / Footer version span `<span>vX.Y.Z</span>` — Verified `<span>v3.1.1</span>`
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — Verified `| v3.1.1`
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version — Verified via `tests/unit/version-parity.test.ts` and `07_share_png_en.png`
- [x] `docs.html` meta tag matches target release version — Verified `3.1.1`
- [x] `docs/internal/style-guide.md` example query strings match target release version — Verified `?v=3.1.1`
- [x] Run exhaustive workspace text search (searching for previous version string `vX.Y.Z-1`) to physically prove 0 missed occurrences across all source files — Verified `git grep "3\.1\.0"` returned 0 hits outside historical changelog entries
- [x] Run semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) to verify zero unapproved semver literals remain — Verified via `tests/unit/version-parity.test.ts` (11/11 PASS)

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (`output/github_preview_readme_en.html` / `ja.html`) using official GitHub Markdown API or equivalent parser. — Verified `HTML previews generated successfully.`
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — Verified via `generate_previews.py`
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — Provided in release gate completion report
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — Verified via `generate_previews.py` and `docs-links.test.ts`
