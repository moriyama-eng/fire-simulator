# Pre-Release Smoke Test Manual (v3.2.1)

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

- Target version: `v3.2.1` (SemVer PATCH)
- Working branch name: `release/v3.2.1`
- What changed in this release: 3-layer language-switch idempotency guard (`setupLangSwitcher`, `setLanguage`, `convertCurrencyInputs`), `<input type="number">` comma-free currency conversion & integer-only comma helper, shared non-finite-guarded monthly withdrawal formatters (`$0` unification across all surfaces, JA 1-decimal preservation across summary/Analysis/PNG/X), empty-input default restoration with `cashBufferToggle` sync & null-safe `min`/`max` parsing, symmetric pre-execution DOM clamping in `runMain()`, `WeakMap` `flashClampRing` timer concurrency fix, EN locale-safe currency fallbacks in `params.ts` & `params-accessor.ts`, defensive non-negative/integer guards in `simulation.ts` & `analysis-runner.ts`, `saveImage()` dirty guard, `#expenseChangeToggle` ARIA sync, Comparison tab EN `Change from (Year)` row refinement, 22 new tests (51 files / 515 tests), and public/internal documentation & 11-surface version parity.
- What did not change: Core mathematical simulation formulas and Common Random Numbers consumption order for normalized inputs (100% bit-identical to golden fixtures), `index.html` `<head>` boot-time inline script (CSP hash unchanged), README 3.0 structure and screenshot asset (`docs/assets/readme/fire-simulator-overview.png`), Tailwind CSS output (`css/tailwind.css` 0-byte diff).

### Document-Impact Table

| Path | Impact this release |
|---|---|
| package.json / package-lock.json | Version `3.2.1` (top-level and `packages[""]`) |
| README.md / README-ja.md | Current-release marker updated to `v3.2.1` only |
| CHANGELOG.md / CHANGELOG-ja.md | New latest `v3.2.1` entry added |
| index.html | Version `3.2.1` (meta, CSS queries, footer, `#capFooterUrl`) + `#expenseChangeToggle` `aria-controls`/`aria-expanded` |
| docs.html | Version `3.2.1` meta tag |
| docs/internal/style-guide.md | Example CSS query strings updated to `v=3.2.1` |
| src/i18n.ts | `getAppVersion()` fallback `3.2.1`, `setLanguage` `prevLang` guard, shared `formatMonthly*` helpers, `$0` tooltip, `comparison.expenseChangeYear` |
| src/cli.ts | `getPackageVersion()` fallback `3.2.1` |
| src/app/init.ts, src/app/ui-helpers.ts, src/app/actions.ts, src/app/summary.ts | Same-language click guard, comma-free number conversion & idempotency, `WeakMap` ring timers, unified blur/runMain clamping, `saveImage()` dirty guard & unified withdrawal formatting |
| src/core/params.ts, src/params-accessor.ts, src/core/simulation.ts, src/analysis-runner.ts, src/analysis-ui.ts, src/comparison-ui.ts | Locale-safe EN fallbacks, non-negative/integer defensive guards, JA 1-decimal Analysis base card, Comparison EN `Change from (Year)` row |
| tests/unit/* & tests/integration/* | Added 22 tests across 2 new files (`tests/unit/ui-helpers-expense-change.test.ts`, `tests/unit/save-image.test.ts`) and 13 existing suites (51 files / 515 tests) |
| docs/reference/metrics-glossary.md, docs/explanation/decision-timing.md, docs/reference/parameter-reference.md, docs/explanation/analysis-methodology.md, docs/guide/getting-started.md, docs/internal/testing-guide.md | Factor label sync, cash buffer replenishment scaling note, `simYears = 1` clamp note, OAT analysis note, Asset Settings note, live test counts & Section 1.1 map (51 files / 515 cases) |
| docs/internal/release-checklist.template.md | Fixed `getCliVersion()` typo to `getPackageVersion()` across all 3 occurrences |
| docs/internal/release-checklist.md | Overwritten from template; `v3.2.1` H1, scope, and verification records |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — `release/v3.2.1` branched from `main`
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — `3.2.1` PATCH (backward-compatible bug fixes, defensive guards, formatting parity, tests, and docs)
- [x] package.json version is the target release version — `"version": "3.2.1"` verified (`tests/unit/version-parity.test.ts` PASS)
- [x] package-lock.json top-level version is the target release version — `"version": "3.2.1"` verified (`tests/unit/version-parity.test.ts` PASS)
- [x] package-lock.json packages[""].version is the target release version — `"version": "3.2.1"` verified (`tests/unit/version-parity.test.ts` PASS)
- [x] src/i18n.ts getAppVersion() fallback is the target release version — `return '3.2.1'` verified (`tests/unit/i18n.test.ts` & `version-parity.test.ts` PASS)
- [x] src/cli.ts getPackageVersion() fallback is the target release version — `return '3.2.1'` verified (`tests/unit/version-parity.test.ts` PASS)
- [x] README.md current release marker is the target release version — `**Current release: v3.2.1**` verified
- [x] README-ja.md current release marker is the target release version — `**現行リリース: v3.2.1**` verified
- [x] CHANGELOG.md latest entry is the target release heading — `## [v3.2.1] - 2026-12-15` verified
- [x] CHANGELOG-ja.md latest entry is the target release heading — `## [v3.2.1] - 2026-12-15` verified

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — `tests/unit/readme-parity.test.ts` (10 tests) PASS
- [x] Simulation Model contains exactly 7 concepts — `tests/unit/readme-parity.test.ts` PASS
- [x] Features contains exactly 8 fixed items — `tests/unit/readme-parity.test.ts` PASS
- [x] Privacy contains exactly 4 semantic sections — `tests/unit/readme-parity.test.ts` PASS
- [x] Deliberate Scope contains exactly 3 intentional limitations — `tests/unit/readme-parity.test.ts` PASS
- [x] Documentation Gateway contains all required destinations — `tests/unit/readme-parity.test.ts` & `doc-links-integrity.test.ts` PASS
- [x] #currency-semantics anchor resolves — `tests/unit/readme-parity.test.ts` PASS
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — Exists on disk; intentionally retained unchanged for v3.2.1 PATCH (`tests/unit/readme-parity.test.ts` PASS)
- [x] Current release marker in both README files is the target release version — Both set to `v3.2.1` (`tests/unit/version-parity.test.ts` PASS)
- [x] Disclaimer unchanged — `tests/unit/readme-parity.test.ts` PASS
- [x] License unchanged — `tests/unit/readme-parity.test.ts` PASS

## Documentation Integrity
- [x] All README documentation links resolve — `tests/unit/doc-links-integrity.test.ts` PASS
- [x] No forbidden obsolete documentation path is used by current README links — `tests/unit/stale-paths.test.ts` (7 tests) PASS
- [x] testing-guide.md matches actual test structure — `tests/unit/testing-guide-parity.test.ts` PASS (51 files / 515 test cases synced)
- [x] cli-usage.md examples match current CLI implementation and default/fixed-rate conventions (`tests/unit/cli-docs-parity.test.ts` PASS) — `tests/unit/cli-docs-parity.test.ts` (3 tests) PASS
- [x] No stale current-version marker remains — Exhaustive workspace scan for `3.2.0` returned 0 hits outside historical changelogs/lockfile deps
- [x] CHANGELOG EN/JA latest entries describe the target release — Both `CHANGELOG.md` and `CHANGELOG-ja.md` updated for `v3.2.1`
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — `tests/unit/readme-parity.test.ts` PASS
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — `tests/unit/stale-paths.test.ts` PASS and git diff audited clean

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — Tailwind CLI built `css/tailwind.css` cleanly in 490ms
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — Exit code 0 (zero diff)

## Automated Tests
- [x] `npm test` passes all tests — `Test Files 51 passed (51)` / `Tests 515 passed (515)` via `npm run test:coverage` (Stmts 99.35%, Branch 96.1%, Funcs 100%, Lines 99.87%)
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — Browser smoke (`BROWSER_DONE 48`), CLI smoke, `scripts/verify-cdn-sri.mjs`, and `scripts/smoke-subpath-server.mjs` all PASS

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — `PASS sim.run` in browser smoke (`BROWSER_DONE 48`)
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — `PASS sim.summary` in browser smoke & `tests/unit/summary.test.ts` PASS
- [x] The total assets progression graph is rendered — `PASS sim.assetChart` in browser smoke
- [x] The downside focus toggle works (show only 50% or below) — `PASS sim.downside` in browser smoke
- [x] "Save image" succeeds — `PASS sim.saveImage` in browser smoke, 2160x2880 PNGs visually verified, and `tests/unit/save-image.test.ts` PASS
- [x] "Post to X" generates the correct URL — `PASS sim.shareX` in browser smoke & `tests/unit/share-x.test.ts` PASS
- [x] "Open another tab with the same conditions" works — `PASS sim.openTab` in browser smoke
- [x] "Copy analysis result URL link" works — `PASS sim.copyUrl` in browser smoke

## Simulation Tab (New Risk Indicator Graphs)
- [x] The "Probability of continued period below initial total assets" graph is rendered correctly — `PASS risk.below` in browser smoke & `tests/integration/belowinit-charts.test.ts` PASS
- [x] The "Probability of consecutive risk asset sell period when below initial total assets" graph is rendered correctly — `PASS risk.sell` in browser smoke & `tests/integration/belowinit-charts.test.ts` PASS
- [x] The tooltip (ℹ️ icon) for the new graphs is displayed correctly in both Japanese and English — Verified in browser smoke (`BROWSER_DONE 48`) & `tests/unit/i18n.test.ts` PASS
- [x] The X-axis and Y-axis labels for the new graphs are displayed in the correct units (years/%) — Verified in browser smoke & `tests/integration/belowinit-charts.test.ts` PASS
- [x] The period and probability are displayed correctly when hovering the tooltip on the new graphs — Verified in browser smoke & `tests/unit/chart-helpers.test.ts` PASS
- [x] Confirm that the downside focus toggle does **not exist** on the new graphs (this is the intended specification) — `PASS risk.noDownside` in browser smoke
- [x] Language switching (Japanese ⇔ English) correctly switches the title, tooltip, and axis labels of the new graphs — Verified in browser smoke (`BROWSER_DONE 48`)

## Analysis Tab
- [x] Opening the Analysis tab displays the base scenario card — `PASS an.base` in browser smoke & `tests/integration/analysis-ui.test.ts` PASS
- [x] Clicking a factor card selects/deselects it — `PASS an.select` in browser smoke & `tests/integration/analysis-ui.test.ts` PASS
- [x] The number of selected factors and scenarios is updated correctly — `PASS an.count` in browser smoke
- [x] "Run Analysis" displays the comparison table — `PASS an.run` in browser smoke
- [x] The target table is displayed correctly — `PASS an.target` in browser smoke
- [x] Switching the evaluation metric updates the table and labels — `PASS an.metric` in browser smoke
- [x] Deselecting all factors displays "Please select a factor" — `PASS an.empty` in browser smoke
- [x] The "Edit conditions in Simulation tab" button switches tabs — `PASS an.edit` in browser smoke

## Comparison Tab
- [x] Opening the Comparison tab displays one scenario (in both Japanese and English) — `PASS cmp.open` in browser smoke & `tests/integration/comparison-ui.test.ts` PASS
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — `PASS cmp.add`, `cmp.dup`, and `tests/integration/comparison-ui.test.ts` PASS
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — Verified in browser smoke & `tests/integration/comparison-ui.test.ts` PASS
- [x] The column order can be changed with the left/right move buttons — Verified in browser smoke & `tests/integration/comparison-ui.test.ts` PASS
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — `PASS cmp.hint` in browser smoke
- [x] The common seed and common path count can be changed — Verified in browser smoke & `tests/integration/comparison-ui.test.ts` PASS
- [x] A red border animation is displayed when an input value is clamped out of range — Verified in browser smoke & `tests/integration/comparison-ui.test.ts` PASS
- [x] After entering a numeric value, pressing Tab moves focus to the next field — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] "Run All" executes all scenarios sequentially — Verified in browser smoke & `tests/unit/comparison-runner.test.ts` PASS
- [x] All operation buttons are disabled during execution — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — Verified in browser smoke & `tests/unit/comparison-runner.test.ts` PASS
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] In English mode, "x" is displayed to the right of the replenishment pace — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — Verified in browser smoke & `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — Verified in browser smoke & `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, the value is maintained even after editing targetAssetRatio — Verified in browser smoke & `tests/unit/comparison-ui.test.ts` PASS
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] Confirm that the scroll position is maintained after the table is redrawn — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — Verified in `tests/integration/comparison-ui.test.ts` PASS
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — Verified in `tests/integration/comparison-ui.test.ts` PASS
- [x] After editing a scenario name, the name on screen is immediately updated — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — Verified in `tests/integration/comparison-ui.test.ts` PASS
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — Zero console/page errors in browser smoke (`BROWSER_DONE 48`)
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — Verified by 3-layer guard (`src/app/init.ts`, `src/i18n.ts`, `src/app/ui-helpers.ts`) and regression tests in `tests/integration/init-dirty.test.ts`, `tests/unit/i18n.test.ts`, and `tests/unit/ui-helpers-currency.test.ts` PASS
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] Circular import check: Confirm that no error such as `TypeError: getParams is not a function` occurs in the browser console — Zero console/page errors in browser smoke (`BROWSER_DONE 48`)

## Cross-Browser Verification
- [x] Normal operation in the latest version of Chrome — Headless Chromium Playwright browser smoke passed 48/48 checks (`BROWSER_DONE 48`) with zero console errors
- [x] Mobile display (responsive) is not broken — Mobile 375px JA/EN verified with `scrollWidth === clientWidth === 375` in UI visual capture

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — Verified in browser smoke (`BROWSER_DONE 48`) & `tests/unit/i18n.test.ts` PASS
- [x] The currency display in the Simulation tab is displayed in the correct unit (M, K) — Verified in browser smoke & `tests/unit/ui-helpers-currency.test.ts` PASS
  - Example: Initial risk assets 1.0 億円 → `$1.0 M`
  - Example: Initial cash buffer 1,000 万円 → `$100 K`
- [x] The "Final Total Assets Median" on the summary card is displayed correctly such as `$X.X M` — Visually verified (`$5.6 M`) in EN summary capture
- [x] The base values of the factors "Initial Risk Assets" and "Initial Cash Buffer" in the Analysis tab are displayed in the correct USD unit — Verified in browser smoke & `tests/integration/analysis-ui.test.ts` PASS
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — Verified in `tests/unit/ui-helpers-currency.test.ts` (including 4-decimal round-trip) PASS
- [x] The tooltip on the total assets graph displays the correct currency unit such as `$X.X M` — Verified in browser smoke (`BROWSER_DONE 48`)
- [x] The currency display in the PNG generated by "Save image" conforms to English mode — Visually verified (`$1M`, `$100K`, `$3K`, `$5.6M`) in 2160x2880 EN PNG & `tests/unit/save-image.test.ts` PASS
- [x] The sharing functions "Post to X", "Copy URL", and "Open in new tab" work correctly in English mode as well — Verified in browser smoke & `tests/unit/share-x.test.ts` PASS

## CLI Smoke Test

Note: `.github/` contains no release workflow; release preparation is operated manually.

- [x] `node dist/cli.js run <sample.json>` generates a full result JSON under `output/fire-sim/` and outputs a scalar summary to stdout — `CREATED_FILES [ 'run-2026-12-14T15-10-50-seed123456.json' ]` via CLI smoke
- [x] Scalar summary output matches specification (JSON fields `successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`) — `SCALAR_FIELDS { successRate: 90.12, finalMedian: 477095552, targetAssetMaintainRate: 80.28, hasExecutionTime: false }`
- [x] Confirm that `output/` output files do **not** appear in `git status` (`output/` is gitignored) — Verified `output/` absent from `git status -sb`
- [x] `node dist/cli.js run <file> --no-file` outputs summary to stdout without creating any output file — Verified in CLI smoke & `tests/integration/cli.test.ts` PASS
- [x] `node dist/cli.js run <file> --stdout` outputs full result JSON directly to stdout — `STDOUT_JSON_OK 329662` via CLI smoke
- [x] `node dist/cli.js run <file> --compact` outputs minified single-line JSON — `COMPACT_OK` via CLI smoke
- [x] `node dist/cli.js run <file> --out output/custom/output.json` creates the directory automatically and writes the file — `CUSTOM_OUT_OK` via CLI smoke

## Version Consistency & Exhaustive Search (Prevention of Missed Updates)

- [x] `package.json` version matches the target release version — `3.2.1` (`tests/unit/version-parity.test.ts` PASS)
- [x] `src/i18n.ts` `getAppVersion()` fallback return value matches target release version — `3.2.1` (`tests/unit/version-parity.test.ts` PASS)
- [x] `src/cli.ts` `getPackageVersion()` fallback return value matches target release version — `3.2.1` (`tests/unit/version-parity.test.ts` PASS)
- [x] `index.html` all version occurrences match target release version: — All 5 occurrences updated to `3.2.1` (`tests/unit/version-parity.test.ts` PASS)
  - [x] `<meta name="app-version">` — `content="3.2.1"`
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — `css/tailwind.css?v=3.2.1`
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — `css/style.css?v=3.2.1`
  - [x] Modal / Footer version span `<span>vX.Y.Z</span>` — `<span>v3.2.1</span>`
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — `| v3.2.1`
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version — `tests/unit/i18n.test.ts` PASS
- [x] `docs.html` meta tag matches target release version — `content="3.2.1"` (`tests/unit/version-parity.test.ts` PASS)
- [x] `docs/internal/style-guide.md` example query strings match target release version — `v=3.2.1` (`tests/unit/version-parity.test.ts` PASS)
- [x] Run exhaustive workspace text search (searching for previous version string `vX.Y.Z-1`) to physically prove 0 missed occurrences across all source files — Workspace scan for `3.2.0` returned 0 hits across active source/docs/HTML/README
- [x] Run semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) to verify zero unapproved semver literals remain — `tests/unit/version-parity.test.ts` (11 tests) PASS

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (`output/github_preview_readme_en.html` / `ja.html`) using official GitHub Markdown API or equivalent parser. — Generated `output/github_preview_readme_en.html` and `output/github_preview_readme_ja.html` cleanly
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — Verified `<base>` and `docs/assets/readme/fire-simulator-overview.png` resolution
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — Links to `output/github_preview_readme_en.html` and `output/github_preview_readme_ja.html` included in release preparation report
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — Verified via `tests/unit/readme-parity.test.ts` & generated HTML previews
