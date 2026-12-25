# Pre-Release Smoke Test Manual (v3.2.6)

When releasing a new version, please perform manual verification using the following checklist.

## Legend

- `[x]` = verified in this release. Replace `<result or reason>` with a one-line result.
- `[N/A]` = structurally inapplicable in this release. Replace `<result or reason>` with a one-line structural reason. Do not use for unchanged code, lack of time, or missing environment.
- `[ ]` = not yet verified. Leave the suffix exactly as `<result or reason>`.
- Check-item line form: `- [ ] <item> — <result or reason>`
- The token `<result or reason>` is literal. Do not translate or abbreviate it.
- Placeholder detection applies only to checkbox lines (`- [ ] ` / `- [x] ` / `- [N/A] `). Occurrences of `<result or reason>` in this Legend, How to start release preparation, and Release Scope are not residual.
- For `npm test`, the result must be transcribed from the raw vitest log: `Test Files N passed` / `Tests M passed`. Do not reconstruct or estimate.
- When citing an automated test file as verification evidence, confirm that the cited test file directly asserts the specific behavior described in the check item.

## How to start release preparation

- Run commands from the repository root.
- Overwrite `docs/internal/release-checklist.md` with a copy of `docs/internal/release-checklist.template.md`. On Windows the canonical command is `Copy-Item docs/internal/release-checklist.template.md docs/internal/release-checklist.md -Force`. On non-Windows: `cp docs/internal/release-checklist.template.md docs/internal/release-checklist.md`. Do not use unforced `cp` on Windows.
- Change only the H1 `(template)` → `(vX.Y.Z)`. Do not global-replace the path `release-checklist.template.md`.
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

- Target version: `v3.2.6` (PATCH)
- Working branch name: `release/v3.2.6`
- What changed in this release:
  - Fixed duplicate failure prefix in simulation error alerts via `formatSimulationAlertMessage()` (`src/app/actions.ts`, 4 unit tests in `tests/unit/actions-error.test.ts`).
  - Updated public & explanation docs (`README.md`, `README-ja.md`, `docs/guide/getting-started.md`, `docs/reference/{parameter-reference,headless-api}.md`, `docs/explanation/{analysis-methodology,mathematical-model}.md`) and CLI `printHelp()` (`src/cli.ts`, `tests/integration/cli.test.ts`).
  - Refined JA/EN UI wording/tooltips (`src/i18n.ts`), aligned `src/core/state.ts` dirty-tooltip fallback (`tests/unit/core-state.test.ts`), localized `<meta name="description">` and synced all 12 corresponding JA initial fallbacks in `index.html` (inline `<head>` `<script>` untouched), synced `tests/fixtures/dom-snippet.html`.
  - Removed 43 dead `tooltip-{right,center,left}-align` classes (`index.html`, `src/app/summary.ts`) and unused `.spinner` / `@keyframes spin` (`css/style.css`), updated comments/JSDoc across 18 `src/` files and 6 unit test files, and synchronized `docs/internal/{testing-guide,style-guide,release-checklist.template}.md`.
  - Applied 11-surface version sweep (`3.2.5` -> `3.2.6`) and added `v3.2.6` entries in `CHANGELOG.md` and `CHANGELOG-ja.md`.
- What did not change:
  - Core mathematical calculation logic across all 8 calculation modules in `src/core/` (`aggregation.ts`, `factors.ts`, `format.ts`, `params.ts`, `percentile.ts`, `random.ts`, `simulation.ts`, `url.ts`) — 0 lines modified; `src/core/headless-params.ts` comments only.
  - Historical golden reference fixtures (`tests/fixtures/reference-*.json`, `tests/fixtures/headless-reference-results.json`).
  - `index.html` boot-time `<head>` inline `<script>` (L18–L57), CSP SHA-256 hash (`sha256-GQVYFOw6u1x5mwe4EAhceFRpn+DfKJ+I4FnT+QsBvwo=`), and LF line endings.

### Document-Impact Table

| Path | Impact this release |
|---|---|
| `package.json` / `package-lock.json` | Version `3.2.6` (top-level and `packages[""]`) |
| `README.md` / `README-ja.md` | Current-release marker `v3.2.6` + symmetric Documentation Viewer math rendering note (L147) |
| `CHANGELOG.md` / `CHANGELOG-ja.md` | New latest `v3.2.6` entry |
| `index.html` | Version `3.2.6` (`meta`, CSS queries, footer, `#capFooterUrl`), JA `<meta name="description">`, 12 synced JA fallbacks, 38 dead `tooltip-*-align` classes removed, comments refined |
| `docs.html` | Version `3.2.6` (`meta[name="app-version"]`) |
| `docs/guide/getting-started.md` | Comparison tab shared seed wording (L79) |
| `docs/reference/parameter-reference.md` | UI lower-bound bounds clarification for `expectedReturnNum` / `inflationRateNum` (L48) |
| `docs/reference/headless-api.md` | `analysis-runner` alignment and Comparison tab `setCommonSeed` clamp note (L77) |
| `docs/explanation/analysis-methodology.md` | `guardrailRelease` coupled adjustment, `modifiedEp` clone, `>= 95%` message replacement, `if (denom === 0)` snippet alignment |
| `docs/explanation/mathematical-model.md` | Cash-buffer replenishment preconditions with `marked` 15.0.7 + KaTeX-safe single-backslash escapes (L119) |
| `docs/internal/testing-guide.md` | Synced 54 files / 558 cases (47/477 unit, 7/81 integration), Section 1.1 map, 17 jsdom list, Section 5.3 runnable DOM pattern, T6 description |
| `docs/internal/style-guide.md` | `docs.html` blockquote guidance, `index.html` JA language exception, `../css/tailwind.css` bundle note, example CSS query strings (`?v=3.2.6`) |
| `docs/internal/release-checklist.template.md` | Neutralized risk-chart section wording and added Legend automated-test citation rule |
| `docs/internal/release-checklist.md` | Overwritten from template; `v3.2.6` H1, scope, document-impact table, and verification records |
| `src/i18n.ts` | `getAppVersion()` fallback `3.2.6`, JA/EN tooltip/copy refinements, pure-English JSDoc for monthly formatters |
| `src/cli.ts` | `getPackageVersion()` fallback `3.2.6`, `printHelp()` (`list-factors [--compact]`, `-h`, `-v`, `--compact`) |
| `src/app/actions.ts` | Extracted `formatSimulationAlertMessage()` to prevent duplicate error alert prefix; updated `buildXShareText()` JSDoc |
| `src/app/summary.ts` | Removed 5 dead `tooltip-{center,left}-align` classes; added `_cbChecked` signature comment |
| `src/core/state.ts` | Aligned dirty-tooltip fallback strings (L13–15) with `button.tooltipDirty` |
| `src/` (13 remaining comment/JSDoc files) | Comments/JSDoc updates only (`headless-params.ts`, `simulation.d.ts`, `params-accessor.ts`, `url-utils.ts`, `docs-links.ts`, `docs-app.ts`, `analysis-{state,runner,ui}.ts`, `comparison-ui.ts`, `app/{charts,init,ui-helpers}.ts`) |
| `css/style.css` | Removed unused `.spinner` / `@keyframes spin` and fixed misaligned/duplicate comments |
| `tests/` (8 files) | Added `tests/unit/actions-error.test.ts` (4 cases); expanded `tests/integration/cli.test.ts` `--help`; updated `core-state.test.ts`, 5 unit test hygiene fixes, and `tests/fixtures/dom-snippet.html` |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — `release/v3.2.6` checked out and isolated from `main`
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — `v3.2.6` PATCH (docs/comment/i18n/UI-wording accuracy sweep, duplicate error alert fix, CLI help alignment, dead CSS/class cleanup; 0 breaking/feature/math changes)
- [x] package.json version is the target release version — `"version": "3.2.6"` at `package.json:3`
- [x] package-lock.json top-level version is the target release version — `"version": "3.2.6"` at `package-lock.json:3`
- [x] package-lock.json packages[""].version is the target release version — `"version": "3.2.6"` at `package-lock.json:9`
- [x] src/i18n.ts getAppVersion() fallback is the target release version — `return '3.2.6';` at `src/i18n.ts:648`
- [x] src/cli.ts getPackageVersion() fallback is the target release version — `return '3.2.6';` at `src/cli.ts:30`
- [x] README.md current release marker is the target release version — `**Current release: v3.2.6**` at `README.md:169`
- [x] README-ja.md current release marker is the target release version — Japanese current release marker `v3.2.6` at `README-ja.md:169` (verified via `tests/unit/version-parity.test.ts` PASS)
- [x] CHANGELOG.md latest entry is the target release heading — `## [v3.2.6] - 2026-12-25` at `CHANGELOG.md:8`
- [x] CHANGELOG-ja.md latest entry is the target release heading — `## [v3.2.6] - 2026-12-25` at `CHANGELOG-ja.md:8`

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — verified via `tests/unit/readme-parity.test.ts` (10/10 PASS)
- [x] Simulation Model contains exactly 7 concepts — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Features contains exactly 8 fixed items — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Privacy contains exactly 4 semantic sections — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Deliberate Scope contains exactly 3 intentional limitations — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Documentation Gateway in both READMEs matches `docs/manifest.json` and required destinations (verify directly against `docs/manifest.json`, not solely via `tests/unit/readme-parity.test.ts`) — directly verified all 10 entries in `docs/manifest.json` (3 guide, 3 reference, 4 explanation) resolve in both `README.md` and `README-ja.md` (`missingEn: []`, `missingJa: []`)
- [x] #currency-semantics anchor resolves — verified `## Currency Semantics` heading in `docs/reference/parameter-reference.md` and `tests/unit/doc-links-integrity.test.ts` PASS
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — verified file exists (`Test-Path` true) and renders cleanly in official GitHub HTML previews
- [x] Disclaimer and License sections are accurate and synchronized across `README.md`, `README-ja.md`, and `docs/guide/overview.md` — verified synchronized across all three files and `tests/unit/readme-parity.test.ts` PASS

## Documentation Integrity
- [x] All README documentation links resolve — verified via `tests/unit/doc-links-integrity.test.ts` (1/1 PASS)
- [x] No forbidden obsolete documentation path is used by current README links — verified via `tests/unit/stale-paths.test.ts` (7/7 PASS)
- [x] testing-guide.md matches actual test structure — verified via `tests/unit/testing-guide-parity.test.ts` (3/3 PASS: 54 files / 558 cases; 47 unit / 7 integration)
- [x] cli-usage.md examples match current CLI implementation and default/fixed-rate conventions (`tests/unit/cli-docs-parity.test.ts` PASS) — verified via `tests/unit/cli-docs-parity.test.ts` (3/3 PASS)
- [x] No stale current-version marker remains across active version surfaces (excluding historical `CHANGELOG*.md` entries) — exhaustive workspace scan for `3.2.5` across all git-tracked files excluding `CHANGELOG.md` / `CHANGELOG-ja.md` returned 0 hits (`STALE_325_HITS=0`)
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — verified content-consistent with `README.md` (`tests/unit/readme-parity.test.ts` PASS)
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — full `git diff main` scan confirmed 0 leaks (`LEAK_COUNT=0`)

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — `tailwindcss@3.4.17` built `css/tailwind.css` cleanly in 492ms
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — exit code 0 verified after `npm run build` and `npm run build:css`

## Automated Tests
- [x] `npm test` passes all tests — `Test Files 54 passed (54)` / `Tests 558 passed (558)` (`npm run test:coverage`: Stmts 99.36% / Branch 96.55% / Funcs 100% / Lines 99.87%)
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — headless Chromium browser smoke passed all 48 checks (`BROWSER_DONE 48`, `console.errors none`) and CLI smoke passed (`CLI_SMOKE_ALL_OK`)

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — verified via browser smoke `sim.run` PASS
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — verified via browser smoke `sim.summary` PASS and `tests/unit/summary.test.ts`
- [x] The total assets progression graph is rendered — verified via browser smoke `sim.assetChart` PASS
- [x] The downside focus toggle works (show only 50% or below) — verified via browser smoke `sim.downside` (`toggled false -> true`) PASS
- [x] "Save Image" succeeds — verified via browser smoke `sim.saveImage` PASS and 2160x2880 PNG captures (`06_share_png_ja.png`, `07_share_png_en.png`, `08_share_png_ja_cb_off.png`)
- [x] "Post to X" generates the correct URL — verified via browser smoke `sim.shareX` PASS and `tests/unit/share-x.test.ts`
- [x] "Open same conditions in new tab" works — verified via browser smoke `sim.openTab` PASS
- [x] "Copy result URL" works — verified via browser smoke `sim.copyUrl` PASS

## Simulation Tab (Below-Initial & Consecutive-Sell Risk Charts)
- [x] The "Duration Below Initial Assets Probability" graph is rendered correctly — verified via browser smoke `risk.below` PASS and `tests/integration/belowinit-charts.test.ts`
- [x] The "Consecutive Risk-Asset Sales While Below Initial Assets Probability" graph is rendered correctly — verified via browser smoke `risk.sell` PASS and `tests/integration/belowinit-charts.test.ts`
- [x] The tooltip (ℹ️ icon) for these risk charts is displayed correctly in both Japanese and English — verified via `src/i18n.ts:274,277,590,593` (`chart.belowInit.tooltip` / `chart.sell.tooltip`) and `index.html` `data-i18n-html` bindings
- [x] The X-axis and Y-axis labels for these risk charts are displayed in the correct units (years/%) — verified via `src/app/charts.ts:784,875` (`chart.belowInit.axisTitle` / `chart.sell.axisTitle`) and visual capture (`03_desktop_ja_toast.png`)
- [x] The period and probability are displayed correctly when hovering the tooltip on these risk charts — verified via `src/app/charts.ts:765,773,856` (`chart.tooltip.belowInitLongerLabel` / `chart.sell.title`)
- [x] Confirm that the downside focus toggle does **not exist** on these risk charts (this is the intended specification) — verified via browser smoke `risk.noDownside` PASS
- [x] Language switching (Japanese ⇔ English) correctly switches the title, tooltip, and axis labels of these risk charts — verified via `tests/integration/belowinit-charts.test.ts` (title switching), `src/i18n.ts:274,277,590,593`, and browser smoke `en.switch` PASS

## Analysis Tab
- [x] Opening the Analysis tab displays the base scenario card — verified via browser smoke `an.base` PASS and `tests/integration/analysis-ui.test.ts`
- [x] Clicking a factor card selects/deselects it — verified via browser smoke `an.select` PASS and `tests/integration/analysis-ui.test.ts`
- [x] The number of selected factors and scenarios is updated correctly — verified via browser smoke `an.count` PASS and `tests/integration/analysis-ui.test.ts`
- [x] "Run Analysis" displays the comparison table — verified via browser smoke `an.run` PASS and `tests/integration/analysis-ui.test.ts`
- [x] The target table is displayed correctly — verified via browser smoke `an.target` PASS and `tests/integration/analysis-ui.test.ts`
- [x] Switching the evaluation metric updates the table and labels — verified via browser smoke `an.metric` PASS and `tests/integration/analysis-ui.test.ts`
- [x] Deselecting all factors disables "Run Analysis" and hides result cards (and programmatic run without factors reports `"No factors selected."`) — verified via browser smoke `an.empty` PASS and `tests/integration/analysis-ui.test.ts`
- [x] The "Edit conditions in Simulation tab" button switches tabs — verified via browser smoke `an.edit` PASS and `tests/integration/analysis-ui.test.ts`

## Comparison Tab
- [x] Opening the Comparison tab displays one scenario (in both Japanese and English) — verified via browser smoke `cmp.open` PASS and visual captures (`09_comparison_ja.png`, `10_comparison_en.png`)
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — verified via browser smoke `cmp.add` / `cmp.dup` PASS and `tests/integration/comparison-ui.test.ts`
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — verified via browser smoke `cmp.cancelDel` PASS and `tests/integration/comparison-ui.test.ts`
- [x] The column order can be changed with the left/right move buttons — verified via browser smoke `cmp.move` PASS and `tests/integration/comparison-ui.test.ts`
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — verified via browser smoke `cmp.hint` PASS
- [x] The common seed and common path count can be changed — verified via browser smoke `cmp.common` PASS and `tests/unit/comparison-state.test.ts`
- [x] An amber border pulse animation (`.clamp-feedback`) is displayed when an input value is clamped out of range — verified via `tests/integration/comparison-ui.test.ts` and `css/style.css`
- [x] After entering a numeric value, pressing Tab moves focus to the next field — verified via `tests/integration/comparison-ui.test.ts`
- [x] "Run All" executes all scenarios sequentially — verified via browser smoke `cmp.runAllDone` (`3 scenario card(s)`) PASS and `tests/unit/comparison-runner.test.ts`
- [x] All operation buttons are disabled during execution — verified via `tests/integration/comparison-ui.test.ts`
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — verified via `tests/integration/comparison-ui.test.ts`
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — verified via `tests/unit/comparison-runner.test.ts` and browser smoke `cmp.runAllDone` PASS
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — verified via browser smoke `cmp.oku` PASS and `09_comparison_ja.png`
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — verified via browser smoke `cmp.man` PASS and `09_comparison_ja.png`
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — verified via browser smoke `cmp.bai` PASS
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — verified via `src/comparison-ui.ts:50-55,150` (`unit.oku` / `unit.man`) and visual capture `10_comparison_en.png`
- [x] In English mode, "x" is displayed to the right of the replenishment pace — verified via `src/i18n.ts:583` (`unit.multiplier: 'x'`) and `src/comparison-ui.ts:70`
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — verified via `tests/unit/comparison-ui.test.ts` round-trip conversion tests
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — verified via `tests/unit/comparison-ui.test.ts`
- [x] In English mode, the value is maintained even after editing targetAssetRatio — verified via `tests/unit/comparison-ui.test.ts` (non-currency parameter invariance)
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — verified via `css/style.css:657,689,697,719,850,866` (`.comparison-table-wrapper` and sticky first column)
- [x] Confirm that the scroll position is maintained after the table is redrawn — verified via `src/comparison-ui.ts:336,578` (`savedScrollLeft` restored via double `requestAnimationFrame`)
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — verified via `tabindex="0"` on `.tooltip-container` in `src/comparison-ui.ts:461,548` and `index.html:137`
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — verified via `tests/integration/comparison-ui.test.ts`
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — verified via `tests/integration/comparison-ui.test.ts`
- [x] After editing a scenario name, the name on screen is immediately updated — verified via browser smoke `cmp.rename` PASS and `src/comparison-ui.ts:399,902-925`
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — verified via `src/comparison-ui.ts:313` (`.scenario-name` focus restoration on redraw)
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — verified via `src/comparison-ui.ts:729` (commits focused `.scenario-name` before run-all)
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — verified via browser smoke `cmp.selects` and `console.errors none` PASS
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — verified via browser smoke tab transitions and `tests/integration/ui-state.test.ts`
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — verified via browser smoke `an.base` PASS
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — verified via browser smoke `console.ref` PASS
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — verified via `src/app/init.ts:132` (early-return guard `if (lang === getLanguage()) return;` in `setupLangSwitcher`)
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — verified via `src/comparison-ui.ts:567,571` (`</tr>` followed by `</tbody></table></div>`)
- [x] Circular import check: Confirm that no error such as `TypeError: getParamsFromInputs is not a function` occurs in the browser console — verified via browser smoke `console.ref` and `console.errors none` PASS

## Browser & Responsive Verification
- [x] Normal operation in the latest version of Chrome — verified via headless Chromium browser smoke (`BROWSER_DONE 48`, `console.errors none`, `docs.math` 41 KaTeX elements)
- [x] Mobile display (responsive) is not broken — verified via browser smoke `mobile` (390x844) PASS and 375x812 JA/EN captures (`scrollWidth === clientWidth === 375`)

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — verified via browser smoke `en.switch` PASS
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — verified via browser smoke `en.noJa` PASS
- [x] The currency display in the Simulation tab is displayed in the correct units — verified via browser smoke `en.units` (`cash input=100`), `tests/unit/ui-helpers-currency.test.ts`, and `02_desktop_en_summary.png`
  - Form inputs (`unit.oku` / `unit.man`): Initial risk assets `1.0` `M`, Initial cash buffer `100` `K` (no `$` prefix)
  - Summary card condition rows: `$1 M` / `$100 K`
- [x] The "Final Assets (Median)" on the summary card is displayed correctly in English mode (e.g., `$5.5 M`) — verified via `tests/unit/summary.test.ts` and `02_desktop_en_summary.png` (`$5.3 M`)
- [x] The base values of the factors "Initial risk assets" and "Initial cash buffer" in the Analysis tab are displayed in the correct USD unit — verified via `tests/integration/analysis-ui.test.ts`
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — verified via `css/style.css:443,486,491,549,551` (`.target-table` first-column ellipsis and mobile word-break rules)
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — verified via `tests/unit/ui-helpers-stepper.test.ts` (3/3 PASS)
- [x] The tooltip on the total assets graph displays the correct currency unit via `formatCurrency()` (no space before unit, e.g., `$1.5M`) — verified via `tests/unit/i18n.test.ts` and `tests/unit/chart-helpers.test.ts`
- [x] The currency display in the PNG generated by "Save Image" conforms to English mode — verified via `07_share_png_en.png` (2160x2880, `$1M` / `$100K` / `$3K` / `$5.3M`)
- [x] The sharing functions "Post to X", "Copy result URL", and "Open same conditions in new tab" work correctly in English mode as well — verified via `tests/unit/share-x.test.ts` and Playwright EN share manifest (`en_cb_on`, `en_cb_off`)

## CLI Smoke Test

Note: `.github/` contains no release workflow; release preparation is operated manually.

- [x] `node dist/cli.js run <sample.json>` generates a full result JSON under `output/fire-sim/` and outputs a scalar summary to stdout — verified via CLI smoke (`CREATED_FILES`, `DEFAULT_STDOUT_HEAD`)
- [x] Scalar summary output matches specification (JSON fields `successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`) — verified (`successRate: 90.12`, `finalMedian: 477095552`, `targetAssetMaintainRate: 80.28`, `hasExecutionTime: false`)
- [x] Confirm that `output/` output files do **not** appear in `git status` (`output/` is gitignored) — verified via CLI smoke `GITIGNORE_OK`
- [x] `node dist/cli.js run <file> --no-file` outputs summary to stdout without creating any output file — verified via CLI smoke `CLI_SMOKE_ALL_OK`
- [x] `node dist/cli.js run <file> --stdout` outputs full result JSON directly to stdout — verified via CLI smoke `STDOUT_JSON_OK 329662`
- [x] `node dist/cli.js run <file> --compact` outputs minified single-line JSON — verified via CLI smoke `COMPACT_OK`
- [x] `node dist/cli.js run <file> --out output/custom/output.json` creates the directory automatically and writes the file — verified via CLI smoke `CUSTOM_OUT_OK`

## Version Consistency & Exhaustive Search (Prevention of Missed Updates)

- [x] `index.html` all version occurrences match target release version: — all 5 occurrences verified `3.2.6` (`tests/unit/version-parity.test.ts` PASS)
  - [x] `<meta name="app-version">` — `content="3.2.6"` at `index.html:8`
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — `css/tailwind.css?v=3.2.6` at `index.html:73`
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — `css/style.css?v=3.2.6` at `index.html:74`
  - [x] Footer version span `<span>vX.Y.Z</span>` — `<span>v3.2.6</span>` at `index.html:1320`
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — `| v3.2.6</span>` at `index.html:1523`
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version (verify via `tests/unit/i18n.test.ts`, not `version-parity.test.ts`) — verified via `tests/unit/i18n.test.ts` (16/16 PASS)
- [x] `docs.html` meta tag matches target release version — `<meta name="app-version" content="3.2.6">` at `docs.html:7`
- [x] `docs/internal/style-guide.md` example query strings match target release version — `css/tailwind.css?v=3.2.6` and `css/style.css?v=3.2.6` at `docs/internal/style-guide.md:32`
- [x] Run exhaustive workspace text search (searching for the previous release version string, e.g., `<previous-version>`) to physically prove 0 missed occurrences across active executable, config, and non-historical doc surfaces (state explicitly that historical `CHANGELOG*.md` entries are excluded) — exhaustive search for `3.2.5` across all git-tracked files excluding historical `CHANGELOG.md` and `CHANGELOG-ja.md` returned 0 hits (`STALE_325_HITS=0`)
- [x] Run an actual semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) and record the direct scan result (do not attribute solely to `tests/unit/version-parity.test.ts`) to verify zero unapproved semver literals remain — direct regex scan matched only target `3.2.6` (`src/cli.ts:30`, `src/i18n.ts:648`, `index.html:8,73,74`, `docs.html:7`, `dist/cli.js:808`), pinned CDN SRI versions (`html2canvas@1.4.1`, `sortablejs@1.15.2`, `chart.js@4.4.1`, `katex@0.16.11`), and SVG path coordinates (`index.html:97,1327`); 0 unapproved semver literals

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (EN / JA) using official GitHub Markdown API or equivalent parser. — generated EN and JA HTML previews via official GitHub Markdown API (`POST https://api.github.com/markdown`, `mode: gfm`)
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — verified `<base href="../../">` resolves `docs/assets/readme/fire-simulator-overview.png` cleanly in headless Chrome screenshot captures
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — preview HTML and screenshot links provided in release gate handover summary
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — visually inspected both EN and JA preview renders with clean layout and zero raw syntax leaks
