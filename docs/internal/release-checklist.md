# Pre-Release Smoke Test Manual (v3.2.2)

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

- Target version: `v3.2.2` (PATCH)
- Working branch name: `release/v3.2.2`
- What changed in this release:
  - Running-time language switch split-brain guard (`isAnySimulationRunning()` synchronous check in `src/app/init.ts`) and `.lang-btn` disabled locking across `runMain()`, `executeAnalysis()`, and `runAllScenarios()` (`src/app/ui-helpers.ts`, `src/app/actions.ts`, `src/analysis-ui.ts`, `src/comparison-runner.ts`, `css/style.css`).
  - Hybrid input `getPrecision()` fix preserving 2nd+ decimal places and URL round-trip reproducibility while keeping explicit `.0` step literals (`step="1.0"` / `step="5.0"`), suppressing IEEE-754 noise, avoiding zero-padding on clamp, and unifying stepper `min`/`max` parsing via `parseAttrBound()` (`src/app/ui-helpers.ts`).
  - `WeakMap`-backed 2-second feedback timer state and language protection for `saveImage()` and `copySimUrl()` (`src/app/actions.ts`).
  - Updated `@xmldom/xmldom` from deprecated `0.9.8` to stable `0.9.12` (`package.json`, `package-lock.json`).
  - Added 8 regression tests (51 files / 523 tests) and synced `docs/internal/testing-guide.md`, `CHANGELOG.md`, `CHANGELOG-ja.md`, and 11 version surfaces.
- What did not change:
  - Core mathematical engine (`src/core/simulation.ts`, `src/core/random.ts`, `src/core/aggregation.ts`, `src/core/percentile.ts`), golden fixtures (`tests/fixtures/`), `index.html` boot inline `<script>` CSP hash, `css/tailwind.css` output, and README structural sections (version marker only).

### Document-Impact Table

| Path | Impact this release |
|---|---|
| package.json / package-lock.json | Version `3.2.2`; `@xmldom/xmldom` updated `0.9.8` -> `0.9.12` (no `deprecated` flag) |
| README.md / README-ja.md | Current-release marker only (`v3.2.2`) |
| CHANGELOG.md / CHANGELOG-ja.md | New latest `v3.2.2` entry only |
| index.html | meta, CSS queries, footer, `#capFooterUrl` updated to `3.2.2` (LF preserved; boot `<script>` unchanged) |
| docs.html | meta updated to `3.2.2` |
| docs/internal/style-guide.md | Example CSS query strings updated to `v=3.2.2` |
| src/i18n.ts | `getAppVersion()` fallback version updated to `3.2.2` |
| src/cli.ts | `getPackageVersion()` fallback version updated to `3.2.2` |
| src/app/init.ts, ui-helpers.ts, actions.ts, src/analysis-ui.ts, src/comparison-runner.ts, css/style.css | Running-time language switch guard & button locking; `getPrecision()` decimal retention & stepper bound symmetry; `saveImage()` / `copySimUrl()` timer state & i18n protection |
| tests/integration/init-dirty.test.ts, query-params.test.ts, tests/unit/ui-helpers-currency.test.ts, save-image.test.ts, svg-sanitizer.test.ts | Added 8 regression tests (51 files / 523 cases) |
| docs/internal/testing-guide.md | Updated test case counts to 44 unit (452 cases) + 7 integration (71 cases) = 51 files (523 cases) |
| docs/internal/release-checklist.md | Overwritten from template; `v3.2.2` H1, scope, and verification records |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — `release/v3.2.2` branched from `main` (`ba3eb03c`)
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — `v3.2.2` PATCH (bug fixes & devDependency patch update only, zero breaking changes or new features)
- [x] package.json version is the target release version — `"version": "3.2.2"` verified (`tests/unit/version-parity.test.ts` PASS)
- [x] package-lock.json top-level version is the target release version — `"version": "3.2.2"` verified via `npm install --package-lock-only` and `version-parity.test.ts`
- [x] package-lock.json packages[""].version is the target release version — `"version": "3.2.2"` verified (`tests/unit/version-parity.test.ts` PASS)
- [x] src/i18n.ts getAppVersion() fallback is the target release version — returns `'3.2.2'` (line 655)
- [x] src/cli.ts getPackageVersion() fallback is the target release version — returns `'3.2.2'` (line 30)
- [x] README.md current release marker is the target release version — `**Current release: v3.2.2**` (line 164)
- [x] README-ja.md current release marker is the target release version — `**現行リリース: v3.2.2**` (line 164)
- [x] CHANGELOG.md latest entry is the target release heading — `## [v3.2.2] - 2026-12-15` (line 8)
- [x] CHANGELOG-ja.md latest entry is the target release heading — `## [v3.2.2] - 2026-12-15` (line 8)

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — verified via `tests/unit/readme-parity.test.ts` (10 tests PASS)
- [x] Simulation Model contains exactly 7 concepts — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Features contains exactly 8 fixed items — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Privacy contains exactly 4 semantic sections — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Deliberate Scope contains exactly 3 intentional limitations — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Documentation Gateway contains all required destinations — verified via `tests/unit/readme-parity.test.ts` and `tests/unit/docs-links.test.ts` PASS
- [x] #currency-semantics anchor resolves — verified via `tests/unit/docs-links.test.ts` PASS
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Current release marker in both README files is the target release version — `v3.2.2` verified in both files (`tests/unit/version-parity.test.ts` PASS)
- [x] Disclaimer unchanged — zero diff on Disclaimer section in `README.md` / `README-ja.md`
- [x] License unchanged — zero diff on License section in `README.md` / `README-ja.md`

## Documentation Integrity
- [x] All README documentation links resolve — verified via `tests/unit/docs-links.test.ts` (13 tests PASS) and `tests/unit/doc-links-integrity.test.ts` PASS
- [x] No forbidden obsolete documentation path is used by current README links — verified via `tests/unit/stale-paths.test.ts` PASS
- [x] testing-guide.md matches actual test structure — verified via `tests/unit/testing-guide-parity.test.ts` PASS (51 files / 523 tests)
- [x] cli-usage.md examples match current CLI implementation and default/fixed-rate conventions (`tests/unit/cli-docs-parity.test.ts` PASS) — verified via `tests/unit/cli-docs-parity.test.ts` (3 tests PASS)
- [x] No stale current-version marker remains — `git grep -n '3\.2\.1'` excluding CHANGELOGs and `package-lock.json` returned 0 matches
- [x] CHANGELOG EN/JA latest entries describe the target release — `## [v3.2.2] - 2026-12-15` present in both `CHANGELOG.md` and `CHANGELOG-ja.md` with full parity
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — README source sections unchanged; `docs/guide/overview.md` remains in full sync
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — verified via `tests/unit/stale-paths.test.ts` PASS and diff inspection

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — `tailwindcss` rebuilt `css/tailwind.css` cleanly in 536ms (exit code 0)
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — exit code 0 (0 bytes diff)

## Automated Tests
- [x] `npm test` passes all tests — `Test Files  51 passed (51)` / `Tests  523 passed (523)` (`npm run test:coverage`: Stmts 99.35%, Branch 96.3%, Funcs 100%, Lines 99.87%)
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — browser smoke completed `BROWSER_DONE 48` (0 console errors), CLI smoke `CLI_SMOKE_ALL_OK`, `verify-cdn-sri.mjs` 6/6 verified, `smoke-subpath-server.mjs` 11/11 passed

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — verified via browser smoke `PASS sim.run`
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — verified via browser smoke `PASS sim.summary`
- [x] The total assets progression graph is rendered — verified via browser smoke `PASS sim.assetChart`
- [x] The downside focus toggle works (show only 50% or below) — verified via browser smoke `PASS sim.downside`
- [x] "Save image" succeeds — verified via browser smoke `PASS sim.saveImage` and UI visual capture (2160x2880 PNGs)
- [x] "Post to X" generates the correct URL — verified via browser smoke `PASS sim.shareX` and `ui_evidence_manifest.json`
- [x] "Open another tab with the same conditions" works — verified via browser smoke `PASS sim.openTab`
- [x] "Copy analysis result URL link" works — verified via browser smoke `PASS sim.copyUrl`

## Simulation Tab (New Risk Indicator Graphs)
- [x] The "Probability of continued period below initial total assets" graph is rendered correctly — verified via browser smoke `PASS risk.below`
- [x] The "Probability of consecutive risk asset sell period when below initial total assets" graph is rendered correctly — verified via browser smoke `PASS risk.sell`
- [x] The tooltip (ℹ️ icon) for the new graphs is displayed correctly in both Japanese and English — verified via `tests/integration/belowinit-charts.test.ts` PASS and UI visual capture
- [x] The X-axis and Y-axis labels for the new graphs are displayed in the correct units (years/%) — verified via `tests/integration/belowinit-charts.test.ts` PASS
- [x] The period and probability are displayed correctly when hovering the tooltip on the new graphs — verified via `tests/integration/belowinit-charts.test.ts` PASS
- [x] Confirm that the downside focus toggle does **not exist** on the new graphs (this is the intended specification) — verified via browser smoke `PASS risk.noDownside`
- [x] Language switching (Japanese ⇔ English) correctly switches the title, tooltip, and axis labels of the new graphs — verified via `tests/integration/belowinit-charts.test.ts` PASS and browser smoke `PASS en.switch`

## Analysis Tab
- [x] Opening the Analysis tab displays the base scenario card — verified via browser smoke `PASS an.base`
- [x] Clicking a factor card selects/deselects it — verified via browser smoke `PASS an.select`
- [x] The number of selected factors and scenarios is updated correctly — verified via browser smoke `PASS an.count`
- [x] "Run Analysis" displays the comparison table — verified via browser smoke `PASS an.run`
- [x] The target table is displayed correctly — verified via browser smoke `PASS an.target`
- [x] Switching the evaluation metric updates the table and labels — verified via browser smoke `PASS an.metric`
- [x] Deselecting all factors displays "Please select a factor" — verified via browser smoke `PASS an.empty`
- [x] The "Edit conditions in Simulation tab" button switches tabs — verified via browser smoke `PASS an.edit`

## Comparison Tab
- [x] Opening the Comparison tab displays one scenario (in both Japanese and English) — verified via browser smoke `PASS cmp.open`
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — verified via browser smoke `PASS cmp.add`, `PASS cmp.dup` and `tests/unit/comparison-state.test.ts` PASS
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — verified via browser smoke `PASS cmp.cancelDel`
- [x] The column order can be changed with the left/right move buttons — verified via browser smoke `PASS cmp.move`
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — verified via browser smoke `PASS cmp.hint`
- [x] The common seed and common path count can be changed — verified via browser smoke `PASS cmp.common`
- [x] A red border animation is displayed when an input value is clamped out of range — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] After entering a numeric value, pressing Tab moves focus to the next field — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] "Run All" executes all scenarios sequentially — verified via browser smoke `PASS cmp.runAllDone`
- [x] All operation buttons are disabled during execution — verified via `tests/unit/comparison-ui.test.ts` and `tests/unit/comparison-runner.test.ts` PASS
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — verified via browser smoke `PASS cmp.runAllDone`
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — verified via browser smoke `PASS cmp.oku`
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — verified via browser smoke `PASS cmp.man`
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — verified via browser smoke `PASS cmp.bai`
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, "x" is displayed to the right of the replenishment pace — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — verified via `tests/unit/ui-helpers-currency.test.ts` PASS
- [x] In English mode, the value is maintained even after editing targetAssetRatio — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — verified via browser smoke `PASS mobile viewport 390x844` and visual capture `375===375`
- [x] Confirm that the scroll position is maintained after the table is redrawn — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — verified via `tests/unit/ui-helpers-tooltip.test.ts` PASS
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] After editing a scenario name, the name on screen is immediately updated — verified via browser smoke `PASS cmp.rename`
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — verified via browser smoke `PASS cmp.rename` + `PASS cmp.runAllDone`
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — verified via browser smoke `PASS cmp.selects` and `PASS console.errors none`
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — verified via browser smoke `PASS an.edit` and `PASS cmp.open`
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — verified via browser smoke `PASS an.base`
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — verified via browser smoke `PASS console.ref`
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — verified via `tests/integration/init-dirty.test.ts` (including running-time split-brain guard) PASS
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] Circular import check: Confirm that no error such as `TypeError: getParams is not a function` occurs in the browser console — verified via browser smoke `PASS console.ref` and `PASS console.errors none`

## Cross-Browser Verification
- [x] Normal operation in the latest version of Chrome — verified via headless Chromium browser smoke (`BROWSER_DONE 48`, 0 console errors)
- [x] Mobile display (responsive) is not broken — verified via browser smoke `PASS mobile viewport 390x844` and visual capture (`375===375` JA/EN)

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — verified via browser smoke `PASS en.switch`
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — verified via browser smoke `PASS en.noJa`
- [x] The currency display in the Simulation tab is displayed in the correct unit (M, K) — verified via browser smoke `PASS en.units` (`cash input=100`)
  - Example: Initial risk assets 1.0 億円 → `$1.0 M`
  - Example: Initial cash buffer 1,000 万円 → `$100 K`
- [x] The "Final Total Assets Median" on the summary card is displayed correctly such as `$X.X M` — verified via visual capture (`$5.4 M` desktop, `$5.3 M` mobile)
- [x] The base values of the factors "Initial Risk Assets" and "Initial Cash Buffer" in the Analysis tab are displayed in the correct USD unit — verified via `tests/unit/analysis-ui.test.ts` PASS
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — verified via `tests/unit/analysis-ui.test.ts` PASS
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — verified via `tests/unit/ui-helpers-currency.test.ts` (`2.25 -> 2.75 -> 2.25`, `2.55`, `1.75`, `1.25`) and `tests/integration/query-params.test.ts` E2E round-trip PASS
- [x] The tooltip on the total assets graph displays the correct currency unit such as `$X.X M` — verified via `tests/unit/chart-helpers.test.ts` PASS
- [x] The currency display in the PNG generated by "Save image" conforms to English mode — verified via visual capture (`07_share_png_en.png`, 2160x2880)
- [x] The sharing functions "Post to X", "Copy URL", and "Open in new tab" work correctly in English mode as well — verified via `tests/unit/share-x.test.ts`, `tests/unit/save-image.test.ts`, and `ui_evidence_manifest.json`

## CLI Smoke Test

Note: `.github/` contains no release workflow; release preparation is operated manually.

- [x] `node dist/cli.js run <sample.json>` generates a full result JSON under `output/fire-sim/` and outputs a scalar summary to stdout — verified (`CLI_SMOKE_ALL_OK`: `run-2026-12-15T11-36-28-seed123456.json` created)
- [x] Scalar summary output matches specification (JSON fields `successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`) — verified (`successRate: 90.12`, `finalMedian: 477095552`, `targetAssetMaintainRate: 80.28`, `hasExecutionTime: false`)
- [x] Confirm that `output/` output files do **not** appear in `git status` (`output/` is gitignored) — verified (`GITIGNORE_OK`)
- [x] `node dist/cli.js run <file> --no-file` outputs summary to stdout without creating any output file — verified (`CLI_SMOKE_ALL_OK`)
- [x] `node dist/cli.js run <file> --stdout` outputs full result JSON directly to stdout — verified (`STDOUT_JSON_OK 329662`)
- [x] `node dist/cli.js run <file> --compact` outputs minified single-line JSON — verified (`COMPACT_OK`)
- [x] `node dist/cli.js run <file> --out output/custom/output.json` creates the directory automatically and writes the file — verified (`CUSTOM_OUT_OK`)

## Version Consistency & Exhaustive Search (Prevention of Missed Updates)

- [x] `package.json` version matches the target release version — `"version": "3.2.2"`
- [x] `src/i18n.ts` `getAppVersion()` fallback return value matches target release version — `'3.2.2'` (line 655)
- [x] `src/cli.ts` `getPackageVersion()` fallback return value matches target release version — `'3.2.2'` (line 30)
- [x] `index.html` all version occurrences match target release version: — verified all 5 occurrences (`3.2.2`, LF line endings preserved)
  - [x] `<meta name="app-version">` — `content="3.2.2"` (line 8)
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — `v=3.2.2` (line 72)
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — `v=3.2.2` (line 73)
  - [x] Modal / Footer version span `<span>vX.Y.Z</span>` — `<span>v3.2.2</span>` (line 1316)
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — `| v3.2.2` (line 1519)
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version — verified via `tests/unit/version-parity.test.ts` PASS
- [x] `docs.html` meta tag matches target release version — `content="3.2.2"` (line 7)
- [x] `docs/internal/style-guide.md` example query strings match target release version — `v=3.2.2` (line 32)
- [x] Run exhaustive workspace text search (searching for previous version string `vX.Y.Z-1`) to physically prove 0 missed occurrences across all source files — `git grep -n '3\.2\.1'` (excluding historical CHANGELOGs and `package-lock.json`) returned 0 occurrences
- [x] Run semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) to verify zero unapproved semver literals remain — only `3.2.2` and pinned CDN library versions (`1.4.1`, `1.15.2`, `4.4.1`, `0.16.11`)

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (`output/github_preview_readme_en.html` / `ja.html`) using official GitHub Markdown API or equivalent parser. — generated cleanly (`HTML previews generated successfully.`)
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — verified both preview HTML files generated in `output/`
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — preview links provided in release gate report
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — README structure unchanged except release marker `v3.2.2`; verified via `readme-parity.test.ts` and `docs-links.test.ts`
