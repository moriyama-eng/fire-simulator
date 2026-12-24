import { readFileSync } from 'fs';
import { xoshiro128ss, createNormalGenerator, createGammaGenerator, createTGenerator } from '../../src/core/random.js';
import { runSinglePath, evaluateMonthEnd } from '../../src/core/simulation.js';
import { getParamsFromInputs } from '../../src/core/params.js';
import { describe, it, expect } from 'vitest';
import type { MonthEndConfig, MonthEndState, RngGenerators } from '../../src/types/simulation.js';
import type { RawInputs, SimulationParams } from '../../src/types/params.js';

interface ReferenceResults {
    successRate: number;
    finalMedian: number;
}

interface ReferenceBelowInitResults {
    belowInitMaxPeriods: number;
    consecutiveSellMaxPeriods: number;
}

describe('evaluateMonthEnd', () => {
    const cfg: MonthEndConfig = { cashBufferToggle: true, ddThreshold: -0.2, ddReplenishThreshold: -0.05, guardrailToggle: true, triggerGR: -0.2, releaseGR: -0.15 };
    it('activates guardrail when drawdown exceeds threshold', () => {
        const state: MonthEndState = { isGuardrailActive: false, currentUwMonths: 0, maxUwMonths: 0, maxDD: 0, isReplenishMode: false };
        const res = evaluateMonthEnd(100, 120, -0.25, state, cfg);
        expect(res.isGuardrailActive).toBe(true);
    });
    it('uses cash buffer when drawdown threshold is met', () => {
        const state: MonthEndState = { isGuardrailActive: false, currentUwMonths: 0, maxUwMonths: 0, maxDD: 0, isReplenishMode: false };
        const res = evaluateMonthEnd(100, 120, -0.25, state, cfg);
        expect(res.useCashNextMonth).toBe(true);
    });
    it('starts replenishment mode when asset exceeds high water mark', () => {
        const state: MonthEndState = { isGuardrailActive: false, currentUwMonths: 0, maxUwMonths: 0, maxDD: 0, isReplenishMode: false };
        const res = evaluateMonthEnd(130, 120, 0, state, cfg);
        expect(res.isReplenishMode).toBe(true);
        expect(res.highWaterMark).toBe(130);
    });
    it('releases guardrail when drawdown recovers to the release threshold', () => {
        const state: MonthEndState = { isGuardrailActive: true, currentUwMonths: 3, maxUwMonths: 3, maxDD: -0.25, isReplenishMode: false };
        const res = evaluateMonthEnd(110, 120, -0.10, state, cfg);
        expect(res.isGuardrailActive).toBe(false);
    });
    it('ends replenishment mode when drawdown is at or below the replenish threshold', () => {
        const state: MonthEndState = { isGuardrailActive: false, currentUwMonths: 2, maxUwMonths: 2, maxDD: -0.1, isReplenishMode: true };
        const res = evaluateMonthEnd(100, 120, -0.10, state, cfg);
        expect(res.isReplenishMode).toBe(false);
    });
});

const referenceResults = JSON.parse(readFileSync('tests/fixtures/reference-results.json', 'utf-8')) as ReferenceResults;

const defaultInputs: RawInputs = {
    initialRiskAssetNum: '1.0', initialCashBufferNum: '1,000', monthlyExpenseNum: '30',
    expectedReturnNum: '10.0', volatilityNum: '18.0', inflationRateNum: '2.0',
    simYearsNum: '30', simPathsNum: '1000',
    cashBufferToggle: true, drawdownTriggerNum: '-20.0', drawdownReplenishNum: '-5.0', replenishPaceNum: '5.0',
    guardrailToggle: false, guardrailTriggerNum: '-20.0', guardrailReleaseNum: '-15.0', guardrailReductionNum: '-20.0',
    inflationModelToggle: false, infVolNum: '2.0', infArNum: '0.5',
    returnModelSelect: 'log-t', simDfToggle: true, simDfNum: '4.0',
    seedToggle: false, seedNum: '123456'
};

describe('Reproducibility', () => {
    it('matches reference data with fixed seed 123456', () => {
        const params = getParamsFromInputs(defaultInputs);
        // reference-results.json was generated with paths=1000,
        // so override the clamp (5000) in getParamsFromInputs to revert to 1000
        params.simPaths = 1000;
        const seed = params.seedNum;
        const finalValues: number[] = [];
        let bankruptCount = 0;
        for (let p = 0; p < params.simPaths; p++) {
            const rng = xoshiro128ss(seed + p);
            const normalGen = createNormalGenerator(rng);
            const gammaRand = createGammaGenerator(rng, normalGen);
            const tRand = createTGenerator(normalGen, gammaRand);
            const res = runSinglePath({ rng, normalGen, gammaRand, tRand }, params);
            finalValues.push(res.totals[res.totals.length - 1]);
            if (res.bankrupt) bankruptCount++;
        }
        const successRate = ((params.simPaths - bankruptCount) / params.simPaths * 100);
        finalValues.sort((a, b) => a - b);
        const medianIdx = Math.floor(0.50 * (params.simPaths - 1));
        const finalMedian = finalValues[medianIdx];
        expect(successRate).toBeCloseTo(referenceResults.successRate, 1);
        expect(finalMedian).toBeCloseTo(referenceResults.finalMedian, 0);
    });
});

// ====================================================================
// Unit tests for below-initial-assets continuous period / consecutive risk asset sell period metrics
// ====================================================================
describe('New below-initial metrics', () => {
    it('maxConsecutiveSellPeriod <= maxBelowInitPeriod always holds', () => {
        // maxConsecutiveSellPeriod counts only months below initial assets AND selling, so it is always <= maxBelowInitPeriod
        const params = getParamsFromInputs(defaultInputs);
        for (let p = 0; p < 10; p++) {
            const rng = xoshiro128ss(params.seedNum + p);
            const normalGen = createNormalGenerator(rng);
            const gammaRand = createGammaGenerator(rng, normalGen);
            const tRand = createTGenerator(normalGen, gammaRand);
            const res = runSinglePath({ rng, normalGen, gammaRand, tRand }, params);
            expect(res.maxConsecutiveSellPeriod).toBeLessThanOrEqual(res.maxBelowInitPeriod);
        }
    });

    it('matches reference data for new metrics (reproducibility)', () => {
        // Verify reproducibility against reference data (compare with values in reference-belowinit-results.json)
        const referenceData = JSON.parse(readFileSync('tests/fixtures/reference-belowinit-results.json', 'utf-8')) as ReferenceBelowInitResults;
        const params = getParamsFromInputs(defaultInputs);
        params.simPaths = 1000;
        const seed = params.seedNum;

        let maxBelowInit = 0;
        let maxConsecutiveSell = 0;
        for (let p = 0; p < params.simPaths; p++) {
            const rng = xoshiro128ss(seed + p);
            const normalGen = createNormalGenerator(rng);
            const gammaRand = createGammaGenerator(rng, normalGen);
            const tRand = createTGenerator(normalGen, gammaRand);
            const res = runSinglePath({ rng, normalGen, gammaRand, tRand }, params);
            if (res.maxBelowInitPeriod > maxBelowInit) maxBelowInit = res.maxBelowInitPeriod;
            if (res.maxConsecutiveSellPeriod > maxConsecutiveSell) maxConsecutiveSell = res.maxConsecutiveSellPeriod;
        }
        expect(maxBelowInit).toBe(referenceData.belowInitMaxPeriods);
        expect(maxConsecutiveSell).toBe(referenceData.consecutiveSellMaxPeriods);
    });

    it('resets count when recovered to initial total assets', () => {
        const customParams = getParamsFromInputs({
            ...defaultInputs,
            initialRiskAssetNum: '1000',
            initialCashBufferNum: '0',
            monthlyExpenseNum: '10', // Keep expenses low to prevent bankruptcy
            expectedReturnNum: '0',
            volatilityNum: '120', // monthlyVol approx. 0.3464
            inflationRateNum: '0',
            simYearsNum: '1', // 12 months
            cashBufferToggle: false,
            returnModelSelect: 'log-normal',
        });

        const zValues = [-1, -1, 3, -1, 3, 0, 0, 0, 0, 0, 0, 0];
        let zIdx = 0;
        const rngs: RngGenerators = {
            rng: () => 0,
            normalGen: () => zValues[zIdx++],
            gammaRand: () => 0,
            tRand: () => 0
        };

        const res = runSinglePath(rngs, customParams);
        expect(res.maxBelowInitPeriod).toBe(2);
    });

    it('does not reset consecutive sell count during replenishment mode', () => {
        const customParams = getParamsFromInputs({
            ...defaultInputs,
            initialRiskAssetNum: '800',
            initialCashBufferNum: '200',
            monthlyExpenseNum: '50',
            expectedReturnNum: '0',
            volatilityNum: '120', // monthlyVol approx. 0.3464
            inflationRateNum: '0',
            simYearsNum: '1', // 12 months
            cashBufferToggle: true,
            drawdownTriggerNum: '-20.0', // ddThreshold = -0.2
            drawdownReplenishNum: '-5.0', // ddReplenishThreshold = -0.05
            replenishPaceNum: '5.0',
            returnModelSelect: 'log-normal',
        });

        const zValues = [-3, 6, -1.25, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        let zIdx = 0;
        const rngs: RngGenerators = {
            rng: () => 0,
            normalGen: () => zValues[zIdx++],
            gammaRand: () => 0,
            tRand: () => 0
        };

        const res = runSinglePath(rngs, customParams);
        expect(res.maxConsecutiveSellPeriod).toBeGreaterThanOrEqual(1);
    });

    it('resets consecutive sell count when withdrawal amount is zero', () => {
        const customParams = getParamsFromInputs({
            ...defaultInputs,
            initialRiskAssetNum: '1000',
            initialCashBufferNum: '0',
            monthlyExpenseNum: '100',
            expectedReturnNum: '0',
            volatilityNum: '120',
            inflationRateNum: '0',
            simYearsNum: '1',
            cashBufferToggle: false,
            guardrailToggle: true,
            guardrailTriggerNum: '-10.0',      // activates when eomDD <= -0.10
            guardrailReleaseNum: '-5.0',
            guardrailReductionNum: '-100.0',   // reduction rate -100% (expense = 0)
            returnModelSelect: 'log-normal',
        });

        const zValues = [-3, 0, -3, 0, 0, 0, 0, 0, 0, 0, 0, 0];
        let zIdx = 0;
        const rngs: RngGenerators = {
            rng: () => 0,
            normalGen: () => zValues[zIdx++],
            gammaRand: () => 0,
            tRand: () => 0
        };

        const res = runSinglePath(rngs, customParams);
        expect(res.maxConsecutiveSellPeriod).toBe(1);
    });
});

function makeBankruptcyParams(overrides: Partial<SimulationParams> = {}): SimulationParams {
    return {
        initialRiskAsset: 1000,
        initialCashBuffer: 0,
        monthlyExpense: 5000,
        expectedReturn: 0,
        volatility: 0.01,
        inflationRate: 0,
        simYears: 1,
        simPaths: 1,
        cashBufferToggle: false,
        drawdownTrigger: -20,
        drawdownReplenish: -5,
        replenishPace: 5,
        guardrailToggle: false,
        guardrailTrigger: -20,
        guardrailReduction: -20,
        guardrailRelease: -15,
        useArInflation: false,
        infVol: 2,
        infAr: 0.5,
        useTDistribution: false,
        simDfManual: false,
        simDfNum: 4,
        seedNum: 123456,
        targetAssetRatio: 100.0,
        ...overrides
    };
}

function zeroRngs(): RngGenerators {
    return { rng: () => 0, normalGen: () => 0, gammaRand: () => 0, tRand: () => 0 };
}

describe('bankruptcy remaining months and AR inflation', () => {
    it('adds remaining months after bankruptcy to below-init and consecutive-sell periods', () => {
        const params = makeBankruptcyParams();
        const res = runSinglePath(zeroRngs(), params);
        expect(res.bankrupt).toBe(true);
        const totalMonths = params.simYears * 12;
        const bankruptMonth = res.totals.findIndex((v: number, i: number) => i > 0 && v === 0);
        expect(bankruptMonth).toBeGreaterThan(0);
        const remainingMonths = (totalMonths - bankruptMonth) + 1;
        expect(res.maxBelowInitPeriod).toBeGreaterThanOrEqual(remainingMonths);
        expect(res.maxConsecutiveSellPeriod).toBeGreaterThanOrEqual(remainingMonths);
    });

    it('completes a path when useArInflation is true', () => {
        const params = makeBankruptcyParams({ useArInflation: true, inflationRate: 2, infVol: 2, infAr: 0.5 });
        const res = runSinglePath(zeroRngs(), params);
        expect(res.totals).toBeInstanceOf(Float32Array);
        expect(typeof res.bankrupt).toBe('boolean');
    });

    it('fills all post-bankruptcy months in dds with -1.0', () => {
        const params = makeBankruptcyParams();
        const res = runSinglePath(zeroRngs(), params);
        expect(res.bankrupt).toBe(true);
        const bankruptMonth = res.totals.findIndex((v: number, i: number) => i > 0 && v === 0);
        expect(bankruptMonth).toBeGreaterThan(0);
        for (let m = bankruptMonth; m < res.dds.length; m++) {
            expect(res.dds[m]).toBe(-1.0);
        }
    });

    it('guards against extreme negative expectedReturn, inflationRate, and guardrailReduction', () => {
        const params = makeBankruptcyParams({
            initialRiskAsset: 100_000_000,
            monthlyExpense: 100_000,
            expectedReturn: -150,
            inflationRate: -150,
            guardrailToggle: true,
            guardrailTrigger: -5,
            guardrailRelease: -1,
            guardrailReduction: -150,
        });
        const res = runSinglePath(zeroRngs(), params);
        for (let m = 0; m < res.totals.length; m++) {
            expect(Number.isFinite(res.totals[m])).toBe(true);
            expect(Number.isFinite(res.dds[m])).toBe(true);
        }
        // Guardrail reduction clamped to -100% must never add negative expense (increase assets beyond initial)
        expect(res.totals[res.totals.length - 1]).toBeLessThanOrEqual(params.initialRiskAsset);
    });

    it('clamps simDf to at least 2.5 inside runSinglePath when called directly with df <= 2', () => {
        const params = makeBankruptcyParams({
            initialRiskAsset: 100_000_000,
            monthlyExpense: 100_000,
            useTDistribution: true,
            simDfManual: true,
            simDfNum: 1.5,
        });
        const observedDfs: number[] = [];
        const rngs: RngGenerators = {
            rng: () => 0.5,
            normalGen: () => 0,
            gammaRand: () => 1,
            tRand: (df: number) => {
                observedDfs.push(df);
                return 0.5;
            },
        };
        const res = runSinglePath(rngs, params);
        expect(observedDfs.length).toBe(12);
        expect(observedDfs.every(d => d === 2.5)).toBe(true);
        expect(Number.isFinite(res.totals[12])).toBe(true);
    });
});
