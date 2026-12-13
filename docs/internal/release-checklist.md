# Pre-Release Smoke Test Manual (v3.2.0)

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

- Target version: `3.2.0` (SemVer MINOR: backward-compatible new feature)
- Working branch name: `release/v3.2.0`
- What changed in this release: Added single-step scheduled monthly withdrawal change (`expenseChangeToggle`, `expenseChangeYear`, `postChangeMonthlyExpense`, 1-indexed start year `2..simYears`, default `16`, initial real purchasing power basis) across the simulation engine, Headless API/CLI (25 -> 28 parameters), progressive-disclosure Simulation UI with unified clamping/rose ring feedback, Analysis and Comparison tabs, URL sharing, 3:4 share PNG, and X share text, plus 22 new unit/integration tests (including `tests/unit/cli-docs-parity.test.ts`) and synchronized documentation.
- What did not change: Existing RNG consumption order (Common Random Numbers), bit-for-bit mathematical fidelity when `expenseChangeToggle` is OFF (`v3.1.1` golden parity), chart aggregation logic (`src/core/aggregation.ts`, `src/app/charts.ts`), and README 3.0 structural contract.

### Document-Impact Table

| Path | Impact this release |
|---|---|
| package.json / package-lock.json | Version `3.2.0` (top-level and `packages[""]`) |
| README.md / README-ja.md | Current-release marker (`v3.2.0`) and scheduled monthly withdrawal change note |
| CHANGELOG.md / CHANGELOG-ja.md | New latest `v3.2.0` entry |
| index.html | meta, CSS queries, footer, `#capFooterUrl`, progressive-disclosure `#expenseChangePanel` |
| docs.html | meta (`3.2.0`) |
| docs/internal/style-guide.md | Example CSS query strings (`3.2.0`) |
| docs/explanation/decision-timing.md | Monthly switch boundary note (`t > Math.max(1, expenseChangeYear - 1) * 12`) |
| docs/reference/parameter-reference.md | Updated parameter count (`28`) and 3 new scheduled withdrawal parameters |
| docs/reference/headless-api.md | Added 3 new parameters to headless API table |
| docs/guide/cli-usage.md | Synced `params` JSON example to 28 keys and USD scheduled withdrawal example (`3000` -> `2000`) |
| docs/internal/testing-guide.md | Synced test file/case counts (`49` files / `493` tests) and new test suites |
| docs/internal/release-checklist.template.md | Added `cli-docs-parity.test.ts` default/fixed-rate check to `cli-usage.md` gate item |
| src/i18n.ts | `getAppVersion()` fallback `3.2.0`, scheduled withdrawal UI/tooltip/summary/PNG/X keys |
| src/cli.ts | `getCliVersion()` fallback `3.2.0` |
| src/types/params.d.ts, src/core/{params,headless-params,simulation,url}.ts, src/params-accessor.ts, src/app/{init,ui-helpers,actions,summary}.ts, src/analysis-*.ts, src/comparison-*.ts | Scheduled monthly withdrawal change implementation across engine, UI, URL sharing, PNG/X share, Analysis, and Comparison tabs |
| css/tailwind.css | Rebuilt via `npm run build:css` for new utility classes |
| tests/unit/{simulation-expense-change,cli-docs-parity,params,params-accessor,headless,url,summary,share-x,ui-helpers-currency}.test.ts, tests/integration/comparison-ui.test.ts, tests/helpers/comparison-fixtures.ts | Added 22 unit/integration regression tests (49 files / 493 cases) |
| docs/internal/release-checklist.md | Overwritten from template; `v3.2.0` H1, scope, and verification records |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — Checked out on `release/v3.2.0` branched from `main`
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — `3.2.0` (MINOR: backward-compatible new scheduled withdrawal change feature)
- [x] package.json version is the target release version — Verified `"version": "3.2.0"`
- [x] package-lock.json top-level version is the target release version — Verified `"version": "3.2.0"`
- [x] package-lock.json packages[""].version is the target release version — Verified `packages[""].version === "3.2.0"`
- [x] src/i18n.ts getAppVersion() fallback is the target release version — Verified `'3.2.0'` at `src/i18n.ts:653`
- [x] src/cli.ts getCliVersion() fallback is the target release version — Verified `'3.2.0'` at `src/cli.ts:30`
- [x] README.md current release marker is the target release version — Verified `v3.2.0` (`tests/unit/version-parity.test.ts` PASS)
- [x] README-ja.md current release marker is the target release version — Verified `v3.2.0` (`tests/unit/version-parity.test.ts` PASS)
- [x] CHANGELOG.md latest entry is the target release heading — Verified `## [v3.2.0] - 2026-12-13`
- [x] CHANGELOG-ja.md latest entry is the target release heading — Verified `## [v3.2.0] - 2026-12-13`

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — Verified via `tests/unit/readme-parity.test.ts` (10 tests PASS)
- [x] Simulation Model contains exactly 7 concepts — Verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Features contains exactly 8 fixed items — Verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Privacy contains exactly 4 semantic sections — Verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Deliberate Scope contains exactly 3 intentional limitations — Verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Documentation Gateway contains all required destinations — Verified via `tests/unit/readme-parity.test.ts` PASS
- [x] #currency-semantics anchor resolves — Verified via `tests/unit/doc-links-integrity.test.ts` PASS
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — Verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Current release marker in both README files is the target release version — Verified `v3.2.0` via `tests/unit/version-parity.test.ts` PASS
- [x] Disclaimer unchanged — Verified via `git diff main -- README.md README-ja.md`
- [x] License unchanged — Verified via `git diff main -- README.md README-ja.md`

## Documentation Integrity
- [x] All README documentation links resolve — Verified via `tests/unit/doc-links-integrity.test.ts` PASS
- [x] No forbidden obsolete documentation path is used by current README links — Verified via `tests/unit/doc-links-integrity.test.ts` PASS
- [x] testing-guide.md matches actual test structure — Verified via `tests/unit/testing-guide-parity.test.ts` PASS (`49` files / `493` tests)
- [x] cli-usage.md examples match current CLI implementation and default/fixed-rate conventions (`tests/unit/cli-docs-parity.test.ts` PASS) — Verified 28-key `params` snapshot and JPY/USD default examples via `tests/unit/cli-docs-parity.test.ts` PASS (3 tests)
- [x] No stale current-version marker remains — Verified 0 occurrences of `3.1.1` across source/config/README/style-guide files
- [x] CHANGELOG EN/JA latest entries describe the target release — Verified `## [v3.2.0] - 2026-12-13` in both `CHANGELOG.md` and `CHANGELOG-ja.md`
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — Verified source sections unchanged in `README.md` and consistent with `docs/guide/overview.md`
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — Verified `LEAK_COUNT=0` across `git diff main`

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — Executed cleanly (`Done in 467ms`)
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — Passed (`CSS_EXIT=0`)

## Automated Tests
- [x] `npm test` passes all tests — `Test Files 49 passed (49)` / `Tests 493 passed (493)`
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — Browser smoke `BROWSER_DONE 48` (0 console errors) and CLI smoke `CLI_SMOKE_ALL_OK`

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — Verified via browser smoke (`PASS sim.run`)
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — Verified via browser smoke (`PASS sim.summary`)
- [x] The total assets progression graph is rendered — Verified via browser smoke (`PASS sim.assetChart`)
- [x] The downside focus toggle works (show only 50% or below) — Verified via browser smoke (`PASS sim.downside toggled false -> true`)
- [x] "Save image" succeeds — Verified via browser smoke (`PASS sim.saveImage`) and Playwright download verification for JA/EN scheduled ON/OFF PNGs
- [x] "Post to X" generates the correct URL — Verified via browser smoke (`PASS sim.shareX`) and `tests/unit/share-x.test.ts` (`<= 260` weight)
- [x] "Open another tab with the same conditions" works — Verified via browser smoke (`PASS sim.openTab`)
- [x] "Copy analysis result URL link" works — Verified via browser smoke (`PASS sim.copyUrl`)

## Simulation Tab (New Risk Indicator Graphs)
- [x] The "Probability of continued period below initial total assets" graph is rendered correctly — Verified via browser smoke (`PASS risk.below`)
- [x] The "Probability of consecutive risk asset sell period when below initial total assets" graph is rendered correctly — Verified via browser smoke (`PASS risk.sell`)
- [x] The tooltip (ℹ️ icon) for the new graphs is displayed correctly in both Japanese and English — Verified via `tests/unit/ui-helpers-tooltip.test.ts` and browser visual verification
- [x] The X-axis and Y-axis labels for the new graphs are displayed in the correct units (years/%) — Verified via `tests/unit/belowinit-charts.test.ts` and browser smoke
- [x] The period and probability are displayed correctly when hovering the tooltip on the new graphs — Verified via `tests/unit/belowinit-charts.test.ts`
- [x] Confirm that the downside focus toggle does **not exist** on the new graphs (this is the intended specification) — Verified via browser smoke (`PASS risk.noDownside`)
- [x] Language switching (Japanese ⇔ English) correctly switches the title, tooltip, and axis labels of the new graphs — Verified via browser smoke (`PASS en.switch`, `PASS en.noJa no CJK leftovers in sim tab text sample`)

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
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — Verified via browser smoke (`PASS cmp.add`, `PASS cmp.dup`) and `tests/integration/comparison-ui.test.ts`
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — Verified via browser smoke (`PASS cmp.cancelDel`)
- [x] The column order can be changed with the left/right move buttons — Verified via browser smoke (`PASS cmp.move`)
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — Verified via browser smoke (`PASS cmp.hint`)
- [x] The common seed and common path count can be changed — Verified via browser smoke (`PASS cmp.common seed 4242 paths 5000`)
- [x] A red border animation is displayed when an input value is clamped out of range — Verified via `tests/integration/comparison-ui.test.ts` (`.clamp-feedback` / rose clamp ring)
- [x] After entering a numeric value, pressing Tab moves focus to the next field — Verified via `tests/integration/comparison-ui.test.ts`
- [x] "Run All" executes all scenarios sequentially — Verified via browser smoke (`PASS cmp.runAllDone run-all completed successfully across 3 scenario card(s)`)
- [x] All operation buttons are disabled during execution — Verified via browser smoke (`cmp.runAllDone`) and `tests/integration/comparison-ui.test.ts`
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — Verified via browser smoke (`#commonPathsInput` disabled check during run-all)
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — Verified via browser smoke (`PASS cmp.runAllDone`)
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — Verified via browser smoke (`PASS cmp.oku`)
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — Verified via browser smoke (`PASS cmp.man`)
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — Verified via browser smoke (`PASS cmp.bai`)
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — Verified via `tests/unit/comparison-ui.test.ts` and `tests/integration/comparison-ui.test.ts`
- [x] In English mode, "x" is displayed to the right of the replenishment pace — Verified via `tests/unit/comparison-ui.test.ts`
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — Verified via `tests/unit/ui-helpers-currency.test.ts` and `tests/integration/comparison-ui.test.ts`
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — Verified via `tests/unit/ui-helpers-currency.test.ts` and `tests/unit/comparison-ui.test.ts`
- [x] In English mode, the value is maintained even after editing targetAssetRatio — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — Verified via browser smoke (`PASS mobile viewport 390x844`)
- [x] Confirm that the scroll position is maintained after the table is redrawn — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — Verified via `tests/unit/ui-helpers-tooltip.test.ts`
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — Verified via `tests/integration/comparison-ui.test.ts`
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — Verified via `tests/integration/comparison-ui.test.ts`
- [x] After editing a scenario name, the name on screen is immediately updated — Verified via browser smoke (`PASS cmp.rename`)
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — Verified via `tests/integration/comparison-ui.test.ts`
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — Verified via browser smoke (`PASS cmp.selects`, `PASS console.errors none`)
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — Verified via browser smoke tab transitions
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — Verified via browser smoke (`PASS an.base FIRE成功率 94.0% 最終総資産 中央値 5.2億円`)
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — Verified via browser smoke (`PASS console.ref no ReferenceError/getParams`)
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — Verified via `src/app/init.ts` re-entry guard and browser smoke (`PASS console.errors none`)
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — Verified via `tests/integration/comparison-ui.test.ts`
- [x] Circular import check: Confirm that no error such as `TypeError: getParams is not a function` occurs in the browser console — Verified via browser smoke (`PASS console.ref no ReferenceError/getParams`)

## Cross-Browser Verification
- [x] Normal operation in the latest version of Chrome — Verified via Playwright Chromium headless browser smoke (`BROWSER_DONE 48`, 0 console errors) and visual capture
- [x] Mobile display (responsive) is not broken — Verified via browser smoke (`PASS mobile viewport 390x844`) and 375x812 Playwright visual verification (`scrollWidth === clientWidth === 375`)

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — Verified via browser smoke (`PASS en.switch FIRE Monte Carlo Simulator`)
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — Verified via browser smoke (`PASS en.noJa no CJK leftovers in sim tab text sample`)
- [x] The currency display in the Simulation tab is displayed in the correct unit (M, K) — Verified via browser smoke (`PASS en.units cash input=100`) and `tests/unit/ui-helpers-currency.test.ts`
  - Example: Initial risk assets 1.0 億円 → `$1.0 M`
  - Example: Initial cash buffer 1,000 万円 → `$100 K`
- [x] The "Final Total Assets Median" on the summary card is displayed correctly such as `$X.X M` — Verified via `tests/unit/summary.test.ts` and desktop EN visual capture
- [x] The base values of the factors "Initial Risk Assets" and "Initial Cash Buffer" in the Analysis tab are displayed in the correct USD unit — Verified via `tests/unit/analysis-ui.test.ts`
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — Verified via `tests/unit/analysis-ui.test.ts`
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — Verified via `tests/unit/ui-helpers-currency.test.ts` and `tests/unit/summary.test.ts` (`$2.5K` / `$1.5K`)
- [x] The tooltip on the total assets graph displays the correct currency unit such as `$X.X M` — Verified via `tests/unit/format.test.ts` and `tests/unit/chart-helpers.test.ts`
- [x] The currency display in the PNG generated by "Save image" conforms to English mode — Verified via Playwright downloaded EN share PNGs (`$3K→$2K(Yr16+)` / `$3K` restored)
- [x] The sharing functions "Post to X", "Copy URL", and "Open in new tab" work correctly in English mode as well — Verified via `tests/unit/share-x.test.ts`, `tests/unit/url.test.ts`, and Playwright EN verification

## CLI Smoke Test

Note: `.github/` contains no release workflow; release preparation is operated manually.

- [x] `node dist/cli.js run <sample.json>` generates a full result JSON under `output/fire-sim/` and outputs a scalar summary to stdout — Verified via CLI smoke (`CREATED_FILES [ 'run-2026-12-13T11-15-59-seed123456.json' ]`)
- [x] Scalar summary output matches specification (JSON fields `successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`) — Verified (`successRate: 90.12`, `finalMedian: 477095552`, `targetAssetMaintainRate: 80.28`, `hasExecutionTime: false`)
- [x] Confirm that `output/` output files do **not** appear in `git status` (`output/` is gitignored) — Verified (`GITIGNORE_OK`)
- [x] `node dist/cli.js run <file> --no-file` outputs summary to stdout without creating any output file — Verified (`CLI_SMOKE_ALL_OK`)
- [x] `node dist/cli.js run <file> --stdout` outputs full result JSON directly to stdout — Verified (`STDOUT_JSON_OK 329662`)
- [x] `node dist/cli.js run <file> --compact` outputs minified single-line JSON — Verified (`COMPACT_OK`)
- [x] `node dist/cli.js run <file> --out output/custom/output.json` creates the directory automatically and writes the file — Verified (`CUSTOM_OUT_OK`)

## Version Consistency & Exhaustive Search (Prevention of Missed Updates)

- [x] `package.json` version matches the target release version — Verified `3.2.0`
- [x] `src/i18n.ts` `getAppVersion()` fallback return value matches target release version — Verified `'3.2.0'`
- [x] `src/cli.ts` `getCliVersion()` fallback return value matches target release version — Verified `'3.2.0'`
- [x] `index.html` all version occurrences match target release version: — Verified all 5 occurrences set to `3.2.0`
  - [x] `<meta name="app-version">` — Verified `content="3.2.0"` (`index.html:8`)
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — Verified `css/tailwind.css?v=3.2.0` (`index.html:72`)
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — Verified `css/style.css?v=3.2.0` (`index.html:73`)
  - [x] Modal / Footer version span `<span>vX.Y.Z</span>` — Verified `v3.2.0` (`tests/unit/version-parity.test.ts` PASS)
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — Verified `| v3.2.0` (`tests/unit/version-parity.test.ts` PASS)
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version — Verified via `tests/unit/version-parity.test.ts` PASS
- [x] `docs.html` meta tag matches target release version — Verified `content="3.2.0"` (`docs.html:7`)
- [x] `docs/internal/style-guide.md` example query strings match target release version — Verified `3.2.0` (`tests/unit/version-parity.test.ts` PASS)
- [x] Run exhaustive workspace text search (searching for previous version string `vX.Y.Z-1`) to physically prove 0 missed occurrences across all source files — Verified 0 matches for `3.1.1` across `package.json`, `index.html`, `docs.html`, `README*.md`, `docs/internal/style-guide.md`, and `src/`
- [x] Run semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) to verify zero unapproved semver literals remain — Verified only `3.2.0` and pinned CDN SRI versions (`html2canvas 1.4.1`, `sortablejs 1.15.2`, `chart.js 4.4.1`, `katex 0.16.11`)

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (`output/github_preview_readme_en.html` / `ja.html`) using official GitHub Markdown API or equivalent parser. — Generated cleanly via local HTML preview generator (`PREVIEW_EXIT=0`)
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — Verified `<base>` resolution and `docs/assets/readme/fire-simulator-overview.png` presence
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — Links to `output/github_preview_readme_en.html` and `output/github_preview_readme_ja.html` included in completion report
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — Verified clean HTML preview output with `tests/unit/readme-parity.test.ts` and `tests/unit/doc-links-integrity.test.ts` PASS
