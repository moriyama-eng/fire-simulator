import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { convertComparisonParamsToLegacy, runAllScenarios } from '../../src/comparison-runner.js';
import * as CS from '../../src/comparison-state.js';
import { _resetLangSwitchLockForTest } from '../../src/app/ui-helpers.js';
import { runSimulation } from '../../src/simulation-engine.js';
import { makeMockScenarioInputs, makeMockSimResult, mockT } from '../helpers/comparison-fixtures.js';
import type { ComparisonScenarioInputs } from '../../src/comparison-state.js';

vi.mock('../../src/simulation-engine.js');

const runSimulationMock = runSimulation as unknown as ReturnType<typeof vi.fn>;

describe('comparison-runner', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        CS._resetComparisonStateForTest();
        _resetLangSwitchLockForTest();
        runSimulationMock.mockResolvedValue(makeMockSimResult());
    });

    afterEach(() => {
        _resetLangSwitchLockForTest();
    });

    describe('convertComparisonParamsToLegacy', () => {
        it('converts basic fields correctly', () => {
            const inputs = makeMockScenarioInputs({
                initialRiskAsset: 150000000,
                expectedReturn: 11.0,
                volatility: 19.0,
                simYears: 35,
                cashBufferEnabled: true,
                guardrailEnabled: true,
            });
            const legacy = convertComparisonParamsToLegacy(inputs, 123456, 10000);
            expect(legacy.initialRiskAsset).toBe(150000000);
            expect(legacy.expectedReturn).toBe(11.0);
            expect(legacy.simYears).toBe(35);
            expect(legacy.cashBufferToggle).toBe(true);
            expect(legacy.guardrailToggle).toBe(true);
            expect(legacy.seedNum).toBe(123456);
            expect(legacy.simPaths).toBe(10000);
        });

        it('sets initialCashBuffer to 0 when CB disabled', () => {
            const inputs = makeMockScenarioInputs({ cashBufferEnabled: false, initialCashBuffer: 10000000 });
            const legacy = convertComparisonParamsToLegacy(inputs, 123456, 10000);
            expect(legacy.initialCashBuffer).toBe(0);
        });

        it('handles t-distribution mode correctly', () => {
            const inputs = makeMockScenarioInputs({ returnModel: 'log-t', tDfMode: 'manual', tDfManual: 6.0 });
            const legacy = convertComparisonParamsToLegacy(inputs, 123456, 10000);
            expect(legacy.useTDistribution).toBe(true);
            expect(legacy.simDfManual).toBe(true);
            expect(legacy.simDfNum).toBe(6.0);
        });

        it('handles AR-1 inflation model correctly', () => {
            const inputs = makeMockScenarioInputs({ inflationModel: 'ar1', infVol: 2.5, infAr: 0.7 });
            const legacy = convertComparisonParamsToLegacy(inputs, 123456, 10000);
            expect(legacy.useArInflation).toBe(true);
            expect(legacy.infVol).toBe(2.5);
            expect(legacy.infAr).toBe(0.7);
        });

        it('preserves valid negative threshold values', () => {
            const inputs = makeMockScenarioInputs({ drawdownTrigger: -30, drawdownReplenish: -10, guardrailTrigger: -25 });
            const legacy = convertComparisonParamsToLegacy(inputs, 123456, 10000);
            expect(legacy.drawdownTrigger).toBe(-30);
            expect(legacy.drawdownReplenish).toBe(-10);
            expect(legacy.guardrailTrigger).toBe(-25);
        });

        it('clamps targetAssetRatio', () => {
            const inputs = makeMockScenarioInputs({ targetAssetRatio: 600 });
            const legacy = convertComparisonParamsToLegacy(inputs, 123456, 10000);
            expect(legacy.targetAssetRatio).toBe(500);
            const inputs2 = makeMockScenarioInputs({ targetAssetRatio: -10 });
            const legacy2 = convertComparisonParamsToLegacy(inputs2, 123456, 10000);
            expect(legacy2.targetAssetRatio).toBe(0);
        });

        it('clamps simPaths to 5000 minimum', () => {
            const inputs = makeMockScenarioInputs();
            let legacy = convertComparisonParamsToLegacy(inputs, 123456, 500);
            expect(legacy.simPaths).toBe(5000);
            legacy = convertComparisonParamsToLegacy(inputs, 123456, 60000);
            expect(legacy.simPaths).toBe(50000);
        });

        it('guards tDfManual undefined', () => {
            const inputs = makeMockScenarioInputs({ tDfManual: undefined });
            const legacy = convertComparisonParamsToLegacy(inputs as unknown as ComparisonScenarioInputs, 123456, 10000);
            expect(legacy.simDfNum).toBe(4.0);
        });

        it('propagates scheduled withdrawal params and clamps expenseChangeYear to simYears', () => {
            const inputs = makeMockScenarioInputs({
                simYears: 15,
                expenseChangeEnabled: true,
                expenseChangeYear: 25,
                postChangeMonthlyExpense: 150_000,
            });
            const legacy = convertComparisonParamsToLegacy(inputs, 123456, 10000);
            expect(legacy.expenseChangeToggle).toBe(true);
            expect(legacy.expenseChangeYear).toBe(15);
            expect(legacy.postChangeMonthlyExpense).toBe(150_000);
        });

        it('applies unified defensive clamps for monetary fields, volatility, rates, and guardrailRelease', () => {
            const inputs = makeMockScenarioInputs({
                initialRiskAsset: -100_000_000,
                cashBufferEnabled: true,
                initialCashBuffer: -5_000_000,
                monthlyExpense: -300_000,
                expectedReturn: -150,
                volatility: -15,
                inflationRate: -150,
                guardrailEnabled: true,
                guardrailTrigger: -10,
                guardrailRelease: -25,
                guardrailReduction: -150,
            });
            const legacy = convertComparisonParamsToLegacy(inputs, 123456, 10000);
            expect(legacy.initialRiskAsset).toBe(0);
            expect(legacy.initialCashBuffer).toBe(0);
            expect(legacy.monthlyExpense).toBe(0);
            expect(legacy.expectedReturn).toBe(-99.99);
            expect(legacy.volatility).toBe(0);
            expect(legacy.inflationRate).toBe(-99.99);
            expect(legacy.guardrailTrigger).toBe(-10);
            expect(legacy.guardrailRelease).toBe(-10);
            expect(legacy.guardrailReduction).toBe(-100);
        });

        it('normalizes simYears with safeNumber and integer >= 1 clamp before clamping expenseChangeYear', () => {
            const decimalLegacy = convertComparisonParamsToLegacy(
                makeMockScenarioInputs({ simYears: 15.7, expenseChangeEnabled: true, expenseChangeYear: 20 }),
                123456,
                10000
            );
            expect(decimalLegacy.simYears).toBe(16);
            expect(decimalLegacy.expenseChangeYear).toBe(16);

            const zeroLegacy = convertComparisonParamsToLegacy(
                makeMockScenarioInputs({ simYears: 0, expenseChangeEnabled: true, expenseChangeYear: 10 }),
                123456,
                10000
            );
            expect(zeroLegacy.simYears).toBe(1);
            expect(zeroLegacy.expenseChangeYear).toBe(2);

            const negLegacy = convertComparisonParamsToLegacy(
                makeMockScenarioInputs({ simYears: -5, expenseChangeEnabled: true, expenseChangeYear: 10 }),
                123456,
                10000
            );
            expect(negLegacy.simYears).toBe(1);
            expect(negLegacy.expenseChangeYear).toBe(2);

            const nanLegacy = convertComparisonParamsToLegacy(
                makeMockScenarioInputs({ simYears: Number.NaN, expenseChangeEnabled: true, expenseChangeYear: 25 }),
                123456,
                10000
            );
            expect(nanLegacy.simYears).toBe(30);
            expect(nanLegacy.expenseChangeYear).toBe(25);
        });
    });

    describe('runAllScenarios', () => {
        it('executes simulations for all scenarios sequentially', async () => {
            CS.initScenarios(makeMockScenarioInputs(), mockT);
            CS.addScenario(makeMockScenarioInputs(), mockT);
            const progressSpy = vi.fn();
            const completeSpy = vi.fn();
            const errorSpy = vi.fn();
            await runAllScenarios(progressSpy, () => {}, completeSpy, errorSpy);
            expect(runSimulationMock).toHaveBeenCalledTimes(2);
            expect(progressSpy).toHaveBeenCalledWith(1, 2);
            expect(progressSpy).toHaveBeenCalledWith(2, 2);
            expect(completeSpy).toHaveBeenCalledTimes(1);
            expect(errorSpy).not.toHaveBeenCalled();
        });

        it('handles simulation errors and continues', async () => {
            runSimulationMock.mockRejectedValueOnce(new Error('Sim failed'));
            CS.initScenarios(makeMockScenarioInputs(), mockT);
            CS.addScenario(makeMockScenarioInputs(), mockT);
            const errorSpy = vi.fn();
            const completeSpy = vi.fn();
            await runAllScenarios(() => {}, () => {}, completeSpy, errorSpy);
            expect(errorSpy).toHaveBeenCalledTimes(1);
            expect(completeSpy).toHaveBeenCalledTimes(1);
            const scenarios = CS.getScenarios();
            expect(scenarios[0]?.error).toBeDefined();
            expect(scenarios[1]?.error).toBeNull();
        });

        it('does nothing if no scenarios', async () => {
            await runAllScenarios(() => {}, () => {}, () => {}, () => {});
            expect(runSimulationMock).not.toHaveBeenCalled();
        });

        it('sets isRunning flag correctly even on error', async () => {
            runSimulationMock.mockRejectedValueOnce(new Error('Sim failed'));
            CS.initScenarios(makeMockScenarioInputs(), mockT);
            expect(CS.getIsRunning()).toBe(false);
            await runAllScenarios(() => {}, () => {}, () => {}, () => {});
            expect(CS.getIsRunning()).toBe(false);
        });

        it('handles non-Error rejection and error. prefix in runAllScenarios', async () => {
            runSimulationMock.mockRejectedValueOnce('raw string error');
            runSimulationMock.mockRejectedValueOnce(new Error('error.customError'));
            runSimulationMock.mockRejectedValueOnce(new Error(''));
            CS.initScenarios(makeMockScenarioInputs(), mockT);
            CS.addScenario(makeMockScenarioInputs(), mockT);
            CS.addScenario(makeMockScenarioInputs(), mockT);
            const errorSpy = vi.fn();
            await runAllScenarios(() => {}, () => {}, () => {}, errorSpy);
            expect(errorSpy).toHaveBeenCalledTimes(3);
        });

        it('guards against re-entry when already running and passes null progressCallback to runSimulation', async () => {
            CS.initScenarios(makeMockScenarioInputs(), mockT);
            CS.setIsRunning(true);
            const allDone = vi.fn();
            await runAllScenarios(() => {}, () => {}, allDone, () => {});
            expect(runSimulationMock).not.toHaveBeenCalled();
            expect(allDone).not.toHaveBeenCalled();

            CS.setIsRunning(false);
            await runAllScenarios(() => {}, () => {}, allDone, () => {});
            expect(runSimulationMock).toHaveBeenCalledTimes(1);
            expect(runSimulationMock.mock.calls[0][2]).toBeNull();
        });
    });
});
