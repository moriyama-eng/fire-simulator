[English](./README.md) | [日本語](./README-ja.md)

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/moriyama-eng/fire-simulator)

# FIRE Monte Carlo Simulator

A browser-based Monte Carlo simulator for exploring retirement asset sustainability under uncertain market returns, inflation, spending, and portfolio conditions.

---

## Overview

FIRE Monte Carlo Simulator is a browser-based tool that runs Monte Carlo simulations to explore retirement asset sustainability under user-defined financial assumptions.

Users provide inputs including initial assets, monthly spending, expected return, volatility, inflation rate, and related strategy settings. The simulator produces probabilistic retirement-asset outcomes across thousands of simulated paths.

The browser UI supports interactive exploration of results. The headless CLI provides reproducible single-run execution with JSON output. For detailed mathematics and operational rules, see the [Documentation](#documentation) section.

### Psychological Load

This simulator is designed around the psychological burden of the drawdown phase — the anxiety of watching invested assets decline after retirement — rather than around maximizing returns. Features such as the cash buffer, spending guardrail, and tail-risk visualization (maximum drawdown / underwater period) all exist to make this psychological risk tangible and manageable.

---

## Screenshot

![FIRE Monte Carlo Simulator — Simulation tab with completed results](./docs/assets/readme/fire-simulator-overview.png)

---

## Simulation Model

The simulator uses **one simulation model** composed of the following seven concepts:

- **Log-normal return model** — Models standard asset return variability using a log-normal distribution. See [`docs/explanation/mathematical-model.md`](./docs/explanation/mathematical-model.md).
- **Ito drift adjustment** — Reconciles arithmetic expected return with geometric return reduced by volatility drag (volatility drag correction per Ito's Lemma). See [`docs/explanation/mathematical-model.md`](./docs/explanation/mathematical-model.md).
- **Log-t / Student-t return model** — Provides a heavier-tailed return distribution to capture fat-tail market risks that the log-normal model underestimates. See [`docs/explanation/mathematical-model.md`](./docs/explanation/mathematical-model.md).
- **AR-1 inflation model** — Models inflation dynamics using a first-order autoregressive (AR-1) process, capturing mean-reversion observed in historical inflation data. See [`docs/explanation/mathematical-model.md`](./docs/explanation/mathematical-model.md).
- **Cash-buffer dynamics** — Governs asset drawdown rules using a cash buffer: when total-asset drawdown from the prior peak reaches or falls below the drawdown trigger threshold, spending is drawn from the cash buffer rather than directly from risk assets. See [`docs/explanation/decision-timing.md`](./docs/explanation/decision-timing.md).
- **Spending guardrail mechanics** — Adjusts monthly spending in response to drawdown events: spending is reduced when total-asset drawdown from the prior peak reaches or falls below the guardrail trigger and restored when recovery conditions are met. See [`docs/explanation/decision-timing.md`](./docs/explanation/decision-timing.md).
- **Drawdown / underwater measurement** — Measures and visualizes maximum drawdown from all-time highs, underwater / recovery periods, and below-initial-asset risk durations across simulated paths.

---

## Ways to Use It

**One simulation model, multiple ways to use it.**

### Browser UI

Available at [GitHub Pages](https://moriyama-eng.github.io/fire-simulator/) — no installation required.

- **Simulation** — Run the core Monte Carlo simulation interactively and explore probabilistic retirement-asset outcomes.
- **Analysis** — Analyze simulation results in depth within the browser UI.
- **Comparison** — Compare multiple scenarios side by side within the browser UI.

Analysis and Comparison are features within the Browser UI, not separate simulation engines.

### Headless CLI

The CLI provides headless access to the same simulation model without opening a browser. Two subcommands are available:

- **`run`** — Single-run simulation executor. Accepts a JSON parameter file and outputs full simulation results as JSON (including percentile time-series). Multi-run orchestration, parameter sweeps, graph generation, and format conversion are the caller's responsibility.
- **`list-factors`** — Outputs the factor definitions used by the Analysis UI. Useful for understanding or scripting against the factor schema without launching the browser.

For complete CLI documentation and examples, see the [CLI](#cli) section below.

<a name="currency-semantics"></a>
### Currency Semantics

| Execution Mode | Currency Conversion | Monetary Input/Output Units | Internal Calculation Unit |
|---|---|---|---|
| **Browser UI (English Mode)** | Display-only fixed rate ($1 = ¥100) | M USD / K USD (UI inputs); $1–$B formatted outputs | JPY |
| **CLI / Headless Mode** | None (label-only `currency` metadata) | Base currency units (JPY or USD as-is) | Base currency units |

### Local Development

For developers and contributors running or developing the application locally:

- **Prerequisites**: Requires `Node.js >= 22`.
- **Install dependencies**: Run `npm install` to install all tooling and project dependencies.
- **Development Server**: Run `npm run dev` to launch the Vite local development server at `http://localhost:5173/`. Vite uses `strictPort: true`, which will immediately fail-fast with an error if port 5173 is already in use instead of silently picking an unexpected port.
- **CSS Watcher**: In a separate terminal, run `npm run watch:css` when modifying styles or Tailwind utility classes in `css/tailwind.src.css`, `index.html`, or `src/`.
- **Quality Gates**:
  - Run `npm run typecheck` (`tsc -b`) to verify TypeScript types across all subprojects.
  - Run `npm test` to execute the full unit and integration test suite.
- **Production Build & Preview**:
  - Run `npm run build` to compile Tailwind CSS, bundle the client application with docs assets into `dist/client/`, build the CLI binary into `dist/cli.js`, and run bundle integrity assertions.
  - Run `npm run preview` to serve the production build locally at `http://localhost:4173/`. Vite preview also configures `strictPort: true` to fail-fast on port conflict.
  - Run `node scripts/smoke-subpath-server.mjs` to test ephemeral subpath hosting and confinement.
  - Run `node dist/cli.js` to execute the built headless CLI.

---

## Features

1. **Monte Carlo retirement sustainability simulation** — Probabilistically evaluates retirement asset sustainability by simulating thousands of market return and spending paths—including an optional single-step scheduled monthly withdrawal change in real terms—to estimate the distribution of long-term asset outcomes.
2. **Log-normal and log-t return models** — Supports two return distribution models: a log-normal model for standard return variability and a log-t (Student-t) model for heavier-tailed distributions that better capture fat-tail market risks.
3. **Cash-buffer management** — Controls asset drawdown using a cash buffer strategy: when total-asset drawdown from the prior peak reaches or falls below the configured threshold, spending is drawn from the buffer rather than directly liquidating risk assets.
4. **Spending guardrails** — Automatically reduces spending when drawdown reaches or falls below the guardrail trigger threshold and restores spending when recovery conditions are met.
5. **Ito drift adjustment** — Reconciles arithmetic expected return with the geometric return reduced by volatility drag, using Ito's Lemma to ensure mathematically consistent drift inside the simulation.
6. **Drawdown and underwater analysis** — Measures and visualizes maximum drawdown from all-time highs, underwater / recovery periods, duration below initial total assets, and consecutive risk-asset sales while below initial total assets using cumulative probability distribution charts (CDF/CCDF).
7. **Tail-risk and AR-1 inflation modeling** — Captures fat-tail return risk via the log-t distribution and models inflation dynamics using a mean-reverting first-order autoregressive (AR-1) process.
8. **Headless CLI execution (single-run executor with JSON output)** — The CLI `run` subcommand executes a single simulation run in headless mode and outputs full results as JSON, enabling automation and downstream analysis without a browser.

---

## Privacy

### Local Processing

All simulation calculations run entirely inside your browser via local JavaScript and Web Workers.

### External Resources

The application loads the following external libraries at runtime:

- [Chart.js](https://www.chartjs.org/) — chart rendering
- [SortableJS](https://sortablejs.github.io/Sortable/) — drag-and-drop UI
- [html2canvas](https://html2canvas.hertzen.com/) — in-browser screenshot export
- [KaTeX](https://katex.org/) — mathematical formula rendering in documentation (`docs.html`)

Loading these external libraries is distinct from any transmission of simulation input data or results.

### Explicit Sharing

The Share URL feature encodes simulation settings — including parameter values, seed, percentiles, language, and other reproduction-related URL parameters — directly into the URL as query parameters. Recipients who open the URL can reproduce the same simulation conditions in their own browser. No result data is uploaded to or stored on a server.

### Automatic Transmission

No simulation inputs or results are automatically uploaded, logged, or transmitted to any server during normal simulation execution.

---

## Deliberate Scope

The following are intentional scope limitations, not planned future features:

- **Taxation** — Tax rules are highly jurisdiction- and individual-specific. Embedding them would blur the model's focus and make results harder to interpret independently of local tax context.
- **Variable foreign-exchange modeling** — Currency exchange modeling is outside the scope of this simulator. Monetary values are treated in a single base currency unit.
- **Social security / pension systems** — Pension and social security systems vary significantly across jurisdictions and individual situations and are intentionally excluded to preserve a self-contained, clearly bounded model.

---

## Documentation

Browse the interactive [Documentation Viewer (GitHub Pages)](https://moriyama-eng.github.io/fire-simulator/docs.html) or open the source Markdown files directly. For explanation documents containing mathematical formulas (such as the Mathematical Model), the Documentation Viewer is recommended for rendered equations:

| Document | Description |
|---|---|
| [Overview](./docs/guide/overview.md) | Product overview: psychological load, privacy, deliberate scope, and disclaimer |
| [Getting Started](./docs/guide/getting-started.md) | Local development setup and running the simulator |
| [CLI Usage Guide](./docs/guide/cli-usage.md) | CLI subcommands, parameters, and examples |
| [Parameter Reference](./docs/reference/parameter-reference.md) | Full parameter definitions, valid ranges, and URL query parameters |
| [Metrics Glossary](./docs/reference/metrics-glossary.md) | Definitions of output metrics, psychological load KPIs, and analysis factors |
| [Headless API Reference](./docs/reference/headless-api.md) | Headless API schema and output format |
| [Mathematical Model](./docs/explanation/mathematical-model.md) | Return models, Ito drift, AR-1 inflation mathematics |
| [Reproducibility](./docs/explanation/reproducibility.md) | Deterministic PRNG pipeline, per-path seeding, and reproducibility tests |
| [Analysis Methodology](./docs/explanation/analysis-methodology.md) | Sensitivity analysis 5-level scale, target interpolation, and compare cards |
| [Simulation Decision Timing](./docs/explanation/decision-timing.md) | Monthly processing order, cash buffer, and guardrail mechanics |
| [Testing](./tests/README.md) | Testing documentation entry point |
| [Changelog (EN)](./CHANGELOG.md) | Full English update history |
| [Changelog (JA)](./CHANGELOG-ja.md) | Full Japanese update history |

---

## Version / Update History

**Current release: v3.2.6**

For the full update history, see [CHANGELOG.md](./CHANGELOG.md).

---

## CLI

The CLI provides headless simulation execution using the same simulation model as the Browser UI.

```bash
# Single-run simulation — outputs results to a JSON file
node dist/cli.js run params.json

# Output results to stdout instead of a file
node dist/cli.js run params.json --stdout

# Specify a custom output path
node dist/cli.js run params.json --out output/my-result.json

# List factor definitions used by the Analysis UI
node dist/cli.js list-factors
```

### Subcommands

**`run`** — Executes a single simulation run using the provided parameter JSON file. Outputs full simulation results (including percentile time-series) as JSON. Multi-run orchestration, parameter sweeps, graph generation, scenario comparison, and CSV conversion are the caller's responsibility.

**`list-factors`** — Outputs the factor definitions used by the Analysis UI. No simulation is run; this is an information output command for scripting or inspection.

For complete documentation, parameter schema, and advanced options, see:
- [CLI Usage Guide](./docs/guide/cli-usage.md)
- [Headless API Reference](./docs/reference/headless-api.md)

---

## Disclaimer

This tool was created for personal learning and verification purposes, and does not guarantee future investment performance. The author cannot be held responsible for any damages arising from investment decisions or asset management based on simulation results. You are solely responsible for your final investment decisions. This does not guarantee the optimal strategy for the type and period of invested assets or individual financial situations.

---

## License

This project is licensed under the MIT License — see the [LICENSE](./LICENSE) file for details.
