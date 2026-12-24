# Pre-Release Smoke Test Manual (v3.2.5)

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

- Target version: `v3.2.5` (PATCH)
- Working branch name: `release/v3.2.5`
- What changed in this release: Comprehensive documentation accuracy/consistency/completeness sweep across `README*.md`, `docs/{guide,reference,explanation}/*.md`, `CHANGELOG*.md`, and `docs/internal/{testing-guide,style-guide,release-checklist.template}.md`; KaTeX/marked syntax fixes in `docs/explanation/mathematical-model.md` (0 errors, 0 literal `!` artifacts across 39 equations); 3:4 share PNG layout polish (`index.html`, `src/app/actions.ts`, `css/tailwind.css`) and mobile 375px horizontal overflow fix in `docs.html`; i18n tooltip/wording updates (`src/i18n.ts`), `comparison.medianMaxUw` key unification (`src/comparison-ui.ts`, `tests/unit/i18n.test.ts`), HTML accessibility/CSS/config hygiene (`index.html`, `docs.html`, `css/style.css`, `tailwind.config.cjs`, `tsconfig.app.json`), English code/script/test comment & JSDoc updates, and 11-surface version sweep to `3.2.5`.
- What did not change: Core mathematical simulation logic (`src/core/` has 0 executable code changes; comments/JSDoc only), golden fixtures (`tests/fixtures/`), CLI `list-factors` schema, and `index.html` `<head>` boot inline `<script>` CSP SHA-256 hash.

### Document-Impact Table

| Path | Impact this release |
|---|---|
| package.json / package-lock.json | Version 3.2.5 |
| README.md / README-ja.md | Current-release marker (`v3.2.5`) + accuracy/wording fixes |
| CHANGELOG.md / CHANGELOG-ja.md | New latest `v3.2.5` entry + historical typo/wording fixes |
| index.html | meta/CSS queries/footer/`#capFooterUrl` (`3.2.5`), 22 `<label for>`, JA fallback sync, 3:4 share PNG spacing & `tabular-nums` cleanup |
| docs.html | meta (`3.2.5`), unused attribute cleanup, mobile 375px grid/table/KaTeX overflow fix |
| docs/internal/style-guide.md | Example CSS query strings (`3.2.5`) + Tailwind/tooltip doc sync |
| src/i18n.ts | `getAppVersion()` fallback (`3.2.5`) + JA/EN tooltip/wording refinements & `comparison.medianMaxUw` |
| src/cli.ts | `getPackageVersion()` fallback (`3.2.5`) + comment sync |
| src/comparison-ui.ts | `comparison.median_max_uw` → `comparison.medianMaxUw` at L83 + comment sync |
| src/app/actions.ts | `saveImage()` temporary chart export aspect ratio `1400px × 540px` + proportional fonts (restored in `try/finally`) + comment sync |
| src/ (other files), scripts/, tests/, vitest.config.ts | English code comments & JSDoc sync only (0 executable changes in `src/core/`) |
| css/style.css / css/tailwind.css / tailwind.config.cjs / tsconfig.app.json | Dead CSS removal, legend swatch color sync, `.comparison-table` consolidation, Tailwind content cleanup & rebuild, redundant tsconfig include removal |
| docs/guide/*, docs/reference/*, docs/explanation/* | Accuracy, completeness, wording, and KaTeX/marked compatibility fixes |
| docs/internal/testing-guide.md / docs/internal/release-checklist.template.md | Live test counts (53 files / 554 cases), currency formatting accuracy, version-agnostic template placeholder |
| tests/unit/i18n.test.ts | Updated expected tooltip text and `removedKeys` (`comparison.median_max_uw`) |
| docs/internal/release-checklist.md | Overwritten from template; `v3.2.5` H1, scope, and verification records |


## Release Identity / Metadata
- [x] Target release branch (release/vX.Y.Z) is checked out and separated from main — `release/v3.2.5` checked out from `main` (`7f22dae`)
- [x] Target version conforms to Semantic Versioning specification (MAJOR/MINOR/PATCH based on scope of changes) — PATCH `v3.2.5` (docs, comments, i18n wording, HTML/CSS/PNG layout fixes; zero breaking changes or new features)
- [x] package.json version is the target release version — `package.json` `"version": "3.2.5"` verified (`tests/unit/version-parity.test.ts` PASS)
- [x] package-lock.json top-level version is the target release version — `package-lock.json` top-level `"version": "3.2.5"` verified
- [x] package-lock.json packages[""].version is the target release version — `package-lock.json` `packages[""].version` `"3.2.5"` verified
- [x] src/i18n.ts getAppVersion() fallback is the target release version — `src/i18n.ts:648` returns `'3.2.5'`
- [x] src/cli.ts getPackageVersion() fallback is the target release version — `src/cli.ts:30` returns `'3.2.5'`
- [x] README.md current release marker is the target release version — `README.md:169` `**Current release: v3.2.5**` verified
- [x] README-ja.md current release marker is the target release version — `README-ja.md:169` `**現行リリース: v3.2.5**` verified
- [x] CHANGELOG.md latest entry is the target release heading — `CHANGELOG.md:8` `## [v3.2.5] - 2026-12-24` verified
- [x] CHANGELOG-ja.md latest entry is the target release heading — `CHANGELOG-ja.md:8` `## [v3.2.5] - 2026-12-24` verified

## README 3.0 Release Gate
- [x] README.md and README-ja.md have identical section structure and order — verified via `tests/unit/readme-parity.test.ts` (10/10 PASS)
- [x] Simulation Model contains exactly 7 concepts — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Features contains exactly 8 fixed items — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Privacy contains exactly 4 semantic sections — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Deliberate Scope contains exactly 3 intentional limitations — verified via `tests/unit/readme-parity.test.ts` PASS
- [x] Documentation Gateway in both READMEs matches `docs/manifest.json` and required destinations (verify directly against `docs/manifest.json`, not solely via `tests/unit/readme-parity.test.ts`) — directly cross-checked all 10 entries in `docs/manifest.json` (3 guide, 3 reference, 4 explanation) against `README.md` and `README-ja.md`
- [x] #currency-semantics anchor resolves — verified via `tests/unit/doc-links-integrity.test.ts` PASS
- [x] README screenshot asset exists at docs/assets/readme/fire-simulator-overview.png — verified file exists on disk and renders in HTML preview without 404
- [x] Disclaimer and License sections are accurate and synchronized across `README.md`, `README-ja.md`, and `docs/guide/overview.md` — verified synchronized across all three files

## Documentation Integrity
- [x] All README documentation links resolve — verified via `tests/unit/doc-links-integrity.test.ts` PASS
- [x] No forbidden obsolete documentation path is used by current README links — verified via `tests/unit/stale-paths.test.ts` PASS
- [x] testing-guide.md matches actual test structure — `docs/internal/testing-guide.md` verified synchronized with 53 files (46 unit / 7 integration) and 554 test cases
- [x] cli-usage.md examples match current CLI implementation and default/fixed-rate conventions (`tests/unit/cli-docs-parity.test.ts` PASS) — `tests/unit/cli-docs-parity.test.ts` (3/3 PASS)
- [x] No stale current-version marker remains across active version surfaces (excluding historical `CHANGELOG*.md` entries) — `git grep` for `3.2.4` outside `CHANGELOG*.md` returned 0 active hits (only unrelated npm dependency `symbol-tree@3.2.4` in `package-lock.json`)
- [x] docs/guide/overview.md is content-consistent with README.md source sections (Overview, Psychological Load, Privacy, Deliberate Scope, Disclaimer); README.md is the single source of truth and overview.md is synced one-way (developer-only sections such as Features / CLI / License / Documentation are intentionally excluded) — heading hierarchy and source sections verified synchronized with `README.md`
- [x] Confirm no internal agent/orchestration markers (e.g. internal workflow tokens, scratch paths, local-only directives) leaked into git-tracked public documentation or source diffs — full tracked-file scan confirmed 0 leaks

## CSS & Build Freshness Verification
- [x] `npm run build:css` executes cleanly — `tailwindcss@3.4.17` built `css/tailwind.css` cleanly in 484ms
- [x] `git diff --exit-code -- css/tailwind.css` passes with zero diff (CSS freshness OK) — exit code 0 verified after `npm run build`

## Automated Tests
- [x] `npm test` passes all tests — `Test Files 53 passed (53)` / `Tests 554 passed (554)` (`npm run test:coverage`: Stmts 99.36% / Branch 96.55% / Funcs 100% / Lines 99.87%)
- [x] Automated smoke tool passes (`node <local-smoke-tool>`) — headless Chromium browser smoke passed all 48 checks (`BROWSER_DONE 48`, `console.errors none`) and CLI smoke passed (`CLI_SMOKE_ALL_OK`)

## Simulation Tab
- [x] Results are displayed by clicking the "Run Simulation" button — verified via browser smoke `sim.run` PASS
- [x] The summary card displays the success rate, final total assets median, and target asset maintenance probability — verified via browser smoke `sim.summary` PASS
- [x] The total assets progression graph is rendered — verified via browser smoke `sim.assetChart` PASS
- [x] The downside focus toggle works (show only 50% or below) — verified via browser smoke `sim.downside` (`toggled false -> true`) PASS
- [x] "Save Image" succeeds — verified via browser smoke `sim.saveImage` PASS and 2160×2880 PNG capture (`06_share_png_ja.png`, `07_share_png_en.png`, `08_share_png_ja_cb_off.png`)
- [x] "Post to X" generates the correct URL — verified via browser smoke `sim.shareX` PASS
- [x] "Open same conditions in new tab" works — verified via browser smoke `sim.openTab` PASS
- [x] "Copy result URL" works — verified via browser smoke `sim.copyUrl` PASS

## Simulation Tab (New Risk Indicator Graphs)
- [x] The "Duration Below Initial Assets Probability" graph is rendered correctly — verified via browser smoke `risk.below` PASS
- [x] The "Consecutive Risk-Asset Sales While Below Initial Assets Probability" graph is rendered correctly — verified via browser smoke `risk.sell` PASS
- [x] The tooltip (ℹ️ icon) for the new graphs is displayed correctly in both Japanese and English — verified via `tests/integration/belowinit-charts.test.ts` and `src/i18n.ts` / `index.html` fallback sync
- [x] The X-axis and Y-axis labels for the new graphs are displayed in the correct units (years/%) — verified via `tests/integration/belowinit-charts.test.ts` PASS
- [x] The period and probability are displayed correctly when hovering the tooltip on the new graphs — verified via `tests/integration/belowinit-charts.test.ts` PASS
- [x] Confirm that the downside focus toggle does **not exist** on the new graphs (this is the intended specification) — verified via browser smoke `risk.noDownside` PASS
- [x] Language switching (Japanese ⇔ English) correctly switches the title, tooltip, and axis labels of the new graphs — verified via `tests/integration/belowinit-charts.test.ts` and browser smoke `en.switch` / `en.noJa` PASS

## Analysis Tab
- [x] Opening the Analysis tab displays the base scenario card — verified via browser smoke `an.base` PASS
- [x] Clicking a factor card selects/deselects it — verified via browser smoke `an.select` PASS
- [x] The number of selected factors and scenarios is updated correctly — verified via browser smoke `an.count` PASS
- [x] "Run Analysis" displays the comparison table — verified via browser smoke `an.run` PASS
- [x] The target table is displayed correctly — verified via browser smoke `an.target` PASS
- [x] Switching the evaluation metric updates the table and labels — verified via browser smoke `an.metric` PASS
- [x] Deselecting all factors disables "Run Analysis" and hides result cards (and programmatic run without factors reports `"No factors selected."`) — verified via browser smoke `an.empty` and `tests/integration/analysis-ui.test.ts` PASS
- [x] The "Edit conditions in Simulation tab" button switches tabs — verified via browser smoke `an.edit` PASS

## Comparison Tab
- [x] Opening the Comparison tab displays one scenario (in both Japanese and English) — verified via browser smoke `cmp.open` PASS
- [x] Adding, deleting, duplicating, and overwriting scenarios works correctly — verified via browser smoke `cmp.add`, `cmp.dup`, and `tests/integration/comparison-ui.test.ts` PASS
- [x] When "Cancel" is selected in the delete confirmation dialog, the scenario is not deleted — verified via browser smoke `cmp.cancelDel` PASS
- [x] The column order can be changed with the left/right move buttons — verified via browser smoke `cmp.move` PASS
- [x] A hint is always displayed as text at the top of the screen indicating that reordering is possible by dragging or using the menu button — verified via browser smoke `cmp.hint` PASS
- [x] The common seed and common path count can be changed — verified via browser smoke `cmp.common` PASS
- [x] An amber border pulse animation (`.clamp-feedback`) is displayed when an input value is clamped out of range — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] After entering a numeric value, pressing Tab moves focus to the next field — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] "Run All" executes all scenarios sequentially — verified via browser smoke `cmp.runAllDone` (`3 scenario card(s)`) PASS
- [x] All operation buttons are disabled during execution — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] Confirm that common settings (seed, path count) cannot be changed during execution — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] The progress display is updated during execution (the table is redrawn and the button text is updated upon completion of each scenario) — verified via `tests/integration/comparison-ui.test.ts` and browser smoke `cmp.runAllDone` PASS
- [x] In Japanese mode, "億円" is displayed to the right of the initial risk assets — verified via browser smoke `cmp.oku` PASS
- [x] In Japanese mode, "万円" is displayed to the right of the initial cash buffer — verified via browser smoke `cmp.man` PASS
- [x] In Japanese mode, "倍" is displayed to the right of the replenishment pace — verified via browser smoke `cmp.bai` PASS
- [x] In English mode, the currency unit is displayed correctly such as "M" or "K" — verified via `tests/unit/comparison-ui.test.ts` and browser smoke `en.units` PASS
- [x] In English mode, "x" is displayed to the right of the replenishment pace — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] Even after entering a numeric value in English mode and switching back to Japanese mode, the value is correct — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, increment/decrement step, min, and max values are also converted correctly — verified via `tests/unit/comparison-ui.test.ts` PASS
- [x] In English mode, the value is maintained even after editing targetAssetRatio — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] Horizontal scrolling and first column fixing work correctly on mobile displays — verified via `css/style.css` `.comparison-table-wrapper` / `.comparison-table` sticky rules and mobile Playwright verification
- [x] Confirm that the scroll position is maintained after the table is redrawn — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] Tooltips (ℹ️ icons) can be focused by keyboard — verified via `tabindex="0"` and `tests/integration/comparison-ui.test.ts` PASS
- [x] CB-related parameters are not editable (grayed out) for scenarios with CB OFF — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] GR-related parameters are not editable (grayed out) for scenarios with GR OFF — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] After editing a scenario name, the name on screen is immediately updated — verified via browser smoke `cmp.rename` PASS
- [x] Even if an external event such as a language switch occurs while editing a scenario name, the editing content is not lost, or focus is appropriately restored — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] When the "Run All" button is pressed while editing a scenario name, execution starts after the edited content is confirmed — verified via `tests/integration/comparison-ui.test.ts` PASS
- [x] Even if select boxes (fluctuation model, t-distribution degrees of freedom, inflation fluctuation model) are changed, the simulation can run without errors (no NaN errors in the console) — verified via browser smoke `cmp.selects` and `console.errors none` PASS
- [x] Repeatedly switching tabs (Simulation ⇔ Analysis ⇔ Comparison) does not cause tab content to overlap, and only one tab is always displayed — verified via browser smoke tab transitions PASS
- [x] Analysis tab sync check: Run in the Simulation tab → Confirm that the base scenario matches in the Analysis tab — verified via browser smoke `an.base` PASS
- [x] Variable declaration check: Confirm that no `ReferenceError` occurs in the browser's developer console (in particular, that no `comparisonTabBtn` undefined error occurs) — verified via browser smoke `console.ref` PASS
- [x] Language switch double-execution prevention: Confirm that even if the language switch button is clicked multiple times, redraws are not executed in duplicate — verified via `tests/unit/ui-helpers-lang-lock.test.ts` PASS
- [x] Final confirmation of table closing tags: Confirm that the order of `</tr></tbody></table></div>` is correct in the developer tools — verified in `src/comparison-ui.ts` template output and browser DOM inspection
- [x] Circular import check: Confirm that no error such as `TypeError: getParamsFromInputs is not a function` occurs in the browser console — verified via browser smoke `console.ref` and `console.errors none` PASS

## Browser & Responsive Verification
- [x] Normal operation in the latest version of Chrome — verified via headless Chromium (`BROWSER_DONE 48`, `console.errors none`) and subpath delivery smoke (11/11 PASS)
- [x] Mobile display (responsive) is not broken — verified 375×812 JA/EN main app and `docs.html` Mathematical Model (`scrollWidth === 375 === clientWidth`, plus 390×844 browser smoke `mobile` PASS)

## English Mode Verification

- [x] Clicking the language switch button "English" switches the UI to English — verified via browser smoke `en.switch` PASS
- [x] After switching to English mode, no Japanese text remains in the UI (except for the "日本語" button itself) — verified via browser smoke `en.noJa` PASS
- [x] The currency display in the Simulation tab is displayed in the correct units — verified via browser smoke `en.units` (`cash input=100`) and visual inspection of desktop EN summary
  - Form inputs (`unit.oku` / `unit.man`): Initial risk assets `1.0` `M`, Initial cash buffer `100` `K` (no `$` prefix)
  - Summary card condition rows: `$1 M` / `$100 K`
- [x] The "Final Assets (Median)" on the summary card is displayed correctly in English mode (e.g., `$5.5 M`) — verified via `src/app/summary.ts` and desktop EN visual inspection
- [x] The base values of the factors "Initial risk assets" and "Initial cash buffer" in the Analysis tab are displayed in the correct USD unit — verified via EN Analysis tab visual inspection (`$1M`, `$100K`)
- [x] In the target table of the Analysis tab, long factor names (e.g., "Initial cash buffer") do not overflow the cell without wrapping, and horizontal scrolling or ellipsis is used if they do overflow — verified via EN Analysis tab visual inspection
- [x] The decimal values entered manually do not disappear when operating the stepper button in English mode — verified via `tests/unit/ui-helpers-stepper.test.ts` PASS
- [x] The tooltip on the total assets graph displays the correct currency unit via `formatCurrency()` (no space before unit, e.g., `$1.5M`) — verified via `tests/unit/i18n.test.ts` and `src/i18n.ts`
- [x] The currency display in the PNG generated by "Save Image" conforms to English mode — verified via `07_share_png_en.png` (2160×2880) visual inspection (`$1M`, `$100K`, `$3K`, `$5.4M`)
- [x] The sharing functions "Post to X", "Copy result URL", and "Open same conditions in new tab" work correctly in English mode as well — verified via `tests/unit/share-x.test.ts` and Playwright EN share capture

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

- [x] `index.html` all version occurrences match target release version: — all 5 occurrences verified `3.2.5` (`tests/unit/version-parity.test.ts` PASS)
  - [x] `<meta name="app-version">` — `content="3.2.5"` at `index.html:8`
  - [x] `<link rel="stylesheet" href="css/tailwind.css?v=...">` — `css/tailwind.css?v=3.2.5` at `index.html:72`
  - [x] `<link rel="stylesheet" href="css/style.css?v=...">` — `css/style.css?v=3.2.5` at `index.html:73`
  - [x] Footer version span `<span>vX.Y.Z</span>` — `<span>v3.2.5</span>` at `index.html:1319`
  - [x] Image capture footer element `#capFooterUrl` (`| vX.Y.Z`) — `| v3.2.5</span>` at `index.html:1522`
- [x] `{VERSION}` placeholders resolve to the `meta[name="app-version"]` target release version (verify via `tests/unit/i18n.test.ts`, not `version-parity.test.ts`) — verified via `tests/unit/i18n.test.ts` (16/16 PASS)
- [x] `docs.html` meta tag matches target release version — `<meta name="app-version" content="3.2.5">` at `docs.html:7`
- [x] `docs/internal/style-guide.md` example query strings match target release version — `css/tailwind.css?v=3.2.5` and `css/style.css?v=3.2.5` at `docs/internal/style-guide.md:32`
- [x] Run exhaustive workspace text search (searching for the previous release version string, e.g., `<previous-version>`) to physically prove 0 missed occurrences across active executable, config, and non-historical doc surfaces (state explicitly that historical `CHANGELOG*.md` entries are excluded) — `git grep -n "3\.2\.4"` excluding historical `CHANGELOG.md` / `CHANGELOG-ja.md` returned 0 active occurrences (only unrelated transitive dependency `symbol-tree@3.2.4` in `package-lock.json`)
- [x] Run an actual semver allowlist scan across executable source files (`src/`, `index.html`, `docs.html`, `dist/cli.js`) and record the direct scan result (do not attribute solely to `tests/unit/version-parity.test.ts`) to verify zero unapproved semver literals remain — direct regex scan matched only target `3.2.5` (`src/i18n.ts:648`, `src/cli.ts:30`, `index.html:8,72,73`, `docs.html:7`, `dist/cli.js:808`), pinned CDN SRI versions (`html2canvas@1.4.1`, `sortablejs@1.15.2`, `chart.js@4.4.1`, `katex@0.16.11`), and SVG path coordinates; 0 unapproved literals

## README 3.0 & Documentation Human Inspection Preview

- [x] Generate authentic GitHub-style HTML preview files (EN / JA) using official GitHub Markdown API or equivalent parser. — generated EN and JA HTML previews via official GitHub Markdown API (`POST https://api.github.com/markdown`, `mode: gfm`)
- [x] Ensure embedded screenshot images (e.g. `./docs/assets/readme/*.png`) resolve correctly via `<base href="../../">` or automated asset copying, guaranteeing zero 404 broken images when opened in browser. — verified `<base href="../../">` resolves `docs/assets/readme/fire-simulator-overview.png` cleanly in headless Chromium screenshot capture
- [x] Provide browser-accessible links to the user for human inspection before PR creation. — preview links provided in release handover summary
- [x] Confirm that markdown elements (horizontal rules `---`, badges, code blocks, tables, images, anchor links) render cleanly without broken layout or raw syntax leaking. — visually inspected both EN and JA preview renders with clean layout and zero raw syntax leaks
