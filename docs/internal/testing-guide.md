# Test Documentation

## Terminology

- **CB (Cash Buffer)**: A risk-free asset drawn from during a market crash.
- **GR (Guardrail)**: A feature that automatically reduces spending when assets decline.
- **Factor**: A parameter targeted for sensitivity analysis (expected return, volatility, etc.). Currently 10 factors.
- **Level**: The stage of change for a factor. 5 stages: -2, -1, 0, +1, +2.
- **Base scenario**: The baseline simulation result with no changes to any factors (displayed as "Base Scenario" in the UI, referenced as `baseScenario` in code).

## 1. Test Overview

This project uses two layers of automated testing with Vitest + jsdom across 54 TypeScript test files.

| Layer | Directory | Execution Environment | Main Verification Targets | Count |
|---|---|---|---|---|
| Unit tests | `tests/unit/` | Vitest (node default; 17 files opt into jsdom) | Pure functions, core logic, state management, headless runner, docs parity | 47 files (477 test cases) |
| Integration tests | `tests/integration/` | Vitest (jsdom; cli.test.ts uses node) | DOM operations, UI state transitions, CLI subprocess execution | 7 files (81 test cases) |
| **Total** | `tests/` | Vitest | Full test suite coverage | **54 files (558 test cases)** |

### 1.1 Test Target Module Map

```
src/core/
├── aggregation.ts       → tests/unit/aggregation.test.ts
├── format.ts            → tests/unit/format.test.ts, tests/unit/pbt-core.test.ts
├── params.ts            → tests/unit/params.test.ts
├── percentile.ts        → tests/unit/percentile.test.ts, tests/unit/pbt-core.test.ts
├── random.ts            → tests/unit/random.test.ts
├── simulation.ts        → tests/unit/simulation.test.ts, tests/unit/simulation-edge-cases.test.ts, tests/unit/simulation-expense-change.test.ts
├── state.ts             → tests/integration/ui-state.test.ts, tests/unit/core-state.test.ts
├── url.ts               → tests/unit/url.test.ts, tests/unit/pbt-core.test.ts, tests/integration/query-params.test.ts
├── factors.ts           → tests/unit/analysis-runner.test.ts, tests/unit/analysis-state.test.ts, tests/unit/pbt-core.test.ts
└── headless-params.ts   → tests/unit/headless.test.ts, tests/unit/pbt-core.test.ts

src/app/
├── state.ts             → tests/integration/ui-state.test.ts, tests/integration/init-dirty.test.ts, tests/unit/save-image.test.ts, tests/unit/summary.test.ts
├── charts.ts            → tests/unit/chart-helpers.test.ts, tests/integration/belowinit-charts.test.ts
├── actions.ts           → tests/unit/share-x.test.ts, tests/unit/save-image.test.ts, tests/unit/simulation-expense-change.test.ts, tests/unit/actions-error.test.ts
├── actions-url-options.ts → tests/unit/actions-url-options.test.ts
├── ui-helpers.ts        → tests/unit/ui-helpers-currency.test.ts, tests/unit/ui-helpers-expense-change.test.ts, tests/unit/ui-helpers-lang-lock.test.ts, tests/unit/ui-helpers-stepper.test.ts, tests/unit/ui-helpers-tooltip.test.ts
├── summary.ts           → tests/unit/summary.test.ts
└── init.ts              → tests/integration/init-dirty.test.ts

src/
├── docs-app.ts          → tests/unit/docs-render.test.ts
├── docs-links.ts        → tests/unit/docs-links.test.ts
├── url-utils.ts         → tests/unit/url-utils.test.ts
├── worker.ts            → tests/unit/headless.test.ts (T8 runWorkerBatch), tests/unit/simulation-engine.test.ts
├── simulation-engine.ts → tests/unit/simulation-engine.test.ts
├── params-accessor.ts   → tests/unit/params-accessor.test.ts
├── analysis-state.ts    → tests/unit/analysis-state.test.ts
├── analysis-runner.ts   → tests/unit/analysis-runner.test.ts
├── analysis-ui.ts       → tests/integration/analysis-ui.test.ts
├── comparison-state.ts  → tests/unit/comparison-state.test.ts
├── comparison-runner.ts → tests/unit/comparison-runner.test.ts
├── comparison-ui.ts     → tests/unit/comparison-ui.test.ts, tests/integration/comparison-ui.test.ts
├── lang-detect.ts       → tests/unit/lang-detect.test.ts
├── i18n.ts              → tests/unit/i18n.test.ts
├── app.ts               → tests/integration/init-dirty.test.ts (boot)
├── headless.ts          → tests/unit/headless.test.ts
└── cli.ts               → tests/integration/cli.test.ts (via dist/cli.js)

scripts/ & build/
├── scripts/lib/confinement.mjs → tests/unit/confinement.test.ts, tests/unit/svg-sanitizer.test.ts
├── scripts/copy-docs.mjs       → tests/unit/copy-docs.test.ts
└── vite.config.ts (createDocsMiddleware) → tests/unit/dev-middleware.test.ts

tests/helpers/
├── async-utils.ts       → tests/unit/async-utils.test.ts
└── stub-worker.ts       → tests/unit/stub-worker.test.ts

Documentation & Repository Parity
├── README.md            → tests/unit/readme-parity.test.ts
├── docs/**/*.md         → tests/unit/doc-links-integrity.test.ts
├── cli-usage.md         → tests/unit/cli-docs-parity.test.ts
├── testing-guide.md     → tests/unit/testing-guide-parity.test.ts
├── stale paths sweep    → tests/unit/stale-paths.test.ts
└── version surfaces     → tests/unit/version-parity.test.ts
```

### 1.2 Coverage Targets

`vitest.config.ts` specifies the following coverage target collection:
1. `src/core/**/*.ts` (core 10 modules)
2. `src/analysis-state.ts`
3. `src/analysis-runner.ts`
4. `src/comparison-state.ts`
5. `src/comparison-runner.ts`
6. `tests/helpers/stub-worker.ts`
7. `tests/helpers/async-utils.ts`

Enforced coverage thresholds (`vitest.config.ts`): `statements >= 99.0%`, `branches >= 88.0%`, `functions >= 97.0%`, `lines >= 99.0%`.

The UI DOM layer (`src/app/*.ts`, `src/analysis-ui.ts`, `src/comparison-ui.ts`, `src/docs-app.ts`, `src/app.ts`) is verified by unit and integration tests.

### 1.3 Property-Based Testing (PBT)

Property-based testing is implemented in `tests/unit/pbt-core.test.ts` using `fast-check` (^4.10.1) with a fixed seed (42) and 100 iterations. It verifies mathematical invariants including:
- Percentile monotonic non-decreasing order
- Percentile normalization idempotence
- Headless parameter clamping bounds
- URL query parameter serialization round-trip fidelity

## 2. How to Run Tests

### 2.0 Build CSS (Tailwind CLI)

```bash
npm run build:css    # Build minified css/tailwind.css using Tailwind CLI (v3.4.17)
npm run watch:css    # Watch mode for CSS development
```

### 2.1 Run All Tests

```bash
npm install   # First time only
npm test      # Build CLI and run all tests with Vitest
```

### 2.2 Run Specific Tests Only

```bash
# Filter by test name pattern
npx vitest run -t "transposeFlat"

# Specific file only
npx vitest run tests/unit/format.test.ts
```

### 2.3 Check Coverage Report

```bash
npm run test:coverage   # Run tests with coverage report (npx vitest run --coverage)
# Open coverage/index.html in browser
```

### 2.4 Automatic Execution in CI

GitHub Actions (`.github/workflows/test.yml`) automatically runs on push to the `main` branch and pull requests across two jobs:
- `test` (`ubuntu-latest` / `node 22, 24`): typecheck, CSS freshness, client build (includes `copy-docs.mjs` and `assert-client-bundle.mjs`), CDN SRI verification, subpath smoke test, coverage-enforced test suite (`pretest:coverage` runs `build:cli`), and build artifact assertions:
```bash
npm run typecheck
npm run build:css
git diff --exit-code -- css/tailwind.css
npm run build:client
node scripts/verify-cdn-sri.mjs
node scripts/smoke-subpath-server.mjs
npm run test:coverage
node scripts/assert-build-artifacts.mjs
```
- `test-windows-confinement` (`windows-latest` / `node 22`): runs `npx vitest run tests/unit/confinement.test.ts tests/unit/copy-docs.test.ts` to validate Windows-specific path confinement and docs copy rules.

### 2.5 Browser Smoke Testing (Headless and Headful)

The project includes an end-to-end browser smoke test tool (`<local-smoke-tool>`) that verifies DOM interactions, simulation runs, Web Worker execution, subpath routing, docs SPA navigation, and SRI script loading against a real Chromium browser instance across 48 verification points.

#### Headless Mode (Default / CI)

Runs silently in headless mode for CI/CD and automated release gate checks without opening a graphical browser window:

```bash
node <local-smoke-tool>
```

#### Headful Mode (Visual UI Inspection)

Launches Chromium with a visible GUI window so that human operators can observe user interactions (buttons, tabs, inputs, scenario transitions, charts, and docs):

```bash
# Passing CLI flag directly
node <local-smoke-tool> --headful

# Or via environment variable
HEADFUL=1 node <local-smoke-tool>
```

#### Slow Motion Delay Configuration

To facilitate visual observation during headful runs, the tool supports an operation delay (slowMo) that slows down Playwright browser interactions:
- When `--headful` is active, slowMo defaults to `100ms`.
- When in headless mode, slowMo defaults to `0ms` (no delay).
- You can customize the delay using `--slowmo <ms>` or the `SLOWMO` environment variable:

```bash
# Direct node invocation
node <local-smoke-tool> --headful --slowmo 200

# Using environment variable (POSIX / bash / zsh)
SLOWMO=250 node <local-smoke-tool> --headful

# Using environment variable (Windows PowerShell)
$env:SLOWMO="250"; node <local-smoke-tool> --headful
```

When running in headful mode, pressing `Ctrl+C` sends `SIGINT` which gracefully closes Chromium and shuts down any spawned preview server to avoid leaving orphaned browser processes.

## 3. Test Design Philosophy

### 3.1 Specialization in Logic Verification (Principle of Independence from Actual Output)

Tests are specialized in verifying "that the calculation logic is correct,"
and their purpose is not to reproduce actual output. This is for the following reasons:

- If tests depend on actual simulation results, changes to the random number generation algorithm or
  parameter adjustments (including bug fixes) will frequently break the tests
- A design that verifies **the correctness of the logic** such as interpolation calculations and factor scale conversions,
  rather than the values themselves, is adopted
- Two frozen-seed gold canaries are the exception: UI `reference-results.json` (log-t, 1000 paths) and headless `headless-reference-results.json` (log-normal, input 1000 clamped to 5000). Do not mix their numbers. Do not add further numerical locks from unused JSON fields.

### 3.2 Test Fixture Design Guidelines

The numerical values used in tests are **arbitrary values for logic verification**.
They differ from actual simulation results (output from running with default parameters).

| Metric | Test Value (Example) | Actual Default Execution Result (Reference) |
|------|---------------|--------------------------------|
| Success rate | 93.23% | 93.10% |
| Final total assets median | 538,074,816 JPY | 535,045,024 JPY |
| final_p10_jpy | 39,342,408 JPY | 32,844,626 JPY |
| worst10_max_dd | -0.8055 | -0.8076 |

**Guidelines**:
- `makeBaseMetrics()` and `makeDummySimResult()` contain **approximate values not based on realistic distributions**,
  so they must not be used for the purpose of verifying statistical validity
- When it is necessary to change test values, carefully verify that it does not affect the logic being tested

> **⚠️ Important**: Non-50/10 percentile values (30, 70, 90) of `makeDummySimResult()` are convenience dummy values
> generated by simple proportion `Math.round(finalMedian * (pct / 50))`, and do not represent statistically
> correct distributions. Do not perform any statistical verification using these values.

### 3.3 Mock Strategy

- **`runSimulation` (simulation-engine.ts)**: Mocked in most tests (analysis, comparison, below-init charts, init-dirty, and similar). Those tests do not start a real Web Worker; they substitute `makeDummySimResult()` or another mock return value.
  Exception: `tests/unit/simulation-engine.test.ts` replaces the global `Worker` with a stub that calls production `runWorkerBatch`, then awaits production `runSimulation`. Constructing `new Worker(...)` is not a success condition.
- **`vi.resetAllMocks()`**: Executed in `beforeEach` of each test to completely remove
  the residual counter of `mockRejectedValueOnce`.

### 3.4 Handling Asynchronous Tests

Use the `waitFor` helper in `tests/helpers/async-utils.ts` (which delegates to Vitest's native `vi.waitFor` with custom timeout diagnostic formatting):
```typescript
await waitFor(() => {
  expect(element.classList.contains('hidden')).toBe(false);
}, { timeout: 5000 });
```
Since CI environments may be slower than local environments, extend the `timeout` as necessary.

## 4. Types of Tests and Conventions

### 4.1 Unit Tests (`tests/unit/`)

- Targets: Pure functions and state management modules under `src/core/`, plus app helpers, docs security/render modules, and repository parity checks
- Characteristics: Fast. Many cases are DOM-free pure functions running in `node`. 17 unit files opt into `@vitest-environment jsdom` (`actions-url-options`, `chart-helpers`, `comparison-ui`, `core-state`, `docs-render`, `i18n`, `lang-detect`, `params-accessor`, `save-image`, `simulation-engine` [also stubs global `Worker`], `summary`, the 5 `ui-helpers-*` files, and `url`)
- Naming: `{module-name}.test.ts`
- Examples: Correctness of parameter conversion, reproducibility of random seeds, percentile calculation

### 4.2 Integration Tests (`tests/integration/`)

- Targets: DOM operations, UI state transitions, event delegation, and CLI subprocess execution
- Characteristics: 6 DOM integration files run in a `jsdom` environment (5 DOM integration files load fixture HTML files and `comparison-ui.test.ts` injects inline container HTML into `document.body.innerHTML`); `tests/integration/cli.test.ts` runs in the default `node` environment invoking `dist/cli.js` via `execFileSync`
- Naming: `{feature-name}.test.ts`
- Examples: Toggle behavior of the factor selection UI, state transitions of the analysis execution flow, CLI end-to-end JSON output

### 4.3 Reproducibility Tests (`tests/unit/simulation.test.ts`)

- Special unit test: Compares the current implementation's output with the fixed-seed execution results from v1.8.3 saved in `tests/fixtures/reference-results.json`
- **Purpose**: To ensure that results have not changed during refactoring of the core calculation logic
- **How to generate reference data**: Run `node tests/fixtures/generate-reference.js` (and `node tests/fixtures/generate-belowinit-reference.js` for below-init metrics) under Node 22+
- **Note**: Reference data was generated with `paths=1000`. Since `getParamsFromInputs` clamps `simPaths` to 5000, `params.simPaths = 1000` is set directly in the test code to maintain consistency with this reference data.
- Headless T1 uses a **separate** fixture (`tests/fixtures/headless-reference-results.json`) and must not be compared to the UI reference numbers.

### 4.4 Comparison Tab Tests (`tests/unit/comparison-*.test.ts`, `tests/integration/comparison-ui.test.ts`)

- **State management** (`comparison-state.ts`): Scenario addition, deletion, duplication, movement; clearing results when common settings change; movement processing when the array is empty, etc.
- **Execution logic** (`comparison-runner.ts`): Parameter conversion, sequential execution, error handling, preventing interference of progress callbacks.
- **UI helpers** (`comparison-ui.ts`): Currency conversion (JPY ↔ USD), dynamic conversion of step/min/max in English mode, inverse conversion consistency, prevention of conversion of non-currency parameters.
- **Integration tests**: Scenario addition/deletion (including confirmation cancel, which leaves the scenario count unchanged), reordering, conditional disabling (inputs disabled and grayed out when CB/GR is OFF), prevention of NaN when changing select boxes.

### 4.5 About Continuous CI E2E Tests (Scope Distinction)

This project **intentionally does not maintain a full-feature End-to-End (E2E) test suite in GitHub Actions CI** using Puppeteer/Playwright. Instead, Playwright is used exclusively by the lightweight local release-gate browser smoke tool (`<local-smoke-tool>`, see Section 2.5).

**Reasons for not adopting full CI E2E suites**:
1. **Testing pyramid principle**: Sufficient regression coverage is obtained from unit tests (calculation logic) and
   integration tests (UI state transitions)
2. **Characteristics as a SPA**: All logic is completed client-side,
   and the additional verification value from running full browser E2E suites on every push is limited
3. **Maintenance cost**: Broad E2E suites break frequently when DOM structure or selectors change,
   and maintenance cost exceeds the incremental reliability gain
4. **CI execution time**: Downloading and running browser binaries slows down feedback on every push and PR

**Current verification layers**:
- Ensure logic and UI correctness on every push/PR with unit tests + integration tests (CI)
- Run the local Playwright browser smoke tool (`<local-smoke-tool>`) before releases (headless automated checks + optional headful visual inspection; see Section 2.5)
- Follow the [Release Checklist](./release-checklist.md) for pre-release manual and smoke verification

**Conditions for future reintroduction**:
- When integration with a backend API occurs
- When a feature dependent on browser-specific APIs such as Service Workers is added
- When the number of monthly active users exceeds 1,000 and the limitations of manual testing are felt

For manual test procedures before release, refer to [Release Checklist](./release-checklist.md).
Start each release-prep cycle from `release-checklist.template.md` (overwrite the working ticket; do not edit the template in place).

## 5. Guide to Adding Tests

### 5.1 Which Layer Should Tests Be Written In?

| What to Verify | Layer to Write In | Reason |
|---------------|-----------|------|
| Correctness of a calculation formula | Unit test | Pure functions do not require DOM |
| Parameter conversion | Unit test | Verify combinations of inputs and outputs |
| Button enabled/disabled | Integration test | DOM state confirmation is required |
| UI changes after a click | Integration test | Event delegation confirmation |
| State transitions of asynchronous processing | Integration test | Verify with waitFor + mock |
| Actual browser display | Manual smoke test | Cost-to-benefit ratio is low |

### 5.2 How to Create Fixtures

```typescript
import { makeBaseMetrics, makeScenarioPoint, makeDummySimResult } from '../helpers/analysis-fixtures.js';

// Basic metrics (default values)
const metrics = makeBaseMetrics();

// Overwrite specific values
const customMetrics = makeBaseMetrics({ success_rate_pct: 85.0 });

// Scenario point (pair of level and result)
const point = makeScenarioPoint(-2, { final_p10_jpy: 20000000 });

// Dummy simulation result
const simResult = makeDummySimResult({ finalMedian: 500_000_000 });
```

### 5.3 DOM Test Patterns

```typescript
import { readFileSync } from 'node:fs';
import { vi, beforeEach, it, expect } from 'vitest';
import { renderAnalysisTab, setupAnalysisEventDelegation, _resetDelegationForTest } from '../../src/analysis-ui.js';
import * as AS from '../../src/analysis-state.js';
import { runSimulation } from '../../src/simulation-engine.js';
import { makeBaseEffectiveParams, makeDummySimResult, makeBaseMetrics } from '../helpers/analysis-fixtures.js';

vi.mock('../../src/simulation-engine.js');
const runSimulationMock = runSimulation as unknown as ReturnType<typeof vi.fn>;

// Read fixture HTML
const fixtureHtml = readFileSync('tests/fixtures/analysis-dom-snippet.html', 'utf-8');

beforeEach(() => {
  document.body.innerHTML = fixtureHtml;
  vi.resetAllMocks();
  _resetDelegationForTest();
  AS._resetStateForTest();
  AS.setBaseContext({ summary: makeBaseMetrics() }, makeBaseEffectiveParams());
  runSimulationMock.mockResolvedValue(makeDummySimResult());
  setupAnalysisEventDelegation();
});

it('toggles state on click', () => {
  renderAnalysisTab();
  const card = document.querySelector<HTMLElement>('[data-action="toggle-factor"]');
  card?.click();
  renderAnalysisTab();
  expect(document.querySelectorAll('.factor-select-card.selected').length).toBe(1);
});
```

### 5.4 Known Constraints and Precautions

- **Avoid `vi.mocked()`**: Access mock function properties (`.mock.calls`, etc.) or typed mock helpers directly for consistency across test files
- **Cleanup in `afterEach`**: Since `vi.resetAllMocks()` is executed in `beforeEach`,
  cleanup of mock state within test functions is unnecessary (completely reset at the start of the next test)
- **Countermeasure for undefined `window.alert`**: In the test environment, `window.alert` may not exist,
  so existence confirmation and temporary definition are required before creating a spy
- **Asynchronous assertions**: Use the `waitFor` helper and set the timeout appropriately
  (considering that CI environments may be slower than local environments)

## Additional Headless, CLI, and Clamp Tests

| Test ID | File | Description |
| --- | --- | --- |
| T1 | tests/unit/headless.test.ts | Reproducibility: `normalizeHeadlessParams` + `runSimulationHeadless` results match `tests/fixtures/headless-reference-results.json` |
| T2 | tests/unit/headless.test.ts | Determinism: Two runs with identical params produce identical `successRate` / `finalMedian` / `totalPercentileData` |
| T3 | tests/integration/cli.test.ts | CLI integration: `node dist/cli.js run <file>` scalar key validation, file generation, `--out` auto directory creation |
| T4 | tests/integration/cli.test.ts | Float32Array conversion: `--stdout` output `totalPercentileData[0]` is a plain array |
| T5 | tests/integration/cli.test.ts | list-factors: Output `factors` count and `paramKey` values match `FACTORS` |
| T6 | tests/unit/headless.test.ts | currency=USD: verifies `result.currency === 'USD'` with USD base-unit inputs |
| T7 | tests/unit/headless.test.ts | normalizeHeadlessParams: HEADLESS_DEFAULTS fallback, clamp boundaries, guardrail cross-validation, boolean defaults, simDfManual=false |
| T8 | tests/unit/headless.test.ts | Worker vs Headless equivalence: Bit-for-bit output match for numWorkers in [1, 3, 8]. Path work calls production `runWorkerBatch` from `src/worker.ts`. Split/merge orchestration stays in the test. Does not start `new Worker`. |
| T9 | tests/integration/cli.test.ts | CLI round-trip: re-running with output `params` + `percentiles` produces identical results |
| T10 | tests/unit/params.test.ts | Shared clamp helpers: Unit tests for pure clamp functions (`clampSimPaths`, `clampNonPositive`, `clampNonNegative`, `clampRange`, `clampMinDf`, `clampExpenseChangeYear`, `resolveGuardrailRelease`) |

### Test Data

`tests/fixtures/headless-reference-results.json`: Reference data for T1. Regeneratable via `node tests/fixtures/generate-headless-reference.js`.
Note: The generation script passes `simPaths: 1000`, which is clamped to `5000` by `normalizeHeadlessParams`.

