// ====================================================================
// src/core/simulation.ts
// Single-path simulation logic. Called from Web Workers and headless execution.
// ====================================================================

import { calcAutoDf } from './params.js';
import type { SimulationParams } from '../types/params.js';
import type {
    MonthEndConfig,
    MonthEndEvaluationResult,
    MonthEndState,
    RngGenerators,
    SinglePathResult
} from '../types/simulation.js';

/** Bankruptcy threshold in base currency units (assets <= EPSILON are treated as depleted). */
const EPSILON = 1.0;

/**
 * Evaluates end-of-month threshold rules (cash buffer, guardrail, underwater duration,
 * replenishment mode, and high-water mark) based on post-spending total assets.
 * Decisions apply starting in the following month.
 */
export function evaluateMonthEnd(
    eomAsset: number,
    highWaterMark: number,
    eomDD: number,
    state: MonthEndState,
    cfg: MonthEndConfig
): MonthEndEvaluationResult {
    const {
        cashBufferToggle, ddThreshold, ddReplenishThreshold,
        guardrailToggle, triggerGR, releaseGR
    } = cfg;

    const useCashNextMonth = cashBufferToggle && (eomDD <= ddThreshold);

    let isGuardrailActive = state.isGuardrailActive;
    if (guardrailToggle) {
        if (eomDD <= triggerGR) {
            isGuardrailActive = true;
        } else if (isGuardrailActive && eomDD >= releaseGR) {
            isGuardrailActive = false;
        }
    }

    let isReplenishMode = state.isReplenishMode;
    let newHighWaterMark = highWaterMark;
    let currentUwMonths = state.currentUwMonths + 1;
    let maxUwMonths = state.maxUwMonths;

    if (eomAsset >= highWaterMark) {
        currentUwMonths = 0;
        newHighWaterMark = eomAsset;
        isReplenishMode = true;
    } else {
        if (currentUwMonths > maxUwMonths) maxUwMonths = currentUwMonths;
        if (eomDD <= ddReplenishThreshold) {
            isReplenishMode = false;
        }
    }

    const newMaxDD = Math.min(state.maxDD, eomDD);

    return {
        useCashNextMonth,
        isGuardrailActive,
        isReplenishMode,
        currentUwMonths,
        maxUwMonths,
        maxDD: newMaxDD,
        highWaterMark: newHighWaterMark
    };
}

/**
 * Executes a single Monte Carlo simulation path over `simYears * 12` monthly steps.
 * Records monthly total assets, cash buffer, and drawdowns in Float32Arrays alongside
 * per-path tail-risk indicators.
 */
export function runSinglePath(rngs: RngGenerators, params: SimulationParams): SinglePathResult {
    const {
        initialRiskAsset, initialCashBuffer, monthlyExpense,
        expenseChangeToggle = false, expenseChangeYear = 16, postChangeMonthlyExpense = 200_000,
        expectedReturn, volatility, inflationRate, simYears,
        cashBufferToggle, drawdownTrigger, drawdownReplenish, replenishPace,
        guardrailToggle, guardrailTrigger, guardrailReduction, guardrailRelease,
        useArInflation, infVol, infAr,
        useTDistribution, simDfManual, simDfNum
    } = params;

    const totalMonths = simYears * 12;
    const dataLen = totalMonths + 1;
    // Defensive guards for direct runSinglePath callers (no-op for non-negative expense values and integer expenseChangeYear >= 2)
    const safeMonthlyExpense = Math.max(0, monthlyExpense);
    const safePostChangeExpense = Math.max(0, postChangeMonthlyExpense);
    // 1-indexed start year: e.g., Year 16 switches after 15 full years (month 180 -> applies from month 181)
    const switchMonth = Math.max(1, Math.round(expenseChangeYear) - 1) * 12;

    const arithmeticReturn = Math.max(-0.999999, expectedReturn / 100);
    const annualVol = volatility / 100;
    const adjustedAnnualDrift = Math.log(1 + arithmeticReturn) - (annualVol * annualVol) / 2;
    const monthlyDrift = adjustedAnnualDrift / 12;
    const monthlyVol = annualVol / Math.sqrt(12);
    const safeInflationRate = Math.max(-99.9999, inflationRate);
    const safeGuardrailReduction = Math.max(-100, Math.min(0, guardrailReduction));
    const activeInitialCashBuffer = cashBufferToggle ? initialCashBuffer : 0;
    const ddThreshold = -Math.abs(drawdownTrigger / 100);
    const ddReplenishThreshold = -Math.abs(drawdownReplenish / 100);
    const triggerGR = guardrailTrigger / 100;
    const releaseGR = guardrailRelease / 100;
    const simDf = Math.max(2.5, simDfManual ? simDfNum : calcAutoDf(volatility));

    // Initial total assets (nominal value, not inflation-adjusted)
    // When CB is OFF, activeInitialCashBuffer is 0, so only risk assets are the initial total assets
    const initialTotalAssets = initialRiskAsset + activeInitialCashBuffer;

    const totals = new Float32Array(dataLen);
    const cashes = new Float32Array(dataLen);
    const dds = new Float32Array(dataLen);

    let currentRiskAsset = initialRiskAsset;
    let currentCash = activeInitialCashBuffer;
    let highWaterMark = initialRiskAsset + currentCash;
    let bankrupt = false;
    let isReplenishMode = false;
    let useCashNextMonth = false;
    let isGuardrailActive = false;
    let currentUwMonths = 0;
    let maxUwMonths = 0;
    let maxDD = 0;

    // State variables for below-initial and consecutive sell indicators
    // Indicator (1): Longest consecutive period below initial total assets
    let currentBelowInitPeriod = 0;
    let maxBelowInitPeriod = 0;
    // Indicator (2): Consecutive risk asset sell period (counted only when below initial assets AND selling)
    let currentConsecutiveSellPeriod = 0;
    let maxConsecutiveSellPeriod = 0;
    // Flag indicating whether risk assets were sold in the current month's withdrawal (reset each month)
    let soldFromRisk = false;

    totals[0] = currentRiskAsset + currentCash;
    cashes[0] = currentCash;
    dds[0] = 0;

    const evalCfg: MonthEndConfig = {
        cashBufferToggle, ddThreshold, ddReplenishThreshold,
        guardrailToggle, triggerGR, releaseGR
    };

    let currentInfRate = safeInflationRate / 100;
    let infMultiplier = 1.0;

    for (let t = 1; t <= totalMonths; t++) {
        // Reset the soldFromRisk flag at the beginning of each month (set appropriately in the withdrawal process)
        soldFromRisk = false;

        // Inflation
        if (useArInflation) {
            const annualInfVol = infVol / 100;
            const monthlyInfVol = annualInfVol / Math.sqrt(12);
            const InfZ = rngs.normalGen();
            const expectedLongTermInf = safeInflationRate / 100;
            const C = (1 - infAr) * expectedLongTermInf;
            currentInfRate = C + (infAr * currentInfRate) + (monthlyInfVol * InfZ);
            infMultiplier *= Math.exp(currentInfRate / 12);
        } else {
            infMultiplier = Math.pow(1 + safeInflationRate / 100, t / 12);
        }

        // Market return
        let Z: number;
        if (useTDistribution) {
            const tRand = rngs.tRand ? rngs.tRand(simDf) : 0;
            Z = tRand / Math.sqrt(simDf / (simDf - 2));
        } else {
            Z = rngs.normalGen();
        }
        currentRiskAsset *= Math.exp(monthlyDrift + monthlyVol * Z);

        // Spending (scheduled single-step withdrawal change uses initial purchasing power, adjusted by infMultiplier)
        const baseExpense = (expenseChangeToggle && t > switchMonth)
            ? safePostChangeExpense
            : safeMonthlyExpense;
        let currentExpense = baseExpense * infMultiplier;
        const currentBufferLimit = activeInitialCashBuffer * infMultiplier;

        if (isGuardrailActive) {
            currentExpense *= (1 + safeGuardrailReduction / 100);
        }

        // ---- Withdrawal processing ----
        // Set soldFromRisk appropriately (already reset at the start of the month)
        if (cashBufferToggle && useCashNextMonth) {
            // Withdraw from cash buffer
            currentCash -= currentExpense;
            soldFromRisk = false; // No selling because withdrawn from cash buffer
        } else if (cashBufferToggle && isReplenishMode && currentCash < currentBufferLimit) {
            // Replenishment mode (replenish cash buffer from risk assets, then withdraw)
            // Withdrawal during replenishment mode is treated as de facto risk asset selling (requirement for Indicator (2))
            const shortage = currentBufferLimit - currentCash;
            const replenishAmount = Math.min(shortage, currentExpense * replenishPace);
            const actualReplenish = Math.min(replenishAmount, currentRiskAsset);
            currentRiskAsset -= actualReplenish;
            currentCash += actualReplenish;
            currentRiskAsset -= currentExpense;
            soldFromRisk = true; // Treated as de facto risk asset selling during replenishment mode
        } else {
            // Withdraw directly from risk assets
            currentRiskAsset -= currentExpense;
            soldFromRisk = true;
        }

        // Bankruptcy determination
        if (currentRiskAsset + currentCash <= EPSILON) {
            currentRiskAsset = 0;
            currentCash = 0;
            bankrupt = true;
            totals[t] = 0;
            cashes[t] = 0;
            dds.fill(-1.0, t);
            maxDD = -1.0;
            // Existing underwater period: add remaining months including the bankruptcy month
            currentUwMonths += (totalMonths - t) + 1;
            if (currentUwMonths > maxUwMonths) maxUwMonths = currentUwMonths;

            // After bankruptcy, add remaining months to both indicators (bankruptcy = below initial assets and selling continues until end of simulation)
            const remainingMonths = (totalMonths - t) + 1;
            // Indicator (1): Add remaining months including the bankruptcy month
            currentBelowInitPeriod += remainingMonths;
            if (currentBelowInitPeriod > maxBelowInitPeriod) {
                maxBelowInitPeriod = currentBelowInitPeriod;
            }
            // Indicator (2): Treated as selling continuing after bankruptcy, add remaining months
            currentConsecutiveSellPeriod += remainingMonths;
            if (currentConsecutiveSellPeriod > maxConsecutiveSellPeriod) {
                maxConsecutiveSellPeriod = currentConsecutiveSellPeriod;
            }
            break;
        }

        // If the withdrawal amount is 0 or less in a month, it is treated as no selling (reset condition)
        if (currentExpense <= 0) {
            soldFromRisk = false;
        }

        // ---- Correction processing ----
        // If cash buffer goes negative, make up the shortfall from risk assets
        if (currentCash < 0) {
            currentRiskAsset += currentCash; // currentCash is negative
            currentCash = 0;
            // If risk assets decreased due to correction, treat it as selling
            soldFromRisk = true;
        }
        // If risk assets go negative (case where withdrawal amount exceeds balance)
        if (currentRiskAsset < 0) {
            // Treat as de facto risk asset selling (continue counting for Indicator (2))
            currentCash += currentRiskAsset;
            currentRiskAsset = 0;
            soldFromRisk = true;
        }

        // Post-spending total assets
        const eomAsset = currentRiskAsset + currentCash;
        // Calculate end-of-month drawdown relative to high-water mark (post-spending total assets)
        const safeHWM = Math.max(highWaterMark, EPSILON);
        const eomDD = Math.min(0, (eomAsset - safeHWM) / safeHWM);

        // Determination
        const newState = evaluateMonthEnd(eomAsset, highWaterMark, eomDD, {
            isGuardrailActive,
            currentUwMonths,
            maxUwMonths,
            maxDD,
            isReplenishMode
        }, evalCfg);

        useCashNextMonth = newState.useCashNextMonth;
        isGuardrailActive = newState.isGuardrailActive;
        isReplenishMode = newState.isReplenishMode;
        currentUwMonths = newState.currentUwMonths;
        maxUwMonths = newState.maxUwMonths;
        maxDD = newState.maxDD;
        highWaterMark = newState.highWaterMark;

        // ---- Calculation of below-initial and consecutive sell indicators (determined based on end-of-month total assets eomAsset) ----
        // (1) Determination of whether below initial total assets (equal or above = recovery, below = below state)
        const isBelowInit = eomAsset < initialTotalAssets;

        // Indicator (1): Longest consecutive period below initial total assets (track maximum value)
        if (isBelowInit) {
            currentBelowInitPeriod++;
        } else {
            // Reset count when recovered to equal or above
            currentBelowInitPeriod = 0;
        }
        if (currentBelowInitPeriod > maxBelowInitPeriod) {
            maxBelowInitPeriod = currentBelowInitPeriod;
        }

        // Indicator (2): Consecutive risk asset sell period (counted only when below initial assets AND selling)
        // During replenishment mode, soldFromRisk = true is maintained unless currentExpense <= 0 (handled above),
        // so positive withdrawals during replenishment continue counting while zero withdrawals reset the streak.
        if (isBelowInit && soldFromRisk) {
            currentConsecutiveSellPeriod++;
        } else {
            // Reset if below-initial state is resolved, or if no selling occurred (e.g., cash buffer withdrawal)
            currentConsecutiveSellPeriod = 0;
        }
        if (currentConsecutiveSellPeriod > maxConsecutiveSellPeriod) {
            maxConsecutiveSellPeriod = currentConsecutiveSellPeriod;
        }

        // Record
        totals[t] = eomAsset;
        cashes[t] = currentCash;
        dds[t] = eomDD;
    }

    return {
        totals, cashes, dds,
        maxDD, maxUW: maxUwMonths,
        maxBelowInitPeriod,      // Longest consecutive period below initial total assets (months)
        maxConsecutiveSellPeriod, // Longest consecutive risk asset sell period while below initial total assets (months)
        bankrupt
    };
}
