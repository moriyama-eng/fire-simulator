# Getting Started

Welcome to the FIRE Monte Carlo Simulator. This guide covers everything you need to run your first simulation.

## What is this tool?

The FIRE Monte Carlo Simulator is a browser-based personal asset accumulation and drawdown simulator. It uses the Monte Carlo method — thousands of randomly generated market scenarios — to estimate the probability that your savings will last through retirement.

## Three Ways to Use It

| Interface | Best For |
|---|---|
| **Browser UI** | Interactive exploration; adjusting parameters, reading charts |
| **Analysis / Comparison tabs** | Side-by-side scenario study; sensitivity analysis across up to 10 factors |
| **CLI / Headless** | Automation; batch runs; AI-agent workflows |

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
| **Asset Settings** | Initial risk assets, initial cash buffer, initial monthly withdrawal (plus optional single-step scheduled monthly withdrawal change) |
| **Market Settings** | Expected return (arithmetic mean, %), volatility (%), inflation rate (%) |
| **Simulation Settings** | Years, number of paths (5,000–50,000), random seed, percentile lines |

Hover the **ℹ️** icon next to any field for a tooltip explanation.

### 3. Run the simulation

Click **Run Simulation**. Results appear in the summary card and charts below.

### 4. Read the results

- **Success rate**: Percentage of simulation paths that did not run out of money before the end of the period.
- **Final total assets (median / P10)**: Asset level at the end of the simulation period for the median and the 10th-percentile (pessimistic) path.
- **Target asset maintenance rate**: Probability of maintaining at least the configured target percentage of initial total assets (nominal) at the end of the simulation period.
- **Psychological Load KPIs**: Summary card downside metrics aligned with the probability charts — **Max Drawdown (10% Prob)**, **Max Underwater (50% Prob)**, and **Loss-Sell Streak (10% Prob)**. Click any metric card to scroll directly to its corresponding probability distribution chart.
- **CDF / CCDF charts**: Cumulative probability distributions showing how likely various drawdown depths, stagnation durations, and consecutive loss-sell periods are.

## Analysis Tab

The Analysis tab runs sensitivity analysis over up to 10 pre-defined factors (see [Metrics Glossary](../reference/metrics-glossary.md) for factor definitions). It shows how much each factor would need to change to reach a target improvement.

## Cash Buffer and Guardrail Features

- **Cash Buffer**: Keeps a cash reserve. When total assets fall below a drawdown threshold, withdrawals come from the cash buffer instead of selling risk assets.
- **Guardrail**: Automatically reduces monthly spending when total assets fall below a drawdown threshold.

Both features are off by default. Enable them in their respective settings sections.

## CLI Quickstart

```bash
node dist/cli.js run params.json
```

For the full parameter list and options, see [CLI Usage Guide](./cli-usage.md) and [Parameter Reference](../reference/parameter-reference.md).

## Language Switching

Use the **日本語 / English** buttons in the top-right corner to switch the UI language. The simulation logic is identical in both languages.
