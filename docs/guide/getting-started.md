# Getting Started

Welcome to the FIRE Monte Carlo Simulator. This guide covers everything you need to run your first simulation.

## What is this tool?

The FIRE Monte Carlo Simulator is a browser-based retirement asset drawdown simulator. It uses the Monte Carlo method — thousands of randomly generated market scenarios — to estimate the probability that your savings will last through retirement.

## Ways to Use It

| Interface | Best For |
|---|---|
| **Browser UI (Simulation / Analysis / Comparison tabs)** | Interactive exploration: run Monte Carlo simulations, run sensitivity analysis across up to 10 factors (Analysis tab), and study scenarios side by side (Comparison tab) |
| **Headless CLI** | Automation; reproducible single-run JSON output; AI-agent workflows |

## Prerequisites

If developing or running the simulator locally from a cloned repository:

- **Node.js**: Requires `Node.js >= 22`.
- **Install dependencies**:
  ```bash
  npm install
  ```
- **Local development server**:
  ```bash
  npm run dev
  ```
  Starts the Vite dev server at `http://localhost:5173/`. If modifying CSS, run `npm run watch:css` in a separate terminal.
- **Typecheck and Tests**:
  ```bash
  npm run typecheck
  npm test
  ```
- **Build and Preview**:
  Run `npm run build` to compile the production bundle (`dist/client/`) and CLI (`dist/cli.js`). Note that `npm run build` is a prerequisite before running `npm run preview` or the CLI:
  ```bash
  npm run build
  npm run preview
  ```

## Browser UI Quickstart

### 1. Open the simulator

Visit **[https://moriyama-eng.github.io/fire-simulator/](https://moriyama-eng.github.io/fire-simulator/)** — no installation required.

Opening `index.html` directly in a browser (via `file://`) is not supported because modern browsers cannot parse raw TypeScript modules or bundle ES module Web Workers without an HTTP server and bundler. For local execution from source, use the Vite development server (`npm run dev`) or the production preview server (`npm run preview`).

### 2. Set your parameters

| Section | Key Parameters |
|---|---|
| **Asset Settings** | Initial risk assets, initial cash buffer, initial monthly withdrawal (plus optional single-step scheduled monthly withdrawal change), target asset at end (%) |
| **Market Settings** | Expected return (arithmetic mean, %), volatility (%), inflation rate (%), return model, inflation model |
| **Simulation Settings** | Years, number of paths (5,000–50,000), percentile lines |
| **Random Seed** *(separate card at bottom of left column)* | Fixed or random PRNG seed for exact reproducibility |

Hover the **ℹ️** icon next to any field for a tooltip explanation.

### 3. Run the simulation

Click **Run Simulation**. Results appear in the summary card and charts below.

### 4. Read the results

- **Success rate**: Percentage of simulation paths that did not run out of money before the end of the period.
- **Final total assets (median)**: Asset level at the end of the simulation period for the median (50th-percentile) path (additional percentiles such as P10 appear as lines on the Total Assets chart and in the Analysis tab).
- **Target asset maintenance rate**: Probability of maintaining at least the configured target percentage of initial total assets (nominal) at the end of the simulation period.
- **Psychological Load KPIs**: Summary card downside metrics aligned with the probability charts — **Max Drawdown (10% Prob)**, **Max Underwater (50% Prob)**, and **Loss-Sell Streak (10% Prob)**. Click any metric card to scroll directly to its corresponding probability distribution chart.
- **CDF / CCDF charts**: Cumulative probability distributions showing how likely various drawdown depths, underwater durations, durations below initial total assets, and consecutive loss-sell periods are.

## Analysis Tab

The Analysis tab runs sensitivity analysis over up to 10 pre-defined factors (see [Metrics Glossary](../reference/metrics-glossary.md) for factor definitions). It shows how much each factor would need to change to reach a target improvement.

## Comparison Tab

The Comparison tab lets you place up to 10 scenarios side by side, edit parameters per column (sharing a common path count and a shared seed (fixed or randomized per run)), reorder or duplicate columns, and run all scenarios sequentially to compare outcomes directly.

## Cash Buffer and Guardrail Features

- **Cash Buffer**: Keeps a cash reserve. When total-asset drawdown from the prior peak reaches or falls below the drawdown trigger threshold, withdrawals come from the cash buffer instead of selling risk assets.
- **Guardrail**: Automatically reduces monthly spending when total-asset drawdown from the prior peak reaches or falls below the guardrail trigger threshold.

In the Browser UI, **Cash Buffer is ON by default** and **Guardrail is OFF by default** (in the Headless CLI, both default to `false`). Toggle them in their respective settings sections.

## CLI Quickstart

```bash
node dist/cli.js run params.json
```

For the full parameter list and options, see [CLI Usage Guide](./cli-usage.md) and [Parameter Reference](../reference/parameter-reference.md).

## Language Switching

Use the **日本語 / English** buttons in the top-right corner to switch the UI language. The simulation logic is identical in both languages.
