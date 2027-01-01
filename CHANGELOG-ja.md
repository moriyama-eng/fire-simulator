[English](./CHANGELOG.md) | [日本語](./CHANGELOG-ja.md)

# 変更履歴 (Changelog)

このプロジェクトのすべての顕著な変更はこのファイルに記録されます。
フォーマットは [Keep a Changelog](https://keepachangelog.com/ja/1.0.0/) に基づいています。

## [v3.2.7] - 2027-01-02

### 修正
- **サマリーカード・3:4 共有 PNG・分析タブ基準カードの表記統一**: `src/app/summary.ts`（`finalMedian`・`initialRiskAsset`・`initialCashBuffer`）および `src/app/actions.ts`（`capRiskAsset`）の独自金額整形を共通の `formatCurrency()` へ置き換え、`src/app/summary.ts` の月間取崩し額から `{ spacedEn: true }` を解除しました。これにより英語モードの全金額表記をスペースなし（`$0`・`$100K`・`$1M`・`$3K`・`$5.3M`、`$0 M` / `$0 K` / `$3 K` 解消）へ、日本語モードのリスク資産・最終中央値を小数第 1 位固定（`1.0億円`）へ統一しました。あわせて `src/analysis-ui.ts` の基準カードを `summary.grSettings`（EN `Guardrail`）および AR-1 変動インフレ表示（`summary.inflation.ar1` / `summary.inflation.fixed`）へ統一しました。
- **EN 版 3:4 共有 PNG 上段 KPI カードのベースライン整列・下端余白拡充**: `index.html` `#captureContainer` の上段 3 KPI カード見出し行を固定高 `h-[60px] shrink-0`・均一 `gap-2` で揃え、結果枠の `446px` 内寸バジェットを再配分（上段 `h-[188px]`・下段 `h-[128px]`、`<head>` インライン `<script>` CSP SHA-256 ハッシュおよび LF 改行は無変更維持）しました。日英ともに上段 3 カード主値の縦位置ズレ `0px`、第 3 カード副題下端余白 `20.31px`、`resScrollHeight === resClientHeight === 478` を達成しています。
- **ドキュメントビューア（`docs.html`）モバイル 375px の表列幅・横長数式スクロール体験・フォーカス視認性改善**: `docs.html` の旧モバイル `table` ルールを撤去し、`src/docs-app.ts` で Markdown 表（列数ティア `sm`/`md`/`lg`/`xl` 付き `.docs-table-shell`）および KaTeX display 数式（HTML5 妥当な `<span class="docs-math-shell">`）を非スクロール外側シェルでラップしました。実際に横溢れする要素にのみ `updateScrollableIndicators()`（`rAF`＋`document.fonts.ready`＋単一 `resize` リスナー）でエッジフェード・控えめなスクロールヒント・キーボード／ARIA 属性（`tabindex="0"`, `role="region"`, `aria-label`）を動的付与し、インセット `:focus-visible`（`outline-offset: -2px`）およびビューポート内封じ込め（`overflow: hidden`）により全主要ドキュメントでモバイル 375px の横溢れゼロ（`scrollWidth === 375`）を維持しています。

### 変更
- **比較タブ実行中 disabled UX の統一**: `src/comparison-ui.ts` および `css/style.css` で、実行中の行内チェックボックストグル 3 種親 `<label>`（`expenseChangeEnabled`, `cashBufferEnabled`, `guardrailEnabled`）・`#commonPathsInput`・`#addScenarioBtn`・`.drag-handle`・`.action-menu-trigger` の無効視覚表現（`opacity-50 cursor-not-allowed`、`.drag-handle:active` 競合解消、disabled ホバー時の色・背景変化抑止）を統一し、`css/tailwind.css` を再ビルドしました。
- **README ファーストビュー整備とスクリーンショット刷新**: `README.md`・`README-ja.md` から破損していた DeepWiki バッジを削除し、`docs/assets/readme/fire-simulator-overview.png` を最新 UI（`1400×1397`、英語 UI・実ブラウザ初期デフォルト Cash Buffer ON / `$100K`＋固定シード `123456`、心理的負荷 KPI・途中取崩し変更トグル・統一通貨表記入り）へ差し替えました。
- **内部ドキュメント同期**: `docs/internal/testing-guide.md`（54 ファイル / 567 ケース）、`docs/internal/release-checklist.template.md`（スペースなし USD 例示）、および `docs/internal/style-guide.md`（CSS クエリ文字列）を同期しました。

### 追加
- **UI/UX 統一・ドキュメントスクロール回帰テスト追加（567 テスト）**: `tests/unit/summary.test.ts`（+2）、`tests/unit/save-image.test.ts`（+1）、`tests/integration/analysis-ui.test.ts`（+2）、`tests/integration/comparison-ui.test.ts`（+1）、`tests/unit/docs-render.test.ts`（+3）を拡充し、全 54 ファイル / 567 テストケース（カバレッジ Stmts 99.36% / Branch 96.55% / Funcs 100% / Lines 99.87%）を達成しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、正規化済み入力に対するコア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.2.6 とビット単位で完全に一致します。**

## [v3.2.6] - 2026-12-25

### 修正
- **シミュレーションエラーアラートの接頭辞二重表示防止**: `src/app/actions.ts` に `formatSimulationAlertMessage()` を抽出し `runMain()` から利用するよう修正しました。`error.simFailed` や既に接頭辞を含むエラーメッセージで日英アラートの失敗接頭辞が二重表示されないようにしつつ、別種の例外や非 `Error` 値の詳細理由は維持されます。
- **公開・解説ドキュメントの正確性向上**: `README.md`・`README-ja.md`（数式を含む解説文書のドキュメントビューア閲覧推奨）、`docs/guide/getting-started.md`（比較タブの共通シード仕様）、`docs/reference/parameter-reference.md`（`expectedReturnNum`・`inflationRateNum` の UI 下限差分）、`docs/reference/headless-api.md`（`analysis-runner` との差分および比較タブ `setCommonSeed` のシード `0` クランプ）、`docs/explanation/analysis-methodology.md`（`guardrailRelease` 連動調整・`modifiedEp` 複製・`>= 95%` 時の `analysis.successRateHigh` メッセージ置換・`if (denom === 0)` 構文一致）、および `docs/explanation/mathematical-model.md`（現金バッファ補充の前提条件追記、KaTeX 全 41 数式エラー 0 描画確認済み）を実装実態へ同期しました。
- **CLI ヘルプ出力の整合**: `src/cli.ts` の `printHelp()` を更新し、`list-factors [--compact]`、`-h, --help`、`-v, --version`、および `--compact` の適用対象を実装と一致させました。

### 変更
- **UI 文言・ツールチップおよび初期 HTML フォールバック同期**: `src/i18n.ts` の日英ツールチップ・句読点・表記統一（`FIRE成功率`、`資産設定` / `Asset Settings`、`Expected inflation rate`、`Longest Underwater Period Probability`、`シミュレーション結果のURLリンクをコピー`、現金バッファ／ガードレール／分析／比較タブ各ツールチップ）を実施し、`src/core/state.ts` の dirty ツールチップフォールバック文字列を `button.tooltipDirty` と一致させました。あわせて `index.html` の `<meta name="description">` 日本語化と実在 12 キーの初期日本語フォールバック同期（`<head>` 内インライン `<script>` の CSP SHA-256 ハッシュおよび LF 改行コードは無変更維持）および `tests/fixtures/dom-snippet.html` の同期を行いました。
- **未定義クラス／未使用 CSS 清掃・コードコメント／JSDoc・内部ドキュメント同期**: 未定義残骸クラス `tooltip-{right,center,left}-align` 計 43 箇所（`index.html` 38 箇所、`src/app/summary.ts` 5 箇所）および未使用 `.spinner` / `@keyframes spin`（`css/style.css`）を削除し、`src/` 全 18 ファイル（計算コア 8 ファイルは 0 行変更）と単体テスト 6 ファイルのコメント・JSDoc・衛生項目を整備しました。あわせて `docs/internal/{testing-guide,style-guide,release-checklist.template}.md`（54 ファイル / 558 ケース同期および実行可能な Section 5.3 DOM テストパターン含む）を更新しました。

### 追加
- **エラー整形・CLI ヘルプ回帰テスト追加（558 テスト）**: 新設 `tests/unit/actions-error.test.ts`（日英 `error.simFailed`、別種 `Error` / `error.*`、接頭辞重複防止、非 `Error` 入力を検証する 4 ケース）および `tests/integration/cli.test.ts` の `--help` アサーション拡充（`-h`, `-v`, `--compact`）を追加し、全 54 ファイル / 558 ケース（カバレッジ Stmts 99.36% / Branch 96.55% / Funcs 100% / Lines 99.87%）へ拡充しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、正規化済み入力に対するコア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.2.5 とビット単位で完全に一致します。**

## [v3.2.5] - 2026-12-24

### 修正
- **公開・リファレンスドキュメントの誤記・抜け漏れ・不整合および KaTeX 描画の修正**: `README.md`・`README-ja.md`・`docs/guide/{overview,getting-started,cli-usage}.md`・`docs/reference/{parameter-reference,metrics-glossary,headless-api}.md`・`docs/explanation/{analysis-methodology,decision-timing,mathematical-model,reproducibility}.md`・`CHANGELOG*.md` を横断精査し、`calcAutoDf()` 境界式・AR-1 インフレのデフォルトと数式・各種クランプ仕様・`EPSILON` 破綻挙動・`docs/guide/overview.md` 見出し階層を実装実態へ同期しました。あわせて `docs/explanation/mathematical-model.md` で `marked` 構文解析により破損していた `\!` / `\%` / 未エスケープ `_` を修正し、全 39 個の KaTeX 数式がエラー 0・余分な `!` 表示 0 で描画されるようにしました。
- **3:4 共有 PNG レイアウトおよび Docs モバイル 375px 横溢れの修正**: `index.html` の `#captureContainer` と `src/app/actions.ts` の `saveImage()` を改善し、心理的負荷見出しの余白拡張（`mb-3.5`）、上段 3 KPI カードの頭揃え統一（`pt-3.5`）、チャート一時出力サイズの `1400px × 540px` 比率調整（右余白解消・`try/finally` 完全復元）、および `#captureContainer` 内 `tabular-nums` 解除による `html2canvas` 日付・数値字間崩れ解消を実施しました。また `docs.html` のモバイル 375px 横溢れ（`scrollWidth` 760px → 375px）を `#docs-main { min-width: 0 }`・`.katex-display` 横スクロール・`@media (max-width: 768px)` のトップバー省略および表横スクロールで修正しました。
- **UI ツールチップ・文言および初期 HTML フォールバックの同期**: `src/i18n.ts` の日英ツールチップ説明・サマリー文言・英語表記（`paths` / `10th percentile`）を整備し、`src/comparison-ui.ts` の内部キーを `comparison.median_max_uw` から `comparison.medianMaxUw` へ統一（`tests/unit/i18n.test.ts` 更新）、`index.html` の全 168 件の `data-i18n` / `data-i18n-html` 初期日本語フォールバック同期および `#autoDfDisplay` 初期値（`4.2`）更新を行いました。

### 変更
- **HTML アクセシビリティ・CSS・設定ファイルの整理**: `index.html` に 22 箇所の `<label for="...">` を追加し重複 `mb-3` を整理（`<head>` 内インライン `<script>` の CSP ハッシュおよび LF 改行コードは無変更維持）、`docs.html` の不要 `class="dark"` と冗長 `role="navigation"` を削除、`css/style.css` の未使用 5 ブロックと未到達 `.tooltip-*-align .tooltip-text` ルールを削除、分析タブ凡例スウォッチ色（`#ef4444` / `#818cf8`）を棒グラフと統一、`.comparison-table` の重複幅指定を統合、`tailwind.config.cjs` から `'./docs.html'` を除外（`css/tailwind.css` 再ビルド）、`tsconfig.app.json` の冗長な `"src/*"` を削除しました。
- **コードコメント・JSDoc および内部ドキュメントの同期**: `src/`（`src/core/` は実行可能コード変更 0 行）・`scripts/`・`tests/`・`vitest.config.ts` の英語コメント・JSDoc を最新実装へ更新し、`docs/internal/{testing-guide,style-guide,release-checklist.template}.md` を最新テスト構成（53 ファイル / 554 ケース）・通貨表記仕様・バージョン非依存テンプレートへ同期しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、正規化済み入力に対するコア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.2.4 とビット単位で完全に一致します。**

## [v3.2.4] - 2026-12-19

### 修正
- **分析タブ目標テーブルの下側フラット区間タイブレーク破綻・符号反転バグ修正**: `src/analysis-ui.ts`（`updateTargetTableContent()`）のソートを `factorValue` 昇順（同値タイブレーク: `metricValue` 昇順）へ改訂し、`targetValue` を跨ぐ全隣接区間 `[a, b]` から補間候補を算出（平坦区間 `denom === 0` は `baseVal` 最近接端点を選択）、全候補から `Math.abs(candidate - baseVal)` 最小を厳密不等号 `dist < bestDist` で決定論的に採用するよう修正しました。下側フラット（`final_p10_jpy = 0`・`worst10_max_dd = -1.0`）および境界クランプ片側フラット（`drawdown_trigger_pct`）での符号反転・誤補間を解消しました。
- **自動自由度パネルの `volatility = 0` 誤表示・ステッパー `NaN` 化・整数欄小数残存の修正**: `src/app/ui-helpers.ts`（`updateDfPanel()`）を `Math.max(0, safeNumber(volatilityInput.value, DEFAULTS.volatility))` へ修正し、`volatility = 0` 時に `calcAutoDf(0) = 30.0` を正しく表示するよう改善しました。`setupHybridInputs()` に共通ヘルパー `parseOrRestoreStepperValue()` を抽出し、空文字・空白（`Number("") === 0` の落とし穴回避）および不正文字列でのステッパー操作時に `"NaN"` が書き込まれないよう保護しました。あわせて `index.html` の `#simYearsNum` / `#simPathsNum` に `data-integer-only="true"` を付与しました（`<head>` 内ブート時インライン `<script>` および CSP ハッシュは無変更維持）。
- **Docs ビューアの Inter フォント読み込み・タイトル色・見出しスクロール余白・80ms タイマー世代ガード**: `docs.html` の `<style>` 内に `Inter`（`400 / 600 / 700 / 800`、`url('css/fonts/Inter-*.woff2')`）の `@font-face`、`.app-title`（`#a5b4fc`）、および `#docs-content h1..h4 { scroll-margin-top: 72px; }` を追加し、Vite 8 ビルド後の `dist/client/docs.html` で `<link rel="preload">` と `@font-face` のハッシュ URL が完全一致するよう修正しました。また `src/docs-app.ts` の 80ms ハッシュスクロールタイマー冒頭に `if (reqId !== loadRequestId) return;` を追加し、高速遷移時の旧ハッシュ誤スクロールを防止しました。
- **比較タブ実行中 `#commonSeedToggle` ロックおよび変換層 `simYears` クランプ対称化**: `src/comparison-ui.ts` にて実行中（`isRunning`）の `#commonSeedToggle` を `disabled` 化し、外側 `<label>` も `opacity-50 cursor-not-allowed` へ切り替えて視覚統一しました。また `src/comparison-runner.ts`（`convertComparisonParamsToLegacy()`）および `src/analysis-runner.ts`（`convertToLegacyParams()`）で `Math.max(1, Math.round(safeNumber(..., DEFAULTS.simYears)))` を先に算出してから `clampExpenseChangeYear()` へ渡す評価順序へ統一しました。

### 変更
- **未使用コード清掃およびドキュメント同期**: `src/comparison-ui.ts` の未使用 import 4 件（`getParamsFromInputs`, `formatPercent`, `formatYears`, `formatNumber`）と `OutputRowDef` / `OUTPUT_ROWS` の未使用プロパティ 2 件（`unitKey`, `isPercentage`）を削除しました。あわせて `docs/explanation/analysis-methodology.md`・`docs/reference/parameter-reference.md`・`docs/internal/testing-guide.md`（Section 1.1 および最新テスト件数）・`docs/internal/release-checklist.template.md`（README プレビュー中立表現）を実装実態へ同期しました。

### 追加
- **回帰テストスイート拡充（554 テスト）**: 新設 `tests/unit/ui-helpers-stepper.test.ts` および既存 5 スイート（`tests/integration/analysis-ui.test.ts`, `tests/integration/comparison-ui.test.ts`, `tests/unit/docs-render.test.ts`, `tests/unit/comparison-runner.test.ts`, `tests/unit/analysis-runner.test.ts`）に計 11 件の回帰テストを追加し、全 53 ファイル / 554 ケース（カバレッジ Stmts 99.36% / Branch 96.55% / Funcs 100% / Lines 99.87%）へ拡充しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、正規化済み入力に対するコア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.2.3 とビット単位で完全に一致します。**

## [v3.2.3] - 2026-12-18

### 修正
- **複数タブ並行実行時の言語切替ボタン参照カウント型排他ロック**: `src/app/ui-helpers.ts` の `state.ts` 非依存・Node 環境安全ポリシーを維持しつつ、冪等な解放クロージャを返す `acquireLangSwitchLock()` およびテスト用 `_resetLangSwitchLockForTest()` を導入しました。`runMain()`（`src/app/actions.ts`）・`executeAnalysis()`（`src/analysis-ui.ts`）・`runAllScenarios()`（`src/comparison-runner.ts`）の 3 経路を参照カウント方式へ統一し、並行実行中の片方が先に終了しても全実行が完了するまで `.lang-btn` の `disabled` を維持するよう修正しました。
- **分析タブ（OAT 感度分析）の因子クランプ統一と目標テーブル境界等号修正**: `FACTORS` 配列および CLI `list-factors` の JSON 出力スキーマを不変に保ったまま、`src/core/factors.ts` に別定数 `FACTOR_BOUNDS` および `clampFactorValue()` を追加し全 10 因子の境界（`drawdown_trigger_pct` / `guardrail_trigger_pct` / `guardrail_reduction_pct` の `[-100, 0]`、非負因子の `>= 0`、`expected_return_pct` / `inflation_rate_pct` の `>= -99.99`）を定義しました。`getGeneratedValues()`（`src/analysis-state.ts`）・`runAnalysis()`（`src/analysis-runner.ts`）・`updateTargetTableContent()` / `renderCompareCards()`（`src/analysis-ui.ts`）でクランプ済み実効値を統一使用し、目標テーブルの範囲外判定を `<=` / `>=` から `<` / `>` へ改訂（端一致を範囲内化）、重複境界や平坦区間（`denom === 0`）で基準値に最も近い最小変化量を安定選択するタイブレークを追加しました。
- **`volatility` 非負クランプ追加と比較・分析変換層の防御ガード統一**: `getParamsFromInputs()`（`src/core/params.ts`）・`normalizeHeadlessParams()`（`src/core/headless-params.ts`）・`convertComparisonParamsToLegacy()`（`src/comparison-runner.ts`）・`convertToLegacyParams()`（`src/analysis-runner.ts`）の全 4 経路で `volatility` へ `clampNonNegative` を対称適用しました。あわせて比較・分析の変換関数を `src/core/params.ts` の正典ヘルパー（`clampNonNegative`, `clampNonPositive`, `clampRange`, `clampMinDf`, `resolveGuardrailRelease`）へ統一しました。
- **Docs 数字始まり見出し ID のハッシュ自動スクロール修正および比較タブ `(自動)` 自由度表示同期**: `src/docs-app.ts` に `scrollToHashTarget()`（`document.getElementById(decodeURIComponent(hash.slice(1)))`＋不正エンコード・非 DOM ガード）を導入し、`#1-asset-update-log-normal-model` 等の数字始まり見出し ID での `SyntaxError` を解消しました。また `src/comparison-ui.ts`（`processInputValue()`）にて、`log-t` かつ `auto` モードで `volatility` を変更した際に表全体を再描画せず `t_df_manual` セルの `calcAutoDf(volatility)` 表示を即時同期するよう修正しました。

### 変更
- **未使用 i18n キー 5 件の削除と内部ドキュメント同期**: `src/i18n.ts` の JA/EN 双方から参照 0 件の 5 キー（`analysis.scenarioCount`, `analysis.estTime`, `chart.tooltip.dead`, `chart.tooltip.ddWorse`, `chart.tooltip.uwLonger`）を削除しました。あわせて `docs/internal/testing-guide.md`（スモーク検証ポイント数 `48` および最新テスト数・マップ）と `docs/internal/release-checklist.template.md`（amber border pulse 表記）を実態へ同期しました。

### 追加
- **回帰・プロパティテストスイート拡充（543 テスト）**: 新設 `tests/unit/ui-helpers-lang-lock.test.ts` および既存 10 スイート（`params.test.ts`, `headless.test.ts`, `pbt-core.test.ts`, `analysis-state.test.ts`, `analysis-runner.test.ts`, `analysis-ui.test.ts`, `comparison-runner.test.ts`, `comparison-ui.test.ts`, `docs-render.test.ts`, `i18n.test.ts`）に計 20 件のテストを追加し、全 52 ファイル / 543 ケース（カバレッジ Stmts 99.36% / Branch 96.36% / Funcs 100% / Lines 99.87%、`src/core/factors.ts` 100%）へ拡充しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、正規化済み入力に対するコア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.2.2 とビット単位で完全に一致します。**

## [v3.2.2] - 2026-12-15

### 修正
- **シミュレーション実行中の言語切替によるスプリットブレイン防止とボタン無効化**: `src/app/init.ts` にて `src/comparison-state.ts`・`src/analysis-state.ts` を静的 import して同期的な実行中判定 `isAnySimulationRunning()` を導入し、メイン・分析・比較のいずれかが実行中の場合は `setupLangSwitcher()` 冒頭で `setLanguage()` 呼び出し自体をブロック（`languageChanged` リスナー側にも多層防御ガードを維持し、動的 import の競合を解消）しました。あわせて `src/app/ui-helpers.ts` に Node 環境安全な `setLangButtonsDisabled()` を追加し、`runMain()`（`src/app/actions.ts`）・`executeAnalysis()`（`src/analysis-ui.ts`、`#runAnalysisBtn` 不在時の早期 return 順序是正および `errorMessage` を消去しない `AS.setRunning(false)` ガード付き）・`runAllScenarios()`（`src/comparison-runner.ts`）の実行中 `.lang-btn` を `disabled` 化、`css/style.css` に `.lang-btn:disabled` および `.lang-btn:hover:not(:disabled)` を追加しました。
- **ハイブリッド入力の小数第 2 位以降保持・URL 再現性およびステッパー境界対称性の修正**: `src/app/ui-helpers.ts` の `getPrecision()` を `Math.max(stepDecimals, valueDecimals)`（上限 `10`）へ改訂し、`countDecimals()` による IEEE-754 浮動小数点ノイズ・指数表記の正規化と `step="1.0"` / `step="5.0"` の明示 `.0` 保持を両立しました。EN モードの小数第 2 位入力（例: `2.55`, `1.75`, `1.25`）が `blur`・URL 復元（`applyParsedParams()`）・ステッパー操作で切り捨てられる不具合および範囲外クランプ時の不要なゼロ埋め（例: `-0.123` → `0.0`）を解消し、ステッパー `updateValue()` の `min`/`max` パースも `parseAttrBound()` ＋ `Number.isFinite()` に統一しました。
- **`saveImage()` / `copySimUrl()` の 2 秒タイマーによる dirty 状態・言語上書き防止**: `src/app/actions.ts` に `WeakMap` ベースの状態管理ヘルパー（`captureActionButtonState()`, `restoreActionButton()`, `scheduleActionButtonRestore()`）を導入し、成功後 2 秒タイマー・エラー `catch` 経路・`execCommand` フォールバック経路のすべてで初回 `originalHtml` の保護、`[data-i18n]` への現在言語再適用、および `getLastSimResult()` / `getIsRunning()` / `getIsResultDirty()` に応じた `disabled` / `title` 復元を行うよう修正しました。

### 変更
- **開発依存パッケージ更新（`@xmldom/xmldom` `0.9.8` → `0.9.12`）**: `package.json` および `package-lock.json` の `@xmldom/xmldom` を非推奨の `0.9.8` から最新安定版 `0.9.12` へ更新しました（`deprecated` 解消、`npm audit` 脆弱性 0 件、SVG サニタイザ完全互換確認済み）。

### 追加
- **回帰テストスイート拡充（523 テスト）**: `tests/integration/init-dirty.test.ts`・`tests/unit/ui-helpers-currency.test.ts`・`tests/integration/query-params.test.ts`・`tests/unit/save-image.test.ts`・`tests/unit/svg-sanitizer.test.ts` に計 8 件の回帰テストを追加し（全 51 ファイル / 523 ケース、カバレッジ Stmts 99.35% / Lines 99.87%）、`docs/internal/testing-guide.md` を同期しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、正規化済み入力に対するコア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.2.1 とビット単位で完全に一致します。**

## [v3.2.1] - 2026-12-15

### 修正
- **同一言語ボタン再クリックによる通貨入力破壊・`<input type="number">` 不正カンマ挿入の修正**: 現在表示中の言語ボタンを再クリックした際に通貨入力値および `min`/`max`/`step` が 10 倍・0.1 倍へ破壊される不具合に対し、3 層防御（`src/app/init.ts` `setupLangSwitcher()`、`src/i18n.ts` `setLanguage()` の `prevLang` 比較、`src/app/ui-helpers.ts` `convertCurrencyInputs()` の `dataset.currencyLang` 冪等性および言語ガード）を実装しました。あわせて `<input type="number">`（`monthlyExpenseNum`・`postChangeMonthlyExpenseNum`）へのカンマ挿入を廃止し、`initialCashBufferNum` も整数部のみカンマ区切りとすることで小数第 4 位以上の値消失を解消しました。
- **画面間の月間取崩し額フォーマット統一・入力クランプ是正・防御ガード強化**: `src/i18n.ts` に非有限数ガード付き共通ヘルパー（`formatMonthlyManNumber` / `formatMonthlyUsdK` / `formatMonthlyWithdrawal`）を抽出し、サマリーカード・分析タブ基準カード（`src/analysis-ui.ts`）・3:4 共有 PNG（`saveImage()` ON/OFF）・X 投稿文（`buildXShareText()` ON/OFF）で JA 小数 1 桁保持と EN `$0` 統一（極小値 `$20` の `$0K` 化およびツールチップ `$0 K` の解消）を実現しました。さらに、`setupHybridInputs()` の空文字デフォルト復元＋`cashBufferToggle` 連動と `min`/`max` null 安全パース、`runMain()` の実行前 DOM クランプ対称化（`monthlyExpenseNum` 追加・トグル OFF 時の `postChangeMonthlyExpenseNum` 非改変・範囲内小数丸めのリング非発火）、`WeakMap` による `flashClampRing()` タイマー競合解消、`src/core/params.ts`・`src/params-accessor.ts` の EN 省略時ロケール安全フォールバック統一、`src/core/simulation.ts`・`src/analysis-runner.ts` の非負／整数防御ガード、`saveImage()` の `getIsResultDirty()` ガード、`#expenseChangeToggle` の `aria-controls` / `aria-expanded` 同期、比較タブ EN `expense_change_year` 行の表記改善（`Change from (Year)`＋単位非表示）を実装しました。

### 追加
- **自動テスト網羅性の拡充（515 テスト）およびドキュメント・チェックリスト整合**: 新設 2 ファイル（`tests/unit/ui-helpers-expense-change.test.ts`・`tests/unit/save-image.test.ts`）および既存 13 ファイルに計 22 件の回帰・プロパティテストを追加し、全 51 ファイル / 515 ケース（カバレッジ Stmts 99.35% / Lines 99.87%）へ拡充しました（PBT 3/4 の途中変更不変量、高精度通貨往復変換、同一言語ボタン再クリック、`WeakMap` クランプリング競合、`saveImage()` ON/OFF 復元、分析／比較タブの途中変更経路、`runSinglePath` 直接呼出防御ガード、CLI T9 途中変更往復再現性を網羅）。`docs/reference/metrics-glossary.md`・`docs/explanation/decision-timing.md`・`docs/reference/parameter-reference.md`・`docs/explanation/analysis-methodology.md`・`docs/guide/getting-started.md`・`docs/internal/testing-guide.md`・`docs/internal/release-checklist.template.md`（`getPackageVersion()` 修正）を完全同期しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、正規化済み入力に対するコア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.2.0 とビット単位で完全に一致します。**

## [v3.2.0] - 2026-12-13

### 追加
- **月間取崩し額の途中変更機能（1回変更・コア / Headless API / CLI）**: `src/types/params.d.ts`・`src/core/params.ts`・`src/core/headless-params.ts`（25 → 28 パラメータ）・`src/core/simulation.ts` に後方互換な 3 パラメータ（`expenseChangeToggle`, `expenseChangeYear`, `postChangeMonthlyExpense`）を追加しました。変更開始年は誤解のない 1 始まり序数（`2〜シミュレーション年数`、デフォルト `16年目から`＝181か月目から、`t > Math.max(1, expenseChangeYear - 1) * 12` で切替）とし、変更後金額は開始時点の購買力（実質額基準）として既存の固定／AR-1 インフレ乗数を単一適用します。乱数消費順序（共通乱数法）を一切変更せず、OFF 時は `v3.1.1` とビット単位で完全一致します。
- **引き算の美学に沿った段階的表示 UI・他タブ連携・既存統一のクランプ挙動**: `index.html` の「資産設定」カード内・`初期月間取崩し額` 直下にインライン ON/OFF トグル（`途中で取崩し額を変更`）を配置し、ON 時のみ 2 入力（`変更開始 年目から`・`変更後の月間取崩し額`）とリアルタイム `取崩しスケジュール`（`1〜15年目` / `16〜30年目`、単年表記、増減率バッジ、固定／AR-1 インフレ注記）を展開します（`src/app/ui-helpers.ts`, `src/app/init.ts`）。境界フィードバックは既存入力と完全統一した自動クランプ＋0.5秒ローズ色リング（`simYearsNum` 打鍵途中の非破壊表示、`data-integer-only="true"` 丸め、`runMain()` 実行前 DOM 同期を含む）としました。あわせて `src/params-accessor.ts`・分析タブ（`src/analysis-*.ts`、OFF時デフォルト正規化によるキャッシュ保護および EN 因子ラベル統一）・比較タブ（`src/comparison-*.ts`、列別動的 `max`・`simYears` 連動・`.clamp-feedback`）へ完全対応しました。
- **URL 共有・3:4 共有 PNG・X 投稿文・テスト／ドキュメントパリティ（493 テスト）**: `src/core/url.ts`（OFF 時は `expChg*` 非出力、復元時の自己完結 `max` 整合）、`src/app/summary.ts`（EN `0.5 K` 小数保持）、`src/app/actions.ts`（`#captureContainer` の ON 時短縮表記＋EN `Withdrawal:` / `text-[22px]` と OFF 時確実復元、および小数最悪桁を含む日英全ケースで `<= 260` ウェイトを満たす `share.x.template.scheduled`）、`src/i18n.ts` を拡張しました。新規 `tests/unit/simulation-expense-change.test.ts` および `tests/unit/cli-docs-parity.test.ts` を含む 22 件のテストを追加（全 49 ファイル / 493 ケース）し、`docs/explanation/decision-timing.md`・`docs/reference/parameter-reference.md`・`docs/reference/headless-api.md`・`docs/guide/cli-usage.md`・`docs/internal/testing-guide.md`・`docs/internal/release-checklist.template.md`・`README.md`・`README-ja.md` を完全同期しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、途中変更 OFF 時のコア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.1.1 とビット単位で完全に一致します。**

## [v3.1.1] - 2026-12-08

### 修正
- **心理的負荷 KPI の「発生確率」表記統一とグラフ対応ツールチップ刷新**: 英語版 `worst10ConsecutiveSell`（90%タイル＝発生確率 10%）における `P10` 誤表記を修正し、サマリーカード・3:4 共有 PNG（`index.html`、`text-[22px] whitespace-nowrap` による 1 行収まり調整）・X 投稿文（`src/i18n.ts`）の心理的負荷ラベルを分布グラフ縦軸と整合する表記（JA UI: `発生確率10%` / `発生確率50%`、JA PNG・X: `確率10%` / `確率50%`、EN 全出力面: `10% Prob` / `50% Prob`）へ統一しました。心理的負荷ツールチップから `%タイル` 表記を廃し、対応する分布グラフの正式名称および破綻時は終了まで継続加算される仕様を明記しました（`chart.uw.tooltip` および `index.html` 静的フォールバックへも同期）。
- **サマリーカードのレイアウト・アクセシビリティ・ツールチップ反転修正**: 心理的負荷 KPI カード（`src/app/summary.ts`）をデスクトップ・モバイル共通の `flex-col` 構成＋`ℹ️` 全カード右上固定へ統一し、不自然な `↓` 矢印を撤去、モバイル見出しを `flex-col sm:flex-row` で整理してクリック／タップ誘導文言を明確化しました。兄弟配置のネイティブ `<button type="button">`（`z-10`、`focus-visible:ring-2`、i18n `aria-label`）と `.tooltip-container`（`z-index: 110`）による非ネスト A11y 構造へ刷新し、`FIRE 成功率` と未実行状態の `目標資産維持確率` への `ℹ️` 統一、`isDirty` 時の `opacity-60` 視認性向上、`#summaryCardContainer` への `[data-i18n]` 再適用スコープ限定、`formatMonthsAsYears()` の英語単位 `years` 統一、および `positionTooltip()`（`src/app/ui-helpers.ts`）の上端はみ出し時下側反転・ビューポートクランプを実装しました。
- **X 投稿文の可読性改善とドキュメントパリティ整合**: 日英 `share.x.template` を正式ヘッダー＋ ` | ` 区切りに統一（`$3K/mo` との `/` 衝突を解消）し、`tests/unit/share-x.test.ts` の加重文字数上限を一律 `<= 260` に整理しました。`tests/unit/summary.test.ts` および新規 `tests/unit/ui-helpers-tooltip.test.ts` を含め全 47 ファイル・471 ケースへ拡充し、`docs/reference/metrics-glossary.md`・`docs/reference/headless-api.md`・`docs/guide/cli-usage.md`・`docs/guide/getting-started.md`・`docs/internal/testing-guide.md` を実装と完全整合させました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、コア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.1.0 とビット単位で完全に一致します。**

## [v3.1.0] - 2026-12-06

### 追加
- **心理的負荷 KPI 集計指標（`worst10ConsecutiveSell`）**: `AggregatedMetrics`（`src/types/simulation.d.ts`）に元本割れ連続売却期間の下位10%点（90%タイル値・月数）を表す `worst10ConsecutiveSell` を追加し、`aggregateResultsProduction()`（`src/core/aggregation.ts`）で非破壊コピー＋`quickselectSafe`（未指定/空時 `0` フォールバック）により算出するようにしました。CLI のデフォルト標準出力スカラーサマリー JSON（`src/cli.ts`）にも追加し、`docs/reference/metrics-glossary.md` に定義を追記しました。
- **サマリーカードへの心理的負荷 KPI 追加とモバイル優先 UX**: `src/app/summary.ts` に心理的負荷 3 指標（最大下落率 下位10%・最長停滞期間 中央値・元本割れ連続売却 下位10%）の専用ブロックを追加しました。WCAG AA 準拠の閾値色分け（緑・黄・赤）、スマホ優先の DOM 順序（基本KPI → 心理KPI → パラメータ）、対応する CCDF グラフ（`#ddHistCanvas` / `#uwHistCanvas` / `#sellChartCanvas`）へのスムーススクロールとキーボード操作、最小 32×32px タップ領域・`stopPropagation` 付き `ℹ️` ツールチップ、未実行時 `-` プレースホルダによる CLS 防止、条件変更時（dirty）の `opacity-75` ディミングを実装しました。
- **3:4 単一シェア画像（PNG）再設計と保存完了トースト**: `#captureContainer`（`index.html`, `css/style.css`, `src/app/actions.ts`）をスマホ X タイムラインで判読しやすい 3:4（`1080×1440`、`scale: 2` で `2160×2880`）へ再設計し、基本 KPI 3 指標＋心理的負荷 KPI 3 指標（連続保存時の色クラスリセット付き）の 2 段 3 列グリッドとフォント下限（ラベル 24px 以上・心理KPI 40px 以上・基本KPI 48px 以上）を導入しました。PNG 保存成功後には X 投稿時の手動添付を案内する軽量トースト（`role="status" aria-live="polite"`）を表示します。
- **画像なし単体完結の X 投稿テキスト刷新と加重文字数テスト（466 テスト）**: `src/i18n.ts` の `share.x.template`（日英）を空行チャンク付きの単体完結構成（前提条件＋成功率＋心理的負荷 3 指標＋共有 URL）へ刷新し、`src/app/actions.ts` に純粋関数 `buildXShareText()` を切り出しました。`tests/unit/aggregation.test.ts`・`tests/unit/summary.test.ts`・新規 `tests/unit/share-x.test.ts` で 10 件のテストを追加（計 46 ファイル・466 ケース）し、日英・最大桁・CB ON/OFF すべてで X 加重文字数 240 以下（上限 280 に対し余白 40 以上）を自動保証するとともに、`docs/internal/testing-guide.md` のパリティを更新しました。

### 修正
- **現金バッファ OFF 時のシェア出力不整合を修正**: `src/app/actions.ts` の `saveImage()`（`#capCash`）および `shareToX()`（`buildXShareText()`）において、`cashBufferToggle` が OFF の際に裏設定値（例: `1,000万円`）ではなく、PNG では `OFF`、X 投稿では `(現金なし)` / `(No Cash)` を正しく出力するよう修正しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、コア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.0.4 とビット単位で完全に一致します。**

## [v3.0.4] - 2026-11-28

### 修正
- **コアパラメータのクランプ整合・Worker 堅牢化・実行時型安全性の向上**: `getParamsFromInputs`（`src/core/params.ts`）のクランプ境界（`initialRiskAsset`/`initialCashBuffer`/`monthlyExpense`/`volatility`/`replenishPace`/`infVol` `>= 0`、`expectedReturn`/`inflationRate` `>= -99.99`、`drawdown*`/`guardrailTrigger`/`guardrailRelease` `<= 0`、`guardrailReduction` `[-100, 0]`、`infAr` `[0, 1.0]`、`simYears` `>= 1`、`simPaths` `[5000, 50000]`、`seedNum` `[1, 99999999]`、`targetAssetRatio` `[0, 500]`、`simDfNum` `>= 2.5`）を `normalizeHeadlessParams` と統一し、`src/app/actions.ts` のランダムシード生成を `[1, 99999999]` 範囲内へ揃えるとともに、ガードレール解除閾値の DOM 書き戻し判定を `safeNumber` ベースへ更新しました。`simDf` / `usedDf` の下限クランプを `src/core/simulation.ts`・`src/simulation-engine.ts`・`src/headless.ts` で `2.5` に統一し、`src/core/aggregation.ts` の安全でない `as Float32Array` キャストを実行時変換へ置換、`src/simulation-engine.ts` に `simPaths <= 0` ガード・`worker.onmessageerror` 捕捉・`error.cause` 保持・完了時 100% 進捗通知・任意 `AbortSignal` 対応を追加、`normalizeHeadlessPercentiles` の真偽値/null/空文字除外を強化しました。
- **UI 安全性・アクセシビリティ・i18n・ドキュメントリンクの改善**: `saveImage()`（`src/app/actions.ts`）のスタイル・チャート設定変更を外側 `try / finally` で保護し、`src/docs-links.ts` のクエリ付き `.md` リンクでの `?` 二重付与を修正、`index.html` の `#simPathsNum` 重複 `max="50000"` 属性削除および 3 タブ UI への ARIA ロール（`tablist`/`tab`/`tabpanel`）付与、`languageChanged` 時の `renderAnalysisTab()` 二重実行解消、`src/i18n.ts` の未使用 14 キー整理（日英）・`cb.ddReplenish.tooltip` 英語訳の開始条件補完・`formatCurrency()` の USD 境界丸め（`$1K`/`$1M`/`$1B`）修正、および不要コード・誤コメントの整理を行いました。
- **セキュリティスクリプト・ビルド/CI・ドキュメントパリティの改善**: `scripts/lib/confinement.mjs` に中間ディレクトリ単位のシンボリックリンク検査と `internal;` の post-realpath / ENOENT チェックを追加し、`scripts/assert-client-bundle.mjs` と `scripts/smoke-subpath-server.mjs` で Worker URL 参照不一致時のサイレントパスを防止しつつ Vite 8 バッククォート出力に対応しました。`scripts/verify-cdn-sri.mjs` のタイマー解放を `finally` へ移動し、`scripts/copy-docs.mjs` のリトライを一時的 FS エラーに限定、CI（`test.yml` / `deploy.yml`）を `npm run test:coverage` 実行へ切替え（`pretest:coverage`・`timeout-minutes: 15` 追加、重複ステップ整理）、`vitest.config.ts` のデッド設定削除と `retry: 0` 化、未使用 `@types/sortablejs` と `tests/helpers/i18n-mock.ts` の削除、フィクスチャ生成スクリプト 3 件の Node 22+ 対応、および `README.md` / `README-ja.md` / `docs/guide/overview.md` への KaTeX 追記を含む各種ドキュメント整合性修正を実施しました。

### 追加
- **回帰テストスイートの拡充（456 テスト）**: `getParamsFromInputs` クランプ境界、`simDf`/`usedDf >= 2.5`、`runSimulation` エラー/中断/進捗、`Float32Array` 変換、USD 境界丸め、英語補充ツールチップ、`.md` クエリリンク、中間シンボリックリンク・`internal;` 閉じ込め、非一時 `copy-docs` 失敗、`belowinit-charts` / `comparison-ui` 実行検証など 13 件の単体・統合テストを追加しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は 100% 保持されており、コア計算結果は既存ゴールデンフィクスチャに対し v2.x および v3.0.0〜v3.0.3 とビット単位で完全に一致します。**

## [v3.0.3] - 2026-11-27

### 修正
- **破産後ドローダウン系列の統計歪みおよびレート下限ガード**: `src/core/simulation.ts` において破産月以降の `dds` 要素が `0`（0%）のまま残っていた不具合を修正し、`dds.fill(-1.0, t)` により破産後も `-100%` として一貫集計されるようにしました。あわせて `simulation.ts` と `headless-params.ts` に `expectedReturn`・`inflationRate`・`guardrailReduction` の安全な下限クランプを追加し、`normalizeHeadlessParams` の全 19 数値・5 真偽値パラメータに対する `NaN` / `±Infinity` / `null` / 空文字 / 非数値文字列 / `undefined` サニタイズを強化しました。
- **集計パーセンタイル順および CLI 引数パースの是正**: `src/core/aggregation.ts` で未ソート `percentiles` 入力時にも `multiSelectTrue` へ昇順 `ks` を渡すよう修正し、`50` が含まれない場合や空配列時にも最終月から真の中央値（`finalMedian`）を算出するようにしました。また `src/cli.ts` で暗黙のデフォルト `run` サブコマンド（`node dist/cli.js <file.json>`）をサポートし、値なし・フラグ誤消費の `--out` および JSON 配列ルートを終了コード `1` で拒否するようにしました。
- **フロントエンド状態管理・リーク・非同期レース・UI/セキュリティ不具合の修正**: `isResultDirty` を `src/core/state.ts` へ一本化し、「条件変更あり」警告バッジと共有ガードを復旧しました。`src/app/ui-helpers.ts` に孤立ツールチップ DOM・`scroll` リスナーの自動解放を導入し `src/comparison-ui.ts` の重複実装を削除しました。`src/docs-app.ts` の `loadDoc()` へ `AbortController` と世代番号ガードを追加しました。`runSimulation` に任意の `progressCallback?: ProgressCallback | null` 引数を追加してグローバル進捗コールバックの破壊を解消し、比較タブの再入ガード・分析実行中の言語切替ガード・英語モード現金バッファ OFF→ON 時の `$100K` 復元・分析タブ「シナリオ総数」二重表示解消・`asset.riskAsset.tooltip` 英語誤訳訂正・`s.error` HTML エスケープ・画像保存見出し `<svg>` アイコン保持・失敗時の `lastExecutedParams` 保護・ゼロ除算 `NaN` 防止・`window.open` への `noopener,noreferrer` 付与を実装しました。
- **ドキュメント整合性・検証スクリプト・CI 最小権限化・テスト修正**: `docs/reference/metrics-glossary.md` の停滞期間定義、`mathematical-model.md` / `reproducibility.md` の KaTeX インライン数式エスケープ、`headless-api.md` / `parameter-reference.md` の SPA 内 Currency Semantics 内部リンク、`getting-started.md` の見出し階層、`cli-usage.md` の終了コード、`testing-guide.md` の CI 記述およびテスト件数表を修正しました。`scripts/smoke-subpath-server.mjs` を `verifyConfinedPath` へ統一し、検証スクリプト 4 本を `fileURLToPath` 化、`.github/workflows/deploy.yml` の `build` ジョブ権限を `contents: read` へ最小化、`tests/unit/dev-middleware.test.ts` の偽陽性ストリーム検証を是正しました。

### 追加
- **回帰テストスイートの拡充（443 テスト）**: 破産後ドローダウン系列、Headless パラメータサニタイズ、未ソートパーセンタイル、CLI デフォルト実行、Dirty 状態同期、ツールチップ解放、HTML エスケープ、KaTeX 保持、実ストリーム開発ミドルウェア検証など 21 件の単体・統合テストを追加しました。

> **シミュレーションの生存判定（`successRate`）、最終資産中央値（`finalMedian`）、最大ドローダウン（`maxDD`）、最長停滞期間（`maxUW`）、および乱数再現性は v2.x および v3.0.0〜v3.0.2 とビット単位で完全に一致します（破産翌月以降の月次 `ddPercentileData` のみ `0` から `-1.0` へ是正）。**

## [v3.0.2] - 2026-10-31

### 修正
- **ドキュメントおよびコードコメント内の旧拡張子・履歴表記の刷新**: ドキュメント（`docs/`）、エントリ HTML（`index.html`）、ソースコードコメント（`src/`）、テストコード（`tests/`）に残存していた旧 `.js` 拡張子表記や過去のバージョン・イシュー番号参照を、現在の TypeScript 構成（`.ts`）に合わせて包括的に刷新・修正しました。
- **HTML ツールチップおよび CI トリガーの整理**: `index.html` 内の現金バッファ補充ツールチップにおける重複 `<span>` および不要な `data-i18n` 属性を除去しました。また、`.github/workflows/deploy.yml` の push トリガーを `[main]` ブランチのみに整理しました。
- **不要なアンビエント型宣言および未使用プロパティの削除**: `src/types/global.d.ts` 内の移行用アンビエントモジュール宣言（`declare module '*/...js'`）を全廃し、未使用の実行時間計測変数 `lastMainExecutionMs`、および比較タブの未使用プロパティ `isLowerBetter` を削除しました。

### 追加
- **旧パス混入防止およびドキュメントパリティ自動テストの強化**: `tests/unit/stale-paths.test.ts` にドキュメント・エントリ HTML・ソースコメント内の旧 `.js` モジュール名参照を網羅的に検知するテストを追加しました。また、`tests/unit/testing-guide-parity.test.ts` に `docs/internal/testing-guide.md` セクション 1.1 に記載された全対象モジュールおよびテストヘルパー・フィクスチャの実ファイル存在を自動検証するテストを追加しました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は完全に保持されており、計算エンジンのアルゴリズム・乱数生成順序は無変更で既存ゴールデンフィクスチャとビット単位で一致します。**

## [v3.0.1] - 2026-10-18

### 修正
- **UI および URL 経路における目標資産比率 0% の正常保持**: UI 入力欄で `targetAssetRatio` に `0`（または `0.0`）を入力した場合や URL クエリパラメータ（`tar=0.0`）から読み込んだ場合に、`||` による falsy 判定で既定値 100% に上書きされていた不具合を修正しました。`Number.isFinite` による判定に変更し、UI・CLI・URL の全経路で仕様（0〜500%）通り `0%` が維持されるよう統一しました。
- **`getParamsFromInputs` における既定値参照キーの不一致および入力フォールバックの是正**: `getParamsFromInputs` が `DEFAULTS` を参照する際に `expectedReturnNum` のように `...Num` 付きのキーで参照していたためキーが一致せず、省略・空文字・不正文字列・`null` 入力時に本来の既定値ではなく `0` にフォールバックされていた不具合を修正しました。型安全なキー対応表（`INPUT_TO_DEFAULT_KEY`）を導入して型安全性を担保するとともに、`safeNumber` を強化して `null`・空文字・空白・非数値文字列が正しく既定値へフォールバックされるようにしました。

> **シミュレーション計算アルゴリズムおよび数学的再現性は完全に保持されており、計算エンジンのアルゴリズム・乱数生成順序は無変更で既存ゴールデンフィクスチャとビット単位で一致します。**

## [v3.0.0]

### 追加
- **Vite ビルドシステムの統合構築**: クライアント静的成果物 (`dist/client/`) および ESM Web Worker (`src/worker.ts`) のビルド・開発基盤として Vite を導入。高速な HMR（Hot Module Replacement）および最適化された本番静的アセット出力を実現。
- **tsup による Node.js CLI バンドル**: `tsup` による `src/cli.ts` から独立実行可能な `dist/cli.js`（`#!/usr/bin/env node` バナー付き ESM 形式）へのバンドルパイプラインを確立（`npm run build:cli`）。既存 CLI コマンドライン機能および `package.json` の bin 互換性（`fire-sim`）を完全維持。
- **包括的な TypeScript 型定義体系**: シミュレーションモデル、パラメータスキーマ、計算結果、ファクター定義、UI 状態モデルにわたる厳格なドメインインターフェースおよび型定義を策定。
- **GitHub Pages デプロイパイプライン**: 最小権限トークンを設定した 2 ジョブ構成の GitHub Pages 自動デプロイワークフロー (`.github/workflows/deploy.yml`) を新設。相対ベースパス (`./`) によるサブパスホスティングおよびサブパス検証スモークを整備。
- **ドキュメント SPA の TypeScript モジュール化**: ドキュメントビューアを TypeScript (`src/docs-app.ts`, `src/docs-links.ts`, `src/url-utils.ts`) へモジュール化。KaTeX 数式レンダリング、Vite 開発用 Markdown ミドルウェア、アセットパスの境界封じ込め (Confinement)、SVG サニタイズ、SPA クライアントルーティングを実装。
- **42 テストスイートへの大幅拡充**: 自動テストスイートを 42 テストファイル・385 テストケース（単体テスト 35 件 / 336 ケース、統合テスト 7 件 / 49 ケース）へと拡充。パス封じ込め、開発ミドルウェア、ドキュメントリンク解決、LaTeX レンダリング、SVG サニタイズの網羅的検証を追加。

### 変更
- **コードベース全体の完全 TypeScript 化**: 全コンポーネントを JavaScript から TypeScript へ全面的に移行：
  - **コア計算エンジン**: `src/core/` 配下（乱数生成、シミュレーション、集計、パーセンタイル、フォーマット、状態管理、URL シリアライズ、パラメータ検証、ファクター定義）。
  - **CLI およびヘッドレス実行**: `src/cli.ts` および `src/headless.ts`。
  - **Web Worker**: `src/worker.ts`（Vite 標準の ESM Worker 解決を採用）。
  - **UI コントローラおよびサブシステム**: `src/app.ts`, `src/app/` コントローラ群, `src/analysis-*.ts`, `src/comparison-*.ts`, `src/i18n.ts`, `src/lang-detect.ts`。
  - **全 42 テストスイート**: 単体テスト 35 件および統合テスト 7 件の全テストファイルを `.test.ts` で構築。
  - 旧 `js/` ディレクトリおよびルート `cli.js` を完全削除・廃止。
- **Zero any 規約とソリューション参照ビルドによる厳格な型保証**: ソリューション参照構成（`tsconfig.app.json`, `tsconfig.node.json`, `tsconfig.tests.json`）と `tsc -b` を通じ、全プロジェクトで型エラー 0 件および `any` 型の完全排除（Zero `any`）を徹底。不確実な入力境界には `unknown` と型ガードによるナローイングを適用。
- **数学的再現性の完全維持（差分ゼロ）**: コア計算エンジンのアルゴリズム差分ゼロ規約を遵守。乱数生成順序、ループ構造、数式展開順序を完全に保持し、過去バージョンのゴールデンフィクスチャに対してビット単位（Bit-for-bit）の完全一致を検証・保証。

> **シミュレーション計算アルゴリズムおよび数学的再現性は完全に保持されており、シミュレーション結果は v2.x とビット単位で同一です。**

## [v2.9.0]

### 追加
- **プロパティベーステスト (PBT) スイート**: `fast-check` (^4.10.1) を導入し、固定シード (42) および 100 回試行による決定論的 PBT スイート (`tests/unit/pbt-core.test.js`) を構築。パーセンタイルの単調非減少性、パーセンタイル入力正規化のべき等性、Headless パラメータのクランプ上下限不変量、URL シリアライズ往復整合性を検証。
- **共通 Worker スタブヘルパー**: 再利用可能な `StubWorker` クラスを `tests/helpers/stub-worker.js` に抽出し、100% のステートメント・行・ブランチ網羅率を達成する単体テストを追加。
- **境界条件テスト拡充**: `tests/unit/comparison-state.test.js` における未登録シナリオ削除・上限 10 件超過複製、`tests/unit/random.test.js` における `alpha < 1.0` ガンマ生成、`tests/unit/simulation-edge-cases.test.js` における極限引き出し時の負残高補正テストを追加。

### 変更
- **テスト実行基盤の近代化 (Vitest 4.x)**: テストランナーを Vitest 4.1.11 および `@vitest/coverage-v8` 4.1.11 にアップグレード。デフォルト環境を `node` とし、DOM 依存テストのみ `// @vitest-environment jsdom` ディレクティブを指定する環境分離を導入してテスト実行を大幅に高速化。
- **非同期待機ユーティリティの委譲**: `tests/helpers/async-utils.js` を Vitest ネイティブの `vi.waitFor` に優先委譲するよう刷新し、診断メッセージの保持とフォールバックループを両立。
- **実行基盤および CI の近代化**: Node.js 要件を `>=22` に引き上げ (`package.json`, `package-lock.json`, `docs/guide/cli-usage.md`)、GitHub Actions CI に Node.js 22 および 24 のテストマトリックスを追加。

> **シミュレーション計算アルゴリズムおよび計算ロジックに変更はありません（コア計算ソースコードは無変更）。**

## [v2.8.7]

### 修正
- **バージョンフォールバックの同期と自動検証**: `js/i18n.js` の `getAppVersion()` フォールバック値を `'2.8.7'` に更新し、`tests/unit/i18n.test.js` に `package.json` との整合性を自動検証するテストを追加しました。
- **乱数生成順序ドキュメントの是正**: `docs/explanation/reproducibility.md` における決定論的乱数生成順序の記述を実装コードに合わせて是正しました（AR-1 インフレで 1 回の正規乱数、市場リターンで正規乱数または Student-t 乱数）。
- **コード衛生とスメル排除**: `js/analysis-state.js` 内の参照 0 件の未実装空関数 `_setAvailableFactorsForTest()` およびハック警告コメントを完全削除しました。`js/i18n.js` 内の `★` マーカーを除去し、`index.html` および `js/core/url.js` の過去バージョン依存コメントを実行順序の不変条件に集中した記述へ整理しました。
- **フィクスチャおよび CLI ドキュメントのクリーンアップ**: `tests/fixtures/analysis-dom-snippet.html` に残存していた日本語コメントを英語化しました。`docs/guide/cli-usage.md` の出力例 JSON における `meta` オブジェクトをプレースホルダー表記（`<semver>`, `<ISO 8601 UTC timestamp>`）に統一しました。
- **リリースゲートの堅牢化**: `docs/internal/release-checklist.template.md` に semver allowlist スキャン検査、`js/i18n.js` フォールバック検証、および構造化された Document-impact table 雛形を追加しました。

> **シミュレーション計算アルゴリズムおよび計算ロジックに変更はありません（コア計算ソースコードは無変更）。**

## [v2.8.6]

### 修正
- 内部: エージェントの痕跡（マーカー）を削除し、ハードコードされていた日本語テキストを i18n 変数に置き換えました。

## [v2.8.5]

### 追加
- **エンジンとアプリ接着の自動テスト**: RNG 生成器、`js/worker.js` の `runWorkerBatch` export、通貨入力変換、破産後 remaining months と AR インフレ完走、UI と headless の既定パーセンタイル差、分析の `error.noBase` / `error.noFactors` とレベル別 params、分析 UI の高成功率・範囲外表示、比較タブの削除 confirm キャンセル、`params-accessor`、日本語 URL の現金・支出フルループ、simulation-engine の Worker スタブ分割、サマリカード、init の dirty 配線（表示トグル除外を含む）。

### 変更
- **テストスイートの衛生**: 信号の薄い重複（i18n 全文スナップショットや analysis-full-flow の代替など）を削除・統合しました。ゴールデンフィクスチャ JSON は再生成していません。
- **testing-guide の現在形**: 件数とモジュール地図を Vitest 実測（28 ファイル / 263 件）に合わせました。大多数は `runSimulation` を mock し、engine スタブファイルを例外と明記しています。比較タブの削除 confirm キャンセルはカバー済みと記載しました。
- **Worker バッチの export**: `js/worker.js` のパス処理を `runWorkerBatch` として export しました。`onmessage` は薄いラッパで、Worker グローバルでのみ付与されます。`progress` / `complete` のメッセージ契約は変えていません。

> **シミュレーション計算アルゴリズムおよび計算結果に変更はありません**（100% 完全一致）。

## [v2.8.4]

### 変更
- **公開リリースチェックリストの用語**: 正本 `docs/internal/release-checklist.template.md` から実装フロー専用の工程識別子を除き、公開向けの工程名に置き換えました。手順自体は変えていません。リリース準備ではテンプレートから作業票を上書きし、実施した項目だけ記入します（未実施行は残してよい）。リリースゲートで残チェックを実施し、追跡ファイルの最終更新のあとコミットします。pull request では追跡ファイルを編集せず、draft を1本にまとめます。GitHub のリリースドラフトは pull request のマージ後にのみ作成します。過去の変更履歴項は書き換えていません。

> **シミュレーション計算アルゴリズムおよび計算結果に変更はありません**（100% 完全一致）。

## [v2.8.3]

### 修正
- **Analysisタブ 因子全解除時のUI挙動とデッドコード整理**: 分析結果カード（`#cardTarget`, `#cardCompare`）内の到達不能な0因子分岐デッドコードおよび未使用の `analysis.noFactors` 翻訳キーを削除しました。因子を全解除した際に結果カードが適切に非表示となり、「分析を実行」ボタンが非活性となる仕様をテストで保証しています。
- **CLIスモークテスト チェックリスト仕様文言の整合**: `docs/internal/release-checklist.template.md` のスカラーサマリー検証項目を現行の JSON フィールド仕様（`docs/guide/cli-usage.md` 準拠）に更新しました。

> **シミュレーション計算アルゴリズムおよび計算結果に変更はありません**（100% 完全一致）。

## [v2.8.2]

### 追加
- **GitHub Pages 向け Overview ドキュメント**（`docs/guide/overview.md`）: GitHub の README を開かずに `docs.html` へ流入した閲覧者向けの README 抜粋を追加しました。Overview、Psychological Load、Privacy（Local Processing / External Resources / Explicit Sharing / Automatic Transmission）、Deliberate Scope（Taxation / Variable foreign-exchange modeling / Social security / pension systems）、Disclaimer を収録しています。`README.md` を single source of truth とする片方向同期で、開発者向け README セクション（Features、CLI、License、Documentation など）は意図的に除外しています。

### 変更
- **docs.html の既定ドキュメント**: `?doc=` なしで `docs.html` を開いたときの表示を `guide/getting-started` から `guide/overview` に変更しました。明示的な `?doc=guide/getting-started` は従来どおりで、404 の戻り先も Overview としています。
- **ドキュメント manifest**: Guide カテゴリ先頭を `overview` にし、Pages のナビを新しいランディングに合わせました。
- **README ドキュメントゲートウェイ**: `README.md` と `README-ja.md` のドキュメント表に Overview を追加しました（宛先 10 件、英日パリティ維持）。
- **リリースチェックリスト運用**: 各リリース準備の開始時に `docs/internal/release-checklist.template.md` を `docs/internal/release-checklist.md` へ上書きコピーする運用としました。記号は `[x]`（一行の結果必須）、`[N/A]`（構造的理由のみ）、`[ ]`（接尾辞 `<result or reason>` を残す）とし、前版の `[x]` や結果の持ち越しは禁止しています。残 `[ ]` をゼロにするのは Release Phase（追跡ファイルを更新する最後の工程。完了後にコミット）です。Release Phase は PR 作成のみでリポジトリを編集せず、draft コミットを1本に squash し、コミットメッセージと PR タイトルを同一にします（`Release vX.Y.Z: A, B, and C`。直近のマージ済み Release PR から形式をコピー）。本文の中身は CHANGELOG、章立ては直近 Release PR（`Summary of Changes` / `Key Features & Updates` / `Verification Status`）に従い、GitHub のリリースドラフトはマージ後の Release Phase で作成します。

> **シミュレーションアルゴリズム・計算結果はビット単位で不変**（100% ビット一致）です。

## [v2.8.1]

### 変更
- **README 3.0**: `README.md` と `README-ja.md` をドキュメントゲートウェイとして再設計しました。13セクション構成: Hero、概要（心理的負荷サブセクション含む）、スクリーンショット、シミュレーションモデル（7コンセプトをひとつのモデルとして明示）、使い方（ブラウザUI / Analysis / Comparison / ヘッドレスCLI階層と `run` + `list-factors` サブコマンド）、主な機能（8項目固定タクソノミー）、プライバシー（4セクション: ローカル処理・外部リソース・明示的共有・自動送信）、意図的なスコープ制限（税制・為替変動・社会保障）、ドキュメント（9宛先）、バージョン/更新履歴、CLI、免責事項、ライセンス。英日パリティを全セクションで維持しています。

### 追加
- **スクリーンショットアセット** (`docs/assets/readme/fire-simulator-overview.png`): 1400×869・Simulation タブ・固定シード 123456・HEADLESS_DEFAULTS パラメータ値・対数正規分布モデル・パーセンタイル [10, 30, 50, 70, 90] でキャプチャした製品指向スクリーンショットです。FIRE成功率・最終資産（中央値）・目標資産維持率・総資産（パーセンタイル）チャートを表示しています。

> **シミュレーションアルゴリズム・計算結果はビット単位で不変**（100% ビット一致）です。
> READMEのみの変更リリース: アプリケーションコード、シミュレーションエンジン、Worker、ヘッドレス実装、CLI、CSS、テスト、既存ドキュメント本文への変更はありません。

## [v2.8.0]

### 変更
- **Tailwind CLI静的ビルド移行**: Tailwind Play CDN（`cdn.tailwindcss.com`）を完全撤去し、Tailwind CLI（`3.4.17` 完全固定）で事前ビルドした `css/tailwind.css` へ切り替えました（JS は100% ゼロビルドを維持）。
- **Inter フォントのセルフホスト化**: Inter v4.1 から 6 ウェイト（300, 400, 500, 600, 700, 800）を `pyftsubset` でサブセット化し `css/fonts/Inter-*.woff2` へ配置（SIL OFL ライセンス `css/fonts/OFL.txt` 同梱）。`index.html`・`docs.html` の両ページから Google Fonts（`fonts.googleapis.com` / `fonts.gstatic.com`）の参照を完全撤去しました。
- **`<html lang>` の同期**: `js/i18n.js` の `setLanguage(lang)` 実行時に `document.documentElement.lang` を同期更新するよう強化しました。

### 修正
- **FOUC（初回描画ちらつき）防止ゲート**: boot-time inline script とインライン CSS ゲート（`html.app-loading body { visibility: hidden; }`）を実装。手順23 `applyQueryParams(runMain)` 完了直後にゲートを解除（＋3000ms の安全弁）することで、非デフォルト言語での初回ペイント時のちらつきを完全に解消しました。

### リファクタリング
- **URL Options 純粋関数の分離**: URLパラメータ構築オプション生成処理を純粋関数 (`js/app/actions-url-options.js`: `getCopyUrlOptions`, `getShareUrlOptions`, `getCompareUrlOptions`) に分離し、`js/app/actions.js` 内の重複オブジェクトリテラルを排除しました。

### 変更 (CI)
- **CI ワークフロー & CSS 鮮度検証**: `.github/workflows/test.yml` を `actions/checkout@v5` および `actions/setup-node@v5` (Node 24 native) に更新。テスト実行前に `npm run build:css` と `git diff --exit-code -- css/tailwind.css` による生成物鮮度チェックを追加しました。

> **シミュレーションアルゴリズム・計算結果はビット単位で不変**（100% ビット一致）です。

## [v2.7.1]

### 修正
- **URL再現バグ（二重通貨変換）の修正**: 「結果URLをコピー」/「同じ条件で別タブを開く」で、コピー先タブのキャッシュ・支出値が元と異なる問題を修正しました。根本原因は `applyQueryParams` 内で `setLanguage` が呼ばれ `languageChanged` を dispatch、`applyParsedParams` がURL値を設定する前に `convertCurrencyInputs` が発火して二重変換が発生していたことです。

### 変更
- **言語のboot-time確定**: ページ読み込み時、ESMモジュール初期化より前に同期的に言語を確定するよう変更しました。`localStorage` 未設定のユーザーでは `navigator.language` を参照します。`localStorage` に言語設定済みの既存ユーザーの体験は不変です。
- **言語SSOT統一**: `globalThis.__currentLang` を言語状態の唯一の真実の源として統一しました。`params.js` が `localStorage` を直接参照していた問題を解消し、`i18n.js` の `getLanguage()` 経由で取得することでSSOT迂回と未捕捉例外リスクの両方を解消します。

### 追加
- **ヘッダーDocsリンクの拡張（SVGアイコン付与）**: ヘッダーのDocsリンクにドキュメントSVGアイコンを追加し、言語切替ボタンと視覚的に分離した独立スタイルへ変更しました。
- **`js/lang-detect.js`**: boot-time言語解決ロジックと同一仕様を持つ、純粋でテスト可能な `resolveInitialLang()` 関数をエクスポートする新規モジュールを追加しました。

### 変更（掃除）
- **Chart.js重複ロードの削除**: 無版のChart.js CDN `<script>` タグを削除しました（`@4.4.1` 固定版は維持）。
- **サマリーカードのCLS緩和**: `#summaryCardContainer` に外側ラッパー `div`（`min-height: 220px`）を追加し、シミュレーション結果表示前のCumulative Layout Shiftを軽減しました。

> **シミュレーションアルゴリズム・計算結果はビット単位で不変**（100% ビット一致）です。
> 言語解決の boot-time 化・URL再現バグ修正・Docs導線改善・バージョン整合の更新であり、計算ロジックおよびCLI出力スキーマの変更はありません。

## [v2.7.0]

### 追加
- **ドキュメント体系の再構築**: ドキュメントを4つの明確なカテゴリに分類・整理しました (`guide/` Getting Started, CLI Usage Guide / `reference/` Parameter Reference, Metrics Glossary, Headless API Reference / `explanation/` Mathematical Model, Reproducibility, Analysis Methodology, Simulation Decision Timing / `internal/` Release Checklist)。
- **汎用 Markdown ビューア (`docs.html`) の新設**: ビルドステップ不要で自己完結型のCDN駆動SPAビューアを構築しました。サイドバーナビゲーション、目次（TOC）自動生成、KaTeX数式レンダリング、`internal/` ドキュメントのセキュリティ遮断機能を備えています。
- **ヘッダーへの Docs リンク追加**: `index.html` のヘッダーバーに区切り線付きの視覚的に独立した "Docs" リンクを追加しました。

### 変更
- **タイトル表記とデザインの統一**: 全ドキュメントのタイトルを「FIRE Monte Carlo Simulator Docs」系へ統一し、ヘッダータイトルのグラデーション文字切り抜きを廃止して単色化クラス `.app-title` へ共通化しました。
- **数式導出の厳密化**: `docs/explanation/mathematical-model.md` の伊藤ドリフト調整の導出部を訂正し、12か月ホライズンの対数正規期待値公式 $E[\exp(\mu_{\text{annual}} + \sigma_{\text{annual}} Z)] = 1 + \mu_{\text{arith}}$ および厳密な幾何成長率式を明記しました。
- **ドキュメント・コード整合性検証**: 全9本の公開ドキュメントをシミュレーションコアおよび乱数生成器 (`js/core/**`) と照合し、SoTファイル参照および Student-t アルゴリズムの表記を訂正しました。

> **シミュレーションアルゴリズム・計算結果はビット単位で不変**（100% ビット一致）です。
> ドキュメント・UIタイトルデザイン・バージョン整合の更新であり、計算ロジックおよびCLI出力スキーマの変更はありません。

## [v2.6.1]

### 追加
- **README への「設計思想」節の追加**: `README.md` および `README-ja.md` に「設計思想」節を追加し、本シミュレータの中核軸（取崩し期の心理的負荷）、意図的な対象範囲の限定（税制・為替・社会保障）、および利用の深さに応じた3つのインターフェース（ブラウザUI、分析／比較タブ、ヘッドレスCLI）を明文化しました。

> **シミュレーションアルゴリズム・計算結果はビット単位で不変**（100% ビット一致）です。
> ドキュメント追記およびバージョン整合のみの更新であり、ロジック・CLI・出力スキーマの変更はありません。

## [v2.6.0]

### 追加
- **CLI出力への完全な来歴パラメータ（provenance params）の追加**: `run` の3つの出力モード（`--stdout`・ファイル・スカラーサマリー）すべてで、`params` フィールドが完全な正規化済み（clamp後）の入力パラメータを含むようになりました。キーは `HEADLESS_DEFAULTS` のキー集合でホワイトリストpickされます。従来は `simPaths`・`simYears`・`seedNum`・`currency` の4項目のみでしたが、`expectedReturn`・`volatility`・`useTDistribution`・各トグルフラグ等を含む全項目が出力されます。
- **スカラーサマリーへのトップレベル `percentiles` の追加**: 実行で使用した正規化済みパーセンタイル配列をスカラーサマリーのトップレベルフィールドとして追加しました。（`--stdout` およびファイル出力では `simResult` の展開により既に含まれていました。）
- **全出力モードへの `meta` フィールドの追加**: 3つの出力モードすべてに `meta` オブジェクトが付与されます。内容は `toolVersion`（semver文字列）と `generatedAt`（ISO 8601 UTC タイムスタンプ、`YYYY-MM-DDTHH:mm:ss.sssZ` 形式）です。
- **ラウンドトリップ再現性**: 出力の `params` をトップレベルに展開し、トップレベルの `percentiles` を付与して再投入すれば、同一の run を完全に再現できます。clampの冪等性によりビット単位一致が保証されます。
- **CLI責務境界の明文化**: `docs/cli-usage.md` に「CLI責務境界（設計方針）」セクションを新設しました。`analyze`/`compare`/`sweep` サブコマンド・CSV/グラフ出力・全パス生時系列出力・`--schema`・入力自動アンラップを「意図的に含めない」却下済み決定として記録し、将来の再提案を防止します。

> **シミュレーションアルゴリズム・計算結果はビット単位で不変**（100% ビット一致）です。
> CLI出力JSONスキーマの変更は**後方互換な拡張として意図的に実施**されており、
> 既存フィールドの削除・名称変更はなく、新規フィールドの追加のみです。

## [v2.5.0]

### 削除
- **分析タブの「ZIP出力 (ベータ)」機能**: 「ZIP出力 (ベータ)」ボタンおよび関連する全機能（`js/analysis-output.js`、`analysis-ui.js` の ZIP イベントハンドラ、`exportZipBtn` DOM 要素）を削除しました。
  - **理由**: CLI ツールの追加によりより堅牢なデータエクスポート経路が提供されたため、ブラウザベースの ZIP 出力機能を削除してツールを簡素化し、JSZip サードパーティ依存を除去しました。
  - **ユーザー影響**: 分析結果は引き続き分析タブの比較カードで確認できます。シミュレーション・分析ロジックへの影響はありません。
  - **技術的変更**: `index.html` から JSZip CDN `<script>` タグを削除。`analysis.exportZip`、`analysis.zipping`、`zipDone`、`error.noResult`、`error.noJSZip`、`error.zipFailed` の i18n キーを削除。

## [v2.4.2]

### 変更
- **総資産グラフ ツールチップの null ラベル統一**: 総資産グラフで値が null / undefined の場合の表示を言語共通で `label: —` (U+2014) に統一し、純粋関数 `formatAssetTooltipLabel` を抽出しました。
- **言語切替ボタンの表示整理**: 言語切替ボタンから `(experimental)` の表記を削除しました。
- **更新履歴の CHANGELOG 分離**: `README.md` / `README-ja.md` から過去の更新履歴を分離し、独立した `CHANGELOG.md` / `CHANGELOG-ja.md` に移行しました。あわせて月次処理順序の仕様記述を `docs/decision-timing.md` に統合しました。

## [v2.4.1]

### 変更
- **共通クランプヘルパーの抽出**: 単位に依存しない純粋クランプ関数（`clampSimPaths`, `clampNonPositive`, `clampNonNegative`, `clampRange`, `clampMinDf`, `resolveGuardrailRelease`）を `js/core/params.js` に切り出し、UI経路とヘッドレス経路で共通参照化しました。
- **トレースタグのクリーンアップ**: コメント本文の意味を維持したまま、内部トレースタグ（`M2`, `M4`, `M5`, `M6`, `M7`, `L1`）を除去しました。
- **テストスイートの拡充**: Worker↔Headlessのビット一致検証テスト（T8：1/3/8ワーカー並列構成）および共通クランプ関数の単体テスト（T10）を追加しました。
- **ドキュメント・CLI仕様記述の明確化**: CLIのstdout出力モード時における `outputFile` フィールドの挙動を明確化し、通貨セマンティクス対比表を追加しました。
- 外部UI仕様、シミュレーションアルゴリズム、計算出力値に変更はありません（100% ビット一致）。

## [v2.4.0]

### 追加
- **ヘッドレス実行関数 (`runSimulationHeadless`)**: Web Workerを使わずシングルプロセスで実行できる関数を追加しました。結果はWorker版とビット一致します。
- **CLI (`cli.js`)**: コマンドラインインターフェースを追加しました。`run` / `list-factors` サブコマンドに対応。フル結果を `.temp/fire-sim/` に、スカラーサマリーをstdoutに出力します。
- **入力単位**: 金額はすべて基本通貨単位（円またはドル）で受け取ります。固定レート換算（$1=100円）は行いません。
- 外部仕様（UI、シミュレーション結果、動作）に変更はありません。

## [v2.3.2]

### 変更
- **国際化対応 (i18n)**: すべてのドキュメント、コードコメント、Markdownファイルを英語に翻訳しました。
- **コードコメントのクリーンアップ**: 内部タグ（`Bug #NN`、`FIX-NN`、`REQ-NN`など）を削除し、自然な英語コメントに整理しました。
- 外部仕様（UI、シミュレーション結果、動作）に変更はありません。

## [v2.3.1]

### 変更
- **内部構造のリファクタリング**: `app.js` を機能別モジュール（state, charts, summary, ui-helpers, actions, init）に分割し、可読性・保守性を大幅に向上させました。
- **Chart.js エラー修正**: 言語切り替え時に発生していた `Cannot read properties of null` エラーを、`applyDownsideFocus` 関数にガード（`if (!chart || !chart.data) return;`）を追加して解消しました。
- **`buildCdfPoints` のインポート元の修正**: `buildCdfPoints` のインポート元を `app.js` から `app/charts.js` に修正し、テストの保守性を改善しました。
- 外部仕様（UI・シミュレーション結果・動作）に変更はありません。

## [v2.3.0]

### 追加
- **新リスク指標（初期総資産割れ関連グラフ）の追加**:
  - シミュレーションタブに以下の2つのCCDF（相補累積分布関数）グラフを新設しました。
    - **初期総資産割れ 継続期間 発生確率**：総資産がシミュレーション開始時の初期総資産を下回っている状態が最長で何ヶ月継続するかの確率分布を可視化します。
    - **初期総資産割れ時 リスク資産連続売却期間 発生確率**：初期総資産割れが発生している期間中に、取崩し元としてリスク資産が連続して何ヶ月使われたかの確率分布を可視化します。
  - これらの指標により、ユーザーは資産の底値圏における心理的負荷や行動リスク（割れからの回復遅延やリスク資産の売却継続リスク）をより詳細に評価できるようになりました。
  - 既存の4つのグラフ（総資産推移・現金バッファ推移・最大ドローダウン・最長停滞期間）に加え、合計6つのグラフでリスクを多角的に分析できます。
- **内部データフローの拡張**:
  - `runSinglePath` の戻り値に `maxBelowInitPeriod` と `maxConsecutiveSellPeriod` を追加し、Worker間のバッファ受け渡しを実装しました。
  - `aggregateResultsProduction` が新指標を戻り値に含むようになり、グラフ描画とZIP出力の基盤が整いました。
- **テストスイートの拡充**:
  - 新指標向けに7つのユニットテストケースを `tests/unit/simulation.test.js` に追加し、ロジックの正確性を検証しました。
  - 新指標の再現性テスト用フィクスチャ（`reference-belowinit-results.json`）と生成スクリプト（`generate-belowinit-reference.js`）を追加しました。
  - 新グラフ描画と言語切替を検証する結合テスト（`tests/integration/belowinit-charts.test.js`）を追加しました。
  - 既存の再現性テスト（`reference-results.json`）は従来通りパスすることを確認済みです。

## [v2.2.0]

### 追加
- **比較タブの追加**:
  - 複数の独立したシナリオを横並びで設定・一括実行し、主要な出力指標を表形式で比較できます。
    - **注意**: デフォルトのシナリオ名（'Scenario 1'、'Scenario X'、'Copy of X'）は、ユーザー自身が編集・決定する「データ」であるため、言語切り替えによる自動翻訳の対象外（固定の英語ベース表記）となります。これにより、言語切り替え時にユーザーのデータが予期せず変質することを防ぎます。
  - 最大10シナリオまで追加可能で、シナリオの複製・削除・並び替えが可能です。
  - 「シミュレーションタブの値で上書き」ボタンで現在のシミュレーション条件を各シナリオに反映できます。
  - 英語モードでは通貨単位が自動変換され（100円 = $1 固定レート）、入力フィールドの横に「K」「M」などの単位ラベルが表示されます。
  - テストスイートを拡充し、比較タブ向けの単体テスト・結合テストを追加しました。

## [v2.1.0]

### 追加
- **目標資産維持確率の追加**:
  - シミュレーション終了時に、初期総資産（リスク資産+現金バッファ）の指定割合以上の資産を維持できる確率を計算・表示する機能を追加しました。
  - 資産設定に「終了時目標資産（％）」の入力項目を追加。100%の場合は元本維持確率に相当します。
  - サマリーカードに新指標として表示され、ZIP出力の CSV や JSON にも含まれます。
  - ※インフレ調整は行わない名目値での評価です（ツールチップに注意書きあり）。
- **英語モードの追加（実験的）**:
  - インターフェースの一部を英語に切り替え可能にしました（右上の言語ボタン：`English (experimental)`）。
  - 通貨表示は USD（$1 = 100円 固定レート）に変換されます。内部計算は日本円で行われるため、便宜上扱いやすい固定レートを採用しています。
  - **注意**: 英語モードは実験的な実装です。レイアウト崩れや未翻訳の箇所がある可能性があります。

## [v2.0.0]

### 追加
- **分析タブの追加**:
  - 主画面上部に「分析」タブを新設し、基準シナリオを基準とした One-way Sensitivity Analysis (OAT) を実行可能にしました。
  - 10種類の因子（リスク資産、支出、リターン、ボラティリティ、現金バッファ関連など）を選択し、5水準の感度分析が行えます。
  - 各シナリオの結果（FIRE成功率、最終総資産10%タイル、最大DD 10%タイル）を一覧表や因子別比較カードで視覚化します。
  - 分析結果は ZIP 形式でダウンロード可能で、summary.csv, comparison_summary.csv, metadata/*.json, manifest.json が含まれます。
  - 主画面の既存機能は変更していません。
- **テストスイートの拡充と文書整備**:
  - 分析タブ向けに4モジュール（analysis-state, analysis-runner, analysis-output, analysis-ui）の単体・結合テストを追加
  - 全20ファイル・約110テストケースの自動テストスイートを整備
  - テスト設計思想・フィクスチャ設計指針・追加ガイドを `tests/README.md` に明文化
  - メンテナンス不能な E2E テスト（Puppeteer/Playwright）を廃止し、インテグレーションテストに一本化

## [v1.10.0]

### 変更
- **集計処理のメモリ効率を大幅に改善**:
  - `aggregateResultsProduction` を逐次転置方式に変更し、5万パス時のピークメモリ使用量を削減しました。
  - 総資産 / 現金 / ドローダウンの3種類のバッファを同時に転置せず、1種類ずつ計算・解放することで、ブラウザのメモリ負荷を抑えています。
  - 計算アルゴリズムは変更していないため、シミュレーション結果はv1.9.0と完全に一致します。

## [v1.9.0]

### 変更
- **コード構造のリファクタリング**: 純粋なロジック（計算、パラメータ管理、URL構築など）を `js/core/` に分離し、テスト容易性と保守性を向上させました。
- **自動テストの導入**: Vitest + jsdom による単体テストと結合テストを構築し、計算ロジックの再現性やUIの状態遷移を自動検証できるようにしました。
- **URL構築ロジックの共通化**: 共有・比較・コピー機能で重複していたURL生成処理を `buildSimulationUrl` 関数に一元化しました。
- **状態管理の明確化**: 入力変更後のdirty状態とボタン制御を `state.js` に分離し、予期せぬ結果共有を防止するようにしました。
- **月次判定基準のドキュメント化**: すべての判定が支出後総資産ベースであることを `docs/decision-timing.md` に明文化しました。
- **CIパイプラインの導入**: GitHub Actions でプッシュ時に自動テストを実行するワークフローを追加しました。

## [v1.8.3]

### 変更
- **内部計算単位の変更（万円 → 円）**: すべての内部金額計算を「万円」から「円」に統一しました。UI上の表示単位（億円・万円）に変更はありません。
- **破綻判定の精度維持**: 単位変更に伴い破綻判定の閾値（EPSILON）を 1 円に調整しました。シミュレーション結果の挙動は従来と変わりません。
- **表示制御トグル操作時の挙動改善**: 「総資産推移」および「現金バッファ推移」グラフ上の「50%以下のみ表示」トグルを操作した際に、シミュレーション条件の変更警告（⚠️ 条件変更あり）が誤って表示される不具合を修正しました。

## [v1.8.2]

### 変更
- **初期リスク資産のデフォルト値修正**: デフォルト値をUI表示単位（万円）と統一し、フォールバック時の異常値発生を防止しました。
- **入力変更後の結果共有禁止（stale状態管理）**: シミュレーション実行後に入力値を変更すると、共有・保存・比較ボタンが無効化され、サマリーカードに警告が表示されます。再実行することで再有効化されます。これにより、現在の入力と異なる結果を誤って共有することを防ぎます。
- **月次処理順序の完全統一（全判定を支出後基準に統一）**: ガードレール発動/解除判定、現金バッファ使用判定、最高値更新、補充モード開始/終了、最大ドローダウン記録をすべて「支出後総資産（月末資産）」基準に統一しました。判定結果はすべて翌月の行動（支出額・支出元）に反映されます。
- **Worker エラー時の全停止対応**: 並列計算中にいずれかのWorkerでエラーが発生した場合、すべてのWorkerを安全に停止し、UIを正常に復帰させるように改善しました。
- **シミュレーション回数上限の統一**: UIと内部ロジックの上限値を 50,000回 に統一しました。
- **ステッパーボタンの操作性改善**: クリックによる単発増減に対応し、キーボード操作時のアクセシビリティを向上させました（長押し連続増減は維持）。

## [v1.8.1]

### 変更
- **UI フィードバックの改善**: 「画像を保存」機能実行後、ボタンに成功した旨が一時的に表示されるようになり操作感を向上しました。また、スマートフォンなどの狭い画面において、設定項目のツールチップが画面外にはみ出して見切れないようにレイアウトを修正しました。
- **安定性の向上**: シミュレーション実行中に稀にエラーが発生した場合に、処理が止まったままにならず即座にアラート通知されるようにフォールバック処理を強化しました。
- **コード品質の向上**: シミュレーションの内部計算で使用される数値の微小閾値（マジックナンバー）を定数化定義し、メンテナンス性を高めました。

## [v1.8.0]

### 追加
- **パーセンタイル入力の自動整形**: シミュレーション実行時に、パーセンタイル入力欄の内容を自動的に整形します。数字以外の文字・範囲外の値（0や100など）は除去され、重複削除・昇順ソートが適用されます。設定できるのは最大5本で、6件目以降は自動的に削除されます。
- **パーセンタイル線の色グラデーション刷新**: パーセンタイル線の色を、描画本数と順位に基づいて動的に決定する方式に変更しました。最小パーセンタイルが赤、最大パーセンタイルが緑となる 赤→橙→黄→黄緑→緑 のグラデーションが、1〜5本の描画本数に応じて自動的に最適化されます。
- **ダウンサイドフォーカス機能**: 「総資産推移」、「現金バッファ推移」の各グラフ右上に「50%以下のみ表示」トグルを追加しました。ONにすると50パーセンタイル以下の悲観〜中央値シナリオのみを表示し、下振れリスクに絞った分析が容易になります。グラフの再計算なしで即座に切り替えられます。デフォルトはOFF（全表示）です。
- **URLクエリパラメータ対応**: URLにクエリパラメータを付与することで、入力値を自動設定してページを開けるようになりました。`auto=1` パラメータを付与するとページ読み込み直後に自動実行されます。
- **「同条件の別タブを開く」ボタン追加**: シミュレーション実行後に表示されるボタンです。現在の入力条件と実行時の乱数シード値を固定したURLを別タブで開きます。別タブ側で条件の一部を変更して再実行することで、同じ乱数シーケンスによる厳密な比較シミュレーションが可能です。
