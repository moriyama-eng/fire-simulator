# Pre-Release Smoke Test Manual (v3.2.7)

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

- Target version: `v3.2.7` (PATCH)
- Working branch name: `release/v3.2.7`
- What changed in this release:
  - Unified monetary formatting via `formatCurrency()` and `formatMonthlyWithdrawal()` across `src/app/summary.ts` (`finalMedian`, `initialRiskAsset`, `initialCashBuffer`, `monthlyExpense`) and `src/app/actions.ts` (`capRiskAsset`), eliminating `$0 M` / `$0 K` / `$3 K` spacing discrepancies and Japanese `1億円` vs `1.0億円` inconsistencies; unified Analysis tab base scenario card in `src/analysis-ui.ts` to use `summary.grSettings` (`Guardrail` in EN) and AR-1 variable inflation formatting (`summary.inflation.ar1` / `summary.inflation.fixed`).
  - Unified running-time disabled UX (`opacity-50 cursor-not-allowed`) across inline scenario toggle labels, `#commonPathsInput`, `#addScenarioBtn`, `.drag-handle`, and `.action-menu-trigger` in `src/comparison-ui.ts` and `css/style.css`.
  - Standardized upper 3 KPI card titles (`h-[60px] shrink-0`, uniform `gap-2`) and rebalanced the `446px` inner vertical budget (`h-[188px]` + `h-[128px]`) in `index.html` `#captureContainer` (`0px` value baseline variance, `20.31px` subtitle clearance, `resScrollHeight === resClientHeight === 478`).
  - Removed the legacy mobile `#docs-content table` override in `docs.html`, added non-scrolling table/math shells (`data-col-tier`, HTML5 `<span>` math shell, dynamic edge fades, scroll hints, conditional keyboard/ARIA attributes, inset `:focus-visible` `outline-offset: -2px`, and viewport overflow containment) in `src/docs-app.ts` and `docs.html` maintaining `scrollWidth === 375` across public docs pages.
  - Removed the broken DeepWiki badge from `README.md` / `README-ja.md`, refreshed `docs/assets/readme/fire-simulator-overview.png` (`1400x1397`, English UI browser default Cash Buffer ON / `$100K` + fixed seed `123456`), expanded regression tests across 5 existing test files (+9 cases -> 54 files / 567 tests), synchronized `docs/internal/{testing-guide,style-guide,release-checklist.template}.md`, and applied the 11-surface version sweep (`3.2.6` -> `3.2.7`) with `CHANGELOG.md` / `CHANGELOG-ja.md` entries.
- What did not change:
  - Zero bytes modified across all 8 core calculation modules in `src/core/` (`simulation.ts`, `random.ts`, `aggregation.ts`, `percentile.ts`, `params.ts`, `factors.ts`, `format.ts`, `url.ts`) and all 3 golden fixture JSON files in `tests/fixtures/`.
  - `index.html` boot-time `<head>` inline `<script>` CSP SHA-256 hash (`sha256-GQVYFOw6u1x5mwe4EAhceFRpn+DfKJ+I4FnT+QsBvwo=`) and LF endings preserved verbatim.

### Document-Impact Table

| Path | Impact this release |
|---|---|
| `package.json` / `package-lock.json` | Version `3.2.7` (top-level and `packages[""]`) |
| `README.md` / `README-ja.md` | Current-release marker `v3.2.7` and removal of broken DeepWiki badge |
| `docs/assets/readme/fire-simulator-overview.png` | Refreshed overview screenshot (`1400x1397`, English UI default CB ON / `$100K` + seed `123456`) |
| `CHANGELOG.md` / `CHANGELOG-ja.md` | New latest `v3.2.7` entry |
| `index.html` | Version `3.2.7` (`meta`, CSS queries, footer, `#capFooterUrl`) and `#captureContainer` upper/lower KPI alignment (`h-[188px]` / `h-[128px]`, `h-[60px] shrink-0` title rows) |
| `docs.html` | Version `3.2.7` (`meta[name="app-version"]`), mobile scroll-shell styles, column-tier min-widths, edge fades, inset focus ring (`outline-offset: -2px`), and viewport overflow containment |
| `css/style.css` / `css/tailwind.css` | `.drag-handle` cascade fix + `.action-menu-trigger:disabled` styles; rebuilt minified Tailwind bundle |
| `src/i18n.ts` / `src/cli.ts` | Fallback version strings `3.2.7` (`src/i18n.ts:648`, `src/cli.ts:30`) |
| `src/app/summary.ts` / `src/app/actions.ts` / `src/analysis-ui.ts` | Shared `formatCurrency()` / unspaced `formatMonthlyWithdrawal()` unification, `summary.grSettings` label, and AR-1 inflation display |
| `src/comparison-ui.ts` | Running-time disabled UX unification for inline toggle labels, `#commonPathsInput`, `#addScenarioBtn`, and `.drag-handle` |
| `src/docs-app.ts` | Non-scrolling table/math shells (`getTableColTier`, `updateScrollableIndicators`), `rAF` + `document.fonts.ready` measurement, and single `resize` listener |
| `tests/unit/{summary,save-image,docs-render}.test.ts` & `tests/integration/{analysis-ui,comparison-ui}.test.ts` | Updated/added 9 regression test cases (54 files / 567 tests total) |
| `docs/internal/testing-guide.md` | Updated test case table to live counts (47 unit / 483 cases, 7 integration / 84 cases, 54 files / 567 total) |
| `docs/internal/style-guide.md` | Updated example CSS query strings to `?v=3.2.7` |
| `docs/internal/release-checklist.template.md` | Updated English summary card examples to unspaced `$1M` / `$100K` / `$3K` and `$5.5M` |
| `docs/internal/release-checklist.md` | Overwritten from template; `v3.2.7` H1, scope, document-impact table, and full verification records |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — `release/v3.2.7` checked out and isolated from `main`
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — `v3.2.7` PATCH (UI/UX consistency, 3:4 PNG alignment, docs mobile scroll, README cleanup/screenshot refresh; zero breaking/feature/math changes)
- [x] package.json version is the target release version — `"version": "3.2.7"` at `package.json:3`
- [x] package-lock.json top-level version is the target release version — `"version": "3.2.7"` at `package-lock.json:3`
- [x] package-lock.json packages[""].version is the target release version — `"version": "3.2.7"` at `package-lock.json:9`
- [x] src/i18n.ts getAppVersion() fallback is the target release version — `return '3.2.7';` at `src/i18n.ts:648`
- [x] src/cli.ts getPackageVersion() fallback is the target release version — `return '3.2.7';` at `src/cli.ts:30`
- [x] README.md current release marker is the target release version — `**Current release: v3.2.7**` at `README.md:167`
- [x] README-ja.md current release marker is the target release version — Japanese current release marker `v3.2.7` at `README-ja.md:167` (`tests/unit/version-parity.test.ts` PASS)
- [x] CHANGELOG.md latest entry is the target release heading — `## [v3.2.7] - 2027-01-02` at `CHANGELOG.md:8`
- [x] CHANGELOG-ja.md latest entry is the target release heading — `## [v3.2.7] - 2027-01-02` at `CHANGELOG-ja.md:8`

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — verified 12 matching H2 sections via `tests/unit/readme-parity.test.ts` PASS
- [x] Simulation Model contains exactly 7 concepts — verified 7 concepts in both READMEs via `tests/unit/readme-parity.test.ts` PASS
- [x] Features contains exactly 8 fixed items — verified 8 items in both READMEs via `tests/unit/readme-parity.test.ts` PASS
- [x] Privacy contains exactly 4 semantic sections — verified 4 semantic sections in both READMEs via `tests/unit/readme-parity.test.ts` PASS
- [x] Deliberate Scope contains exactly 3 intentional limitations — verified 3 intentional limitations in both READMEs via `tests/unit/readme-parity.test.ts` PASS
- [x] Documentation Gateway in both READMEs matches `docs/manifest.json` and required destinations (verify directly against `docs/manifest.json`, not solely via `tests/unit/readme-parity.test.ts`) — directly verified all 10 `docs/manifest.json` entries (`guide/{overview,getting-started,cli-usage}`, `reference/{parameter-reference,metrics-glossary,headless-api}`, `explanation/{mathematical-model,reproducibility,analysis-methodology,decision-timing}`) plus `tests/README.md` and `CHANGELOG*.md` links in both READMEs
- [x] #currency-semantics anchor resolves — `<a name="currency-semantics"></a>` verified in both READMEs via `tests/unit/readme-parity.test.ts` PASS
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — verified refreshed PNG (`1400x1397`, 571,280 bytes) at `docs/assets/readme/fire-simulator-overview.png` and referenced in both READMEs
- [x] Disclaimer and License sections are accurate and synchronized across `README.md`, `README-ja.md`, and `docs/guide/overview.md` — verified via `tests/unit/readme-parity.test.ts` PASS and direct file inspection

## Documentation Integrity
- [x] All README documentation links resolve — verified via `tests/unit/doc-links-integrity.test.ts` PASS
- [x] No forbidden obsolete documentation path is used by current README links — verified via `tests/unit/stale-paths.test.ts` PASS and `git grep -ni "deepwiki"` returned 0 hits
- [x] testing-guide.md matches actual test structure — verified 54 files / 567 test cases (47 unit / 483 cases, 7 integration / 84 cases) via `tests/unit/testing-guide-parity.test.ts` PASS
- [x] cli-usage.md examples match current CLI implementation and default/fixed-rate conventions (`tests/unit/cli-docs-parity.test.ts` PASS) — verified via `tests/unit/cli-docs-parity.test.ts` (3/3 tests PASS)
- [x] No stale current-version marker remains across active version surfaces (excluding historical `CHANGELOG*.md` entries) — exhaustive search for `3.2.6` across all git-tracked files excluding `CHANGELOG.md` and `CHANGELOG-ja.md` returned 0 hits (`STALE_326_HITS=0`)
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — verified 0 internal marker leaks across all modified git-tracked files

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — `tailwindcss -c tailwind.config.cjs -i css/tailwind.src.css -o css/tailwind.css --minify` completed cleanly (exit 0)
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — verified zero diff after rebuild (`exit 0`)

## Automated Tests
- [x] `npm test` passes all tests — raw vitest output: `Test Files  54 passed (54)` / `Tests  567 passed (567)` (`npm run typecheck` PASS, coverage: 99.36% statements / 96.55% branches / 100% functions / 99.87% lines)
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — automated CLI smoke (`CLI_SMOKE_ALL_OK`), 48-check Playwright browser smoke (`BROWSER_DONE 48`, 0 console errors, 41 KaTeX elements), CDN SRI check (6/6 PASS), and `node scripts/smoke-subpath-server.mjs` (11/11 PASS) all passed

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — verified via browser smoke (`sim.run` PASS)
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — verified via browser smoke (`sim.summary` PASS) and `tests/unit/summary.test.ts` (11/11 PASS)
- [x] The total assets progression graph is rendered — verified via browser smoke (`sim.assetChart` PASS)
- [x] The downside focus toggle works (show only 50% or below) — verified via browser smoke (`sim.downside` toggled `false -> true` PASS)
- [x] "Save Image" succeeds — verified via browser smoke (`sim.saveImage` PASS), actual 2160x2880 PNG exports (JA CB ON/OFF & EN CB ON), and `tests/unit/save-image.test.ts` (6/6 PASS)
- [x] "Post to X" generates the correct URL — verified via browser smoke (`sim.shareX` PASS), decoded share texts, and `tests/unit/share-x.test.ts` (6/6 PASS)
- [x] "Open same conditions in new tab" works — verified via browser smoke (`sim.openTab` PASS) and `tests/unit/actions-url-options.test.ts` (4/4 PASS)
- [x] "Copy result URL" works — verified via browser smoke (`sim.copyUrl` PASS) and `tests/unit/save-image.test.ts` PASS

## Simulation Tab (Below-Initial & Consecutive-Sell Risk Charts)
- [x] The "Duration Below Initial Assets Probability" graph is rendered correctly — verified via browser smoke (`risk.below` PASS) and `tests/integration/belowinit-charts.test.ts` PASS
- [x] The "Consecutive Risk-Asset Sales While Below Initial Assets Probability" graph is rendered correctly — verified via browser smoke (`risk.sell` PASS) and `tests/integration/belowinit-charts.test.ts` PASS
- [x] The tooltip (ℹ️ icon) for these risk charts is displayed correctly in both Japanese and English — verified via `tests/unit/i18n.test.ts` and `tests/integration/belowinit-charts.test.ts` PASS
- [x] The X-axis and Y-axis labels for these risk charts are displayed in the correct units (years/%) — verified via `tests/integration/belowinit-charts.test.ts` and `tests/unit/chart-helpers.test.ts` PASS
- [x] The period and probability are displayed correctly when hovering the tooltip on these risk charts — verified via `tests/unit/chart-helpers.test.ts` and `tests/integration/belowinit-charts.test.ts` PASS
- [x] Confirm that the downside focus toggle does **not exist** on these risk charts (this is the intended specification) — verified via browser smoke (`risk.noDownside` PASS)
- [x] Language switching (Japanese ⇔ English) correctly switches the title, tooltip, and axis labels of these risk charts — verified via `tests/integration/belowinit-charts.test.ts` PASS

## Analysis Tab
- [x] Opening the Analysis tab displays the base scenario card — verified via browser smoke (`an.base` PASS), visual captures (EN/JA AR-1 ON), and `tests/integration/analysis-ui.test.ts` (20/20 PASS)
- [x] Clicking a factor card selects/deselects it — verified via browser smoke (`an.select` PASS) and `tests/integration/analysis-ui.test.ts` PASS
- [x] The number of selected factors and scenarios is updated correctly — verified via browser smoke (`an.count` PASS) and `tests/integration/analysis-ui.test.ts` PASS
- [x] "Run Analysis" displays the comparison table — verified via browser smoke (`an.run` PASS) and `tests/integration/analysis-ui.test.ts` PASS
- [x] The target table is displayed correctly — verified via browser smoke (`an.target` PASS) and `tests/integration/analysis-ui.test.ts` PASS
- [x] Switching the evaluation metric updates the table and labels — verified via browser smoke (`an.metric` PASS) and `tests/integration/analysis-ui.test.ts` PASS
- [x] Deselecting all factors disables "Run Analysis" and hides result cards (and programmatic run without factors reports `"No factors selected."`) — verified via browser smoke (`an.empty` PASS), `tests/integration/analysis-ui.test.ts`, and `tests/unit/analysis-runner.test.ts` PASS
- [x] The "Edit conditions in Simulation tab" button switches tabs — verified via browser smoke (`an.edit` PASS)

## Comparison Tab
- [x] Opening the Comparison tab displays one scenario (in both Japanese and English) — verified via browser smoke (`cmp.open` PASS) and `tests/integration/comparison-ui.test.ts` (19/19 PASS)
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — verified via browser smoke (`cmp.add`, `cmp.dup` PASS) and `tests/integration/comparison-ui.test.ts` PASS
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — verified via browser smoke (`cmp.cancelDel` PASS) and `tests/integration/comparison-ui.test.ts` PASS
- [x] The column order can be changed with the left/right move buttons — verified via browser smoke (`cmp.move` PASS) and `tests/integration/comparison-ui.test.ts` PASS
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — verified via browser smoke (`cmp.hint` PASS)
- [x] The common seed and common path count can be changed — verified via browser smoke (`cmp.common` PASS)
- [x] An amber border pulse animation (`.clamp-feedback`) is displayed when an input value is clamped out of range — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] After entering a numeric value, pressing Tab moves focus to the next field — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] "Run All" executes all scenarios sequentially — verified via browser smoke (`cmp.runAllDone` across 3 scenario cards PASS)
- [x] All operation buttons are disabled during execution — verified via live Playwright running-state capture (`opacity: 0.5`, `cursor: not-allowed` across inline toggles, `#addScenarioBtn`, `#commonPathsInput`, `.drag-handle`, `.action-menu-trigger`) and `tests/integration/comparison-ui.test.ts` PASS
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — verified via browser smoke and `tests/integration/comparison-ui.test.ts` PASS
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — verified via live capture (`Running... 1/2`) and `tests/unit/comparison-runner.test.ts` PASS
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — verified via browser smoke (`cmp.oku` PASS)
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — verified via browser smoke (`cmp.man` PASS)
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — verified via browser smoke (`cmp.bai` PASS)
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — verified via browser smoke (`en.units` PASS) and `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, "x" is displayed to the right of the replenishment pace — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — verified via `tests/integration/query-params.test.ts` and `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, the value is maintained even after editing targetAssetRatio — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — verified via browser smoke (`mobile` viewport `390x844` PASS) and `css/style.css` sticky column rules
- [x] Confirm that the scroll position is maintained after the table is redrawn — verified via `src/comparison-ui.ts` scrollLeft preservation and `tests/unit/comparison-ui.test.ts` PASS
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — verified via `tests/unit/ui-helpers-tooltip.test.ts` and `tests/unit/summary.test.ts` PASS
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] After editing a scenario name, the name on screen is immediately updated — verified via browser smoke (`cmp.rename` PASS)
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — verified via `tests/unit/ui-helpers-lang-lock.test.ts` PASS
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — verified via browser smoke (`cmp.rename` -> `cmp.runAllDone` PASS)
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — verified via browser smoke (`cmp.selects`, `console.errors none` PASS) and `tests/integration/comparison-ui.test.ts` PASS
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — verified via browser smoke (`an.edit`, `cmp.open`, `simTabBtn` PASS)
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — verified via browser smoke (`an.base` PASS) and visual captures
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — verified via browser smoke (`console.ref` PASS)
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — verified via `tests/unit/ui-helpers-lang-lock.test.ts` PASS
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — verified in `src/comparison-ui.ts` DOM output and `tests/integration/comparison-ui.test.ts` PASS
- [x] Circular import check: Confirm that no error such as `TypeError: getParamsFromInputs is not a function` occurs in the browser console — verified via browser smoke (`console.ref`, `console.errors none` PASS)

## Browser & Responsive Verification
- [x] Normal operation in the latest version of Chrome — verified via Playwright headless Chrome full smoke suite (`BROWSER_DONE 48`, 0 console errors)
- [x] Mobile display (responsive) is not broken — verified `scrollWidth === 375` on app JA/EN (`375x812`) and across `docs.html` pages (`mathematical-model`, `parameter-reference`, `metrics-glossary`, `overview`) with visual inspection

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — verified via browser smoke (`en.switch` PASS)
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — verified via browser smoke (`en.noJa` PASS: no CJK leftovers)
- [x] The currency display in the Simulation tab is displayed in the correct units — verified via browser smoke (`en.units` PASS), desktop/mobile screenshots, and `tests/unit/summary.test.ts` PASS
  - Form inputs (`unit.oku` / `unit.man`): Initial risk assets `1.0` `M`, Initial cash buffer `100` `K` (no `$` prefix)
  - Summary card condition rows: `$1M` / `$100K` / `$3K` (no space before unit via `formatCurrency()` / `formatMonthlyWithdrawal()`)
- [x] The "Final Assets (Median)" on the summary card is displayed correctly in English mode (e.g., `$5.5M`, no space before unit via `formatCurrency()`) — verified `$5.3M` in live desktop/mobile screenshots and `tests/unit/summary.test.ts` PASS
- [x] The base values of the factors "Initial risk assets" and "Initial cash buffer" in the Analysis tab are displayed in the correct USD unit — verified via `tests/integration/analysis-ui.test.ts` PASS and Analysis base card capture (`$1M` / `$100K` / `$3K`)
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — verified via `tests/integration/analysis-ui.test.ts` and `css/style.css` layout rules
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — verified via `tests/unit/ui-helpers-stepper.test.ts` PASS
- [x] The tooltip on the total assets graph displays the correct currency unit via `formatCurrency()` (no space before unit, e.g., `$1.5M`) — verified via `tests/unit/i18n.test.ts` and `src/app/charts.ts`
- [x] The currency display in the PNG generated by "Save Image" conforms to English mode — verified in actual 2160x2880 EN PNG (`$1M`, `$100K`, `$3K`, `$5.3M`, `0px` top variance, `20.31px` subtitle bottom clearance) and `tests/unit/save-image.test.ts` PASS
- [x] The sharing functions "Post to X", "Copy result URL", and "Open same conditions in new tab" work correctly in English mode as well — verified via browser smoke, decoded EN X share texts (CB ON/OFF), and `tests/unit/share-x.test.ts` PASS

## CLI Smoke Test

Note: `.github/` contains no release workflow; release preparation is operated manually.

- [x] `node dist/cli.js run <sample.json>` generates a full result JSON under `output/fire-sim/` and outputs a scalar summary to stdout — verified via automated CLI smoke (`CLI_SMOKE_ALL_OK`: created `run-2027-01-01T22-30-47-seed123456.json`)
- [x] Scalar summary output matches specification (JSON fields `successRate`, `finalMedian`, `targetAssetMaintainRate`, etc. per `docs/guide/cli-usage.md`) — verified `successRate: 90.12`, `finalMedian: 477095552`, `targetAssetMaintainRate: 80.28`, `hasExecutionTime: false`
- [x] Confirm that `output/` output files do **not** appear in `git status` (`output/` is gitignored) — verified via automated CLI smoke (`GITIGNORE_OK`)
- [x] `node dist/cli.js run <file> --no-file` outputs summary to stdout without creating any output file — verified via automated CLI smoke and `tests/integration/cli.test.ts` PASS
- [x] `node dist/cli.js run <file> --stdout` outputs full result JSON directly to stdout — verified via automated CLI smoke (`STDOUT_JSON_OK 329662`)
- [x] `node dist/cli.js run <file> --compact` outputs minified single-line JSON — verified via automated CLI smoke (`COMPACT_OK`)
- [x] `node dist/cli.js run <file> --out output/custom/output.json` creates the directory automatically and writes the file — verified via automated CLI smoke (`CUSTOM_OUT_OK`)

## Version Consistency & Exhaustive Search (Prevention of Missed Updates)

- [x] `index.html` all version occurrences match target release version: — all 5 occurrences verified `3.2.7` (`tests/unit/version-parity.test.ts` PASS)
  - [x] `<meta name="app-version">` — `content="3.2.7"` at `index.html:8`
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — `css/tailwind.css?v=3.2.7` at `index.html:73`
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — `css/style.css?v=3.2.7` at `index.html:74`
  - [x] Footer version span `<span>vX.Y.Z</span>` — `<span>v3.2.7</span>` at `index.html:1320`
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — `| v3.2.7</span>` at `index.html:1523`
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version (verify via `tests/unit/i18n.test.ts`, not `version-parity.test.ts`) — verified via `tests/unit/i18n.test.ts` (16/16 PASS)
- [x] `docs.html` meta tag matches target release version — `<meta name="app-version" content="3.2.7">` at `docs.html:7`
- [x] `docs/internal/style-guide.md` example query strings match target release version — `css/tailwind.css?v=3.2.7` and `css/style.css?v=3.2.7` at `docs/internal/style-guide.md:32`
- [x] Run exhaustive workspace text search (searching for the previous release version string, e.g., `<previous-version>`) to physically prove 0 missed occurrences across active executable, config, and non-historical doc surfaces (state explicitly that historical `CHANGELOG*.md` entries are excluded) — exhaustive search for `3.2.6` across all git-tracked files excluding historical `CHANGELOG.md` and `CHANGELOG-ja.md` returned 0 hits (`STALE_326_HITS=0`)
- [x] Run an actual semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) and record the direct scan result (do not attribute solely to `tests/unit/version-parity.test.ts`) to verify zero unapproved semver literals remain — direct regex scan matched only target `3.2.7` (`index.html:8,73,74`, `docs.html:7`, `dist/cli.js:808`, `src/cli.ts:30`, `src/i18n.ts:648`), pinned CDN SRI versions (`html2canvas@1.4.1`, `sortablejs@1.15.2`, `chart.js@4.4.1`, `katex@0.16.11` at `index.html:63,66,71` and `docs.html:13,465,466`), and SVG path coordinates (`index.html:97,1327`); 0 unapproved semver literals

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (EN / JA) using official GitHub Markdown API or equivalent parser. — generated authentic EN/JA HTML previews via official GitHub Markdown API
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — verified `<base href="../../">` resolution with refreshed `docs/assets/readme/fire-simulator-overview.png` (`1400x1397`) rendering cleanly with zero 404s
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — authentic EN/JA HTML previews and captured preview screenshots staged and linked for human inspection before PR creation
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — visually inspected both EN and JA GitHub preview renders confirming broken DeepWiki badge removal, clean heading hierarchy, intact hero screenshot, and zero raw syntax leaks
