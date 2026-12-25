# Mathematical Model

This document explains the stochastic equations used by the FIRE Monte Carlo Simulator.
All equations are cross-referenced to `src/core/simulation.ts`.

## 1. Asset Update (Log-Normal Model)

At each monthly time step `t`, risk assets evolve as:

$$S_{t} = S_{t-1} \times \exp(\mu_m + \sigma_m Z_t)$$

where `Z_t` is a standard-normal random variable, and:

$$\mu_m = \frac{\mu_{\text{annual}}}{12}, \quad \sigma_m = \frac{\sigma_{\text{annual}}}{\sqrt{12}}$$

In code (`src/core/simulation.ts`):
```typescript
currentRiskAsset *= Math.exp(monthlyDrift + monthlyVol * Z);
```

## 2. Ito Drift Adjustment (Volatility Drag)

The input parameter `expectedReturn` is treated as the **arithmetic mean** annual return `μ_arith`.
The simulation converts it to the **geometric drift** (Ito-corrected drift) to ensure the simulation is
unbiased in the log-normal sense:

$$\mu_{\text{annual}} = \ln(1 + \mu_{\text{arith}}) - \frac{\sigma_{\text{annual}}^2}{2}$$

In code:
```typescript
const adjustedAnnualDrift = Math.log(1 + arithmeticReturn) - (annualVol * annualVol) / 2;
const monthlyDrift = adjustedAnnualDrift / 12;
```

This subtraction of \\(\sigma^2/2\\) is the **volatility drag** correction.

Over a **12-month horizon**, the expected simple (arithmetic) return equals the input `expectedReturn`:

$$E\left[\frac{S_{t+12}}{S_t}\right] - 1 = \mu_{\text{arith}}$$

To see why: the 12-month log-return is \\(\mu_{\text{annual}} + \sigma_{\text{annual}} Z\\) where \\(Z \sim \mathcal{N}(0,1)\\).
By the log-normal expectation formula:

$$E\left[\exp\left(\mu_{\text{annual}} + \sigma_{\text{annual}} Z\right)\right]
= \exp\left(\mu_{\text{annual}} + \frac{\sigma_{\text{annual}}^2}{2}\right)
= \exp\left(\ln(1+\mu_{\text{arith}})\right) = 1 + \mu_{\text{arith}}$$

Three distinct growth rates arise from this parameterization:

| Growth rate | Formula | Notes |
|---|---|---|
| **Arithmetic (input)** | \\(\mu_{\text{arith}} = \texttt{expectedReturn}/100\\) | Input parameter; expectation of gross annual return |
| **Log-drift (annual)** | \\(\mu_{\text{annual}} = \ln(1+\mu_{\text{arith}}) - \sigma^2/2\\) | Used as annual drift in the model; also the median log-return |
| **Geometric / median** | \\((1+\mu_{\text{arith}})\cdot e^{-\sigma^2/2} - 1 \approx \mu_{\text{arith}} - \sigma^2/2\\) | Actual compound growth rate; lower than arithmetic by volatility drag (exact: \\(\times e^{-\sigma^2/2}\\); approx valid for small \\(r, \sigma\\)) |

The drift adjustment does not eliminate volatility drag — it ensures the *arithmetic expectation* of the gross annual return equals \\(1 + \mu_{\text{arith}}\\), which is the intended input semantics of `expectedReturn`.

## 3. Log-t Distribution Model

When `useTDistribution: true`, the normal draw `Z_t` is replaced with a scaled Student-t draw:

$$Z_t = \frac{T_\nu}{\sqrt{\nu / (\nu - 2)}}, \quad \nu > 2$$

This rescaling normalizes the distribution to unit variance, keeping the same drift/volatility
parameterization as the log-normal model while introducing heavier tails (fat-tail risk).

In code:
```typescript
const tRand = rngs.tRand(simDf);
Z = tRand / Math.sqrt(simDf / (simDf - 2));
```

The degrees of freedom are clamped to a minimum of `2.5`:

$$\nu = \max\left(2.5, \quad \texttt{simDfManual} \text{ ? } \texttt{simDfNum} : \texttt{calcAutoDf}(\sigma_{\text{pct}})\right)$$

where `calcAutoDf(volatility)` (`src/core/params.ts`) maps annual volatility \\(\sigma\_{\text{pct}}\\) (in `%`) as:

- \\(\sigma\_{\text{pct}} \le 0 \implies \nu = 30.0\\)
- \\(0 < \sigma\_{\text{pct}} < 10 \implies \nu = 5.0\\)
- \\(10 \le \sigma\_{\text{pct}} \le 30 \implies \nu = 5.0 - 0.1 \times (\sigma\_{\text{pct}} - 10)\\)
- \\(\sigma\_{\text{pct}} > 30 \implies \nu = 3.0\\)

## 4. Inflation Models (Fixed and AR-1)

### 4.1 Fixed Inflation Model (Default, `useArInflation: false`)

When `useArInflation` is `false`, the cumulative inflation multiplier uses discrete annual compounding at month `t`:

$$M_{\inf,t} = \left(1 + \frac{r_{\inf,\text{pct}}}{100}\right)^{t / 12}$$

where \\(r\_{\inf,\text{pct}} = \max(-99.9999,\ \texttt{inflationRate})\\).

### 4.2 AR-1 Variable Inflation Model (`useArInflation: true`)

When `useArInflation: true`, the monthly inflation rate starts at \\(r\_{\inf,0} = \bar{r}\_{\inf}\\) with \\(M\_{\inf,0} = 1.0\\) and evolves via a mean-reverting AR-1 process (updated with continuous monthly compounding):

$$r_{\inf,t} = C + \rho \cdot r_{\inf,t-1} + \sigma_{\inf,m} \cdot Z_{\inf,t}, \qquad M_{\inf,t} = M_{\inf,t-1} \times \exp\left(\frac{r_{\inf,t}}{12}\right)$$

where:
- \\(C = (1 - \rho) \cdot \bar{r}\_{\inf}\\) — intercept ensuring reversion to the long-run mean \\(\bar{r}\_{\inf}\\) (note: when \\(\rho = 1.0\\), \\(C = 0\\) and the rate follows a random walk)
- \\(\rho\\) = `infAr` — AR coefficient (persistence of inflation shocks; 0 = random, 0.9 = highly persistent)
- \\(\sigma\_{\inf,m} = \sigma\_{\inf,\text{annual}} / \sqrt{12}\\)
- \\(\bar{r}\_{\inf}\\) = `safeInflationRate / 100`

In code:
```typescript
const C = (1 - infAr) * expectedLongTermInf;
currentInfRate = C + (infAr * currentInfRate) + (monthlyInfVol * InfZ);
infMultiplier *= Math.exp(currentInfRate / 12);
```

## 5. Spending, Cash Buffer, Guardrail, and Drawdown Equations

- **Guardrail spending adjustment** (when active):

$$W_t = W_{\text{base},t} \times M_{\inf,t} \times \left(1 + \frac{\texttt{guardrailReduction}}{100}\right)$$

- **Cash-buffer target cap & monthly replenishment** (executed only outside the cash-buffer withdrawal branch `!(cashBufferToggle && useCashNextMonth)`, when `cashBufferToggle === true`, replenishment mode is active, and \\(B\_t < B\_{\max,t}\\), where \\(B\_0 = \texttt{cashBufferToggle} \text{ ? } \texttt{initialCashBuffer} : 0\\) and \\(R\_t\\) is the monthly replenishment transfer from risk assets to the cash buffer):

$$B_{\max,t} = B_0 \times M_{\inf,t}, \qquad R_t = \min\left(B_{\max,t} - B_t,\quad W_t \times \texttt{replenishPace},\quad S_t\right)$$

- **Bankruptcy threshold**: \\(S\_t + B\_t \le \varepsilon\\) with \\(\varepsilon = 1.0\\) (`EPSILON`) triggers immediate termination at month `t` (`dds.fill(-1.0, t)`).
- **End-of-month drawdown**:

$$\text{DD}_t = \min\left(0,\quad \frac{A_t - \max(\text{HWM},\ \varepsilon)}{\max(\text{HWM},\ \varepsilon)}\right), \qquad A_t = S_t + B_t$$

## 6. Monthly Processing Order

Each month is processed in this sequence:

1. Update inflation rate and multiplier
2. Apply market return to risk assets
3. Execute spending (withdrawal) — amount and source depend on scheduled change, guardrail, and cash-buffer state from the prior month
4. Check bankruptcy (`currentRiskAsset + currentCash <= EPSILON`) — terminates the path immediately at month `t` if depleted
5. Apply zero-withdrawal reset and cash/risk shortfall corrections, then confirm post-spending total assets
6. Evaluate end-of-month thresholds (guardrail, cash-buffer switching, high-water mark, replenishment mode, drawdown, and risk streaks) — threshold state applies next month

For full details, see [Simulation Decision Timing](./decision-timing.md).
