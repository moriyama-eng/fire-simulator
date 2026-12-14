import { describe, it, expect } from 'vitest';
import { runSinglePath } from '../../src/core/simulation.js';
import { convertToEffectiveParams } from '../../src/app/actions.js';
import { xoshiro128ss, createNormalGenerator, createGammaGenerator, createTGenerator } from '../../src/core/random.js';
import type { SimulationParams } from '../../src/types/params.js';

function makeRngs(seed: number) {
    const rng = xoshiro128ss(seed);
    const normalGen = createNormalGenerator(rng);
    const gammaRand = createGammaGenerator(rng, normalGen);
    const tRand = createTGenerator(normalGen, gammaRand);
    return { rng, normalGen, gammaRand, tRand };
}

function makeBaseParams(overrides: Partial<SimulationParams> = {}): SimulationParams {
    return {
        initialRiskAsset: 100_000_000,
        initialCashBuffer: 10_000_000,
        monthlyExpense: 700_000,
        expenseChangeToggle: false,
        expenseChangeYear: 16,
        postChangeMonthlyExpense: 500_000,
        expectedReturn: 0.0,
        volatility: 0.0,
        inflationRate: 0.0,
        simYears: 30,
        simPaths: 10000,
        cashBufferToggle: false,
        drawdownTrigger: -20.0,
        drawdownReplenish: -5.0,
        replenishPace: 5.0,
        guardrailToggle: false,
        guardrailTrigger: -20.0,
        guardrailReduction: -20.0,
        guardrailRelease: -15.0,
        useArInflation: false,
        infVol: 2.0,
        infAr: 0.5,
        useTDistribution: false,
        simDfManual: false,
        simDfNum: 4.0,
        useFixedSeed: true,
        seedNum: 123456,
        targetAssetRatio: 100.0,
        ...overrides,
    };
}

describe('Scheduled single-step monthly withdrawal change (runSinglePath)', () => {
    it('matches baseline bit-for-bit when expenseChangeToggle is false (backward compatibility)', () => {
        const legacyParams = makeBaseParams({
            expectedReturn: 7.0,
            volatility: 18.0,
            inflationRate: 2.0,
            cashBufferToggle: true,
            guardrailToggle: true,
            useArInflation: true,
            useTDistribution: true,
        });
        delete legacyParams.expenseChangeToggle;
        delete legacyParams.expenseChangeYear;
        delete legacyParams.postChangeMonthlyExpense;

        const offParams = makeBaseParams({
            expectedReturn: 7.0,
            volatility: 18.0,
            inflationRate: 2.0,
            cashBufferToggle: true,
            guardrailToggle: true,
            useArInflation: true,
            useTDistribution: true,
            expenseChangeToggle: false,
            expenseChangeYear: 5,
            postChangeMonthlyExpense: 100_000,
        });

        const rLegacy = runSinglePath(makeRngs(42), legacyParams);
        const rOff = runSinglePath(makeRngs(42), offParams);

        expect(Array.from(rOff.totals)).toEqual(Array.from(rLegacy.totals));
        expect(Array.from(rOff.cashes)).toEqual(Array.from(rLegacy.cashes));
        expect(Array.from(rOff.dds)).toEqual(Array.from(rLegacy.dds));
        expect(rOff.maxDD).toBe(rLegacy.maxDD);
        expect(rOff.maxUW).toBe(rLegacy.maxUW);
        expect(rOff.maxBelowInitPeriod).toBe(rLegacy.maxBelowInitPeriod);
        expect(rOff.maxConsecutiveSellPeriod).toBe(rLegacy.maxConsecutiveSellPeriod);
        expect(rOff.bankrupt).toBe(rLegacy.bankrupt);
    });

    it('switches base monthly withdrawal at month t = 12 * (N - 1) + 1 (Year 16: months 1..180 initial, 181..360 post-change)', () => {
        const params = makeBaseParams({
            initialRiskAsset: 500_000_000,
            monthlyExpense: 700_000,
            expenseChangeToggle: true,
            expenseChangeYear: 16,
            postChangeMonthlyExpense: 500_000,
            expectedReturn: 0.0,
            volatility: 0.0,
            inflationRate: 0.0,
            simYears: 30,
        });

        const res = runSinglePath(makeRngs(1), params);

        // Month 180 (end of year 15): still withdraws 700,000
        expect(res.totals[179] - res.totals[180]).toBeCloseTo(700_000, -1);
        // Month 181 (first month of year 16): withdraws 500,000
        expect(res.totals[180] - res.totals[181]).toBeCloseTo(500_000, -1);
        // Final balance after 180 * 700k + 180 * 500k = 216M
        expect(res.totals[360]).toBeCloseTo(500_000_000 - (180 * 700_000 + 180 * 500_000), -2);
    });

    it('applies single inflation multiplier (real terms / initial purchasing power) for fixed and AR-1 inflation', () => {
        // Fixed inflation 2%
        const fixedParams = makeBaseParams({
            initialRiskAsset: 1_000_000_000,
            monthlyExpense: 700_000,
            expenseChangeToggle: true,
            expenseChangeYear: 16,
            postChangeMonthlyExpense: 500_000,
            inflationRate: 2.0,
            simYears: 20,
        });
        const resFixed = runSinglePath(makeRngs(1), fixedParams);
        const inf180 = Math.pow(1.02, 180 / 12);
        const inf181 = Math.pow(1.02, 181 / 12);
        expect(resFixed.totals[179] - resFixed.totals[180]).toBeCloseTo(700_000 * inf180, -2);
        expect(resFixed.totals[180] - resFixed.totals[181]).toBeCloseTo(500_000 * inf181, -2);

        // AR-1 inflation: verify RNG consumption is identical between OFF and ON (CRN)
        const ar1Off = makeBaseParams({
            initialRiskAsset: 1_000_000_000,
            monthlyExpense: 700_000,
            expenseChangeToggle: false,
            expenseChangeYear: 11,
            postChangeMonthlyExpense: 350_000,
            expectedReturn: 6.0,
            volatility: 15.0,
            inflationRate: 2.0,
            useArInflation: true,
            simYears: 20,
        });
        const ar1On = { ...ar1Off, expenseChangeToggle: true };
        const rOff = runSinglePath(makeRngs(777), ar1Off);
        const rOn = runSinglePath(makeRngs(777), ar1On);
        // Months 0..120 must be identical because RNG sequence and spending are identical
        for (let m = 0; m <= 120; m++) {
            expect(rOn.totals[m]).toBe(rOff.totals[m]);
        }
        // Month 121 onward, spending is lower so total assets must be strictly higher
        expect(rOn.totals[121]).toBeGreaterThan(rOff.totals[121]);
    });

    it('composes spending guardrail with post-change base expense and restores to post-change base on release', () => {
        // Phase 1: Drop >= 20% via high withdrawal (2M/mo on 100M with 0% return -> month 10 reaches 80M, DD=-20% -> guardrail active at month 11)
        const activeParams = makeBaseParams({
            initialRiskAsset: 100_000_000,
            monthlyExpense: 2_000_000,
            expenseChangeToggle: true,
            expenseChangeYear: 2, // Year 2 = switch at month 13
            postChangeMonthlyExpense: 500_000,
            simYears: 2,
            guardrailToggle: true,
            guardrailTrigger: -20.0,
            guardrailReduction: -20.0,
            guardrailRelease: -15.0,
        });
        const resActive = runSinglePath(makeRngs(1), activeParams);
        // Month 11 & 12: 2M * 0.8 = 1.6M
        expect(resActive.totals[10] - resActive.totals[11]).toBeCloseTo(1_600_000, -1);
        expect(resActive.totals[11] - resActive.totals[12]).toBeCloseTo(1_600_000, -1);
        // Month 13 (after year 1, guardrail still active): 500k * 0.8 = 400k
        expect(resActive.totals[12] - resActive.totals[13]).toBeCloseTo(400_000, -1);

        // Phase 2: Guardrail activates before year 1, then recovers above release threshold (-5%) after year 1 due to positive return
        // With 100M, expectedReturn=30% (~2.2%/mo), high initial withdrawal 4M/mo drives DD below -10% by month 12;
        // after switching to 500k/mo at month 13, assets recover above -5% DD -> guardrail releases and spending returns to post-change base (500k)
        const releaseParams = makeBaseParams({
            initialRiskAsset: 100_000_000,
            monthlyExpense: 4_000_000,
            expenseChangeToggle: true,
            expenseChangeYear: 2,
            postChangeMonthlyExpense: 500_000,
            expectedReturn: 30.0,
            volatility: 0.0,
            inflationRate: 0.0,
            simYears: 3,
            guardrailToggle: true,
            guardrailTrigger: -10.0,
            guardrailReduction: -20.0,
            guardrailRelease: -5.0,
        });
        const resRelease = runSinglePath(makeRngs(1), releaseParams);
        const monthlyFactor = Math.exp(Math.log(1.3) / 12);
        // Month 13: guardrail is still active at month 12 end -> spending = 500k * 0.8 = 400k
        const expectedBeforeSpend13 = resRelease.totals[12] * monthlyFactor;
        expect(expectedBeforeSpend13 - resRelease.totals[13]).toBeCloseTo(400_000, -2);
        // By month 35, assets have recovered well above HWM -> guardrail has released -> month 36 spending = full 500k
        const expectedBeforeSpend36 = resRelease.totals[35] * monthlyFactor;
        expect(expectedBeforeSpend36 - resRelease.totals[36]).toBeCloseTo(500_000, -2);
    });

    it('stops cash buffer replenishment and resets lossSell consecutive count when postChangeMonthlyExpense is 0', () => {
        // (1) lossSell consecutive count reset when postChangeMonthlyExpense = 0
        const lossSellParams = makeBaseParams({
            initialRiskAsset: 100_000_000,
            initialCashBuffer: 10_000_000,
            monthlyExpense: 500_000,
            expenseChangeToggle: true,
            expenseChangeYear: 2, // Year 2 = switch at month 13
            postChangeMonthlyExpense: 0,
            simYears: 3,
            cashBufferToggle: false,
        });
        const resLossSell = runSinglePath(makeRngs(1), lossSellParams);
        expect(resLossSell.maxConsecutiveSellPeriod).toBe(12);
        expect(resLossSell.totals[12]).toBe(resLossSell.totals[36]);

        // (2) Cash buffer replenishment stops when postChangeMonthlyExpense = 0 (currentExpense * replenishPace === 0)
        // Use high return + positive inflation so cash buffer limit rises above initial cash and replenishment mode is active
        const replenishParams = makeBaseParams({
            initialRiskAsset: 100_000_000,
            initialCashBuffer: 10_000_000,
            monthlyExpense: 500_000,
            expenseChangeToggle: true,
            expenseChangeYear: 2, // Year 2 = switch at month 13
            postChangeMonthlyExpense: 0,
            expectedReturn: 15.0,
            volatility: 0.0,
            inflationRate: 5.0,
            simYears: 2,
            cashBufferToggle: true,
            drawdownTrigger: -20.0,
            drawdownReplenish: -5.0,
            replenishPace: 5.0,
        });
        const resReplenish = runSinglePath(makeRngs(1), replenishParams);
        // Months 1..12: total assets hit new highs -> replenishment mode active -> cash grows to track inflation-adjusted limit
        expect(resReplenish.cashes[12]).toBeGreaterThan(10_000_000);
        // Months 13..24: postChangeMonthlyExpense = 0 -> replenishAmount = min(shortage, 0 * 5) = 0 -> cash stays flat
        expect(resReplenish.cashes[24]).toBe(resReplenish.cashes[12]);
    });

    it('normalizes hidden scheduled withdrawal params to fixed defaults in convertToEffectiveParams when OFF (analysis cache protection)', () => {
        const offA = convertToEffectiveParams(makeBaseParams({
            expenseChangeToggle: false,
            expenseChangeYear: 5,
            postChangeMonthlyExpense: 100_000,
        }));
        const offB = convertToEffectiveParams(makeBaseParams({
            expenseChangeToggle: false,
            expenseChangeYear: 25,
            postChangeMonthlyExpense: 900_000,
        }));
        expect(JSON.stringify(offA)).toBe(JSON.stringify(offB));
        expect(offA.expenseChangeToggle).toBe(false);
        expect(offA.expenseChangeYear).toBe(16);
        expect(offA.postChangeMonthlyExpense).toBe(200_000);
    });

    it('safely keeps initial withdrawal when simYears = 1 (t > 12 never triggers)', () => {
        const params = makeBaseParams({
            initialRiskAsset: 50_000_000,
            monthlyExpense: 500_000,
            expenseChangeToggle: true,
            expenseChangeYear: 2,
            postChangeMonthlyExpense: 100_000,
            simYears: 1,
        });
        const res = runSinglePath(makeRngs(1), params);
        expect(res.totals[12]).toBeCloseTo(50_000_000 - 12 * 500_000, -1);
    });

    it('guards negative expenses and fractional expenseChangeYear on direct runSinglePath calls', () => {
        // Negative monthlyExpense & postChangeMonthlyExpense must clamp to 0 (no asset inflation)
        const negParams = makeBaseParams({
            initialRiskAsset: 100_000_000,
            monthlyExpense: -500_000,
            expenseChangeToggle: true,
            expenseChangeYear: 2,
            postChangeMonthlyExpense: -300_000,
            simYears: 2,
        });
        const resNeg = runSinglePath(makeRngs(1), negParams);
        expect(resNeg.totals[12]).toBe(100_000_000);
        expect(resNeg.totals[24]).toBe(100_000_000);

        // Fractional expenseChangeYear 2.6 rounds to 3 -> switchMonth = 24 -> switches at month 25
        const fracParams = makeBaseParams({
            initialRiskAsset: 100_000_000,
            monthlyExpense: 500_000,
            expenseChangeToggle: true,
            expenseChangeYear: 2.6,
            postChangeMonthlyExpense: 100_000,
            simYears: 3,
        });
        const resFrac = runSinglePath(makeRngs(1), fracParams);
        expect(resFrac.totals[23] - resFrac.totals[24]).toBeCloseTo(500_000, -1);
        expect(resFrac.totals[24] - resFrac.totals[25]).toBeCloseTo(100_000, -1);
    });
});
