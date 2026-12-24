// src/comparison-runner.ts
// Comparison tab execution logic

import { runSimulation } from './simulation-engine.js';
import {
    clampExpenseChangeYear,
    clampMinDf,
    clampNonNegative,
    clampNonPositive,
    clampRange,
    DEFAULTS,
    resolveGuardrailRelease,
    safeNumber,
} from './core/params.js';
import { setScenarioResult, setScenarioError, setIsRunning, getIsRunning, getScenarios, getCommonSeed, getCommonPaths } from './comparison-state.js';
import type { ComparisonScenarioInputs } from './comparison-state.js';
import type { SimulationParams } from './types/params.js';
import type { AggregatedMetrics } from './types/simulation.js';
import { t } from './i18n.js';
import { acquireLangSwitchLock } from './app/ui-helpers.js';

export function convertComparisonParamsToLegacy(
    inputs: ComparisonScenarioInputs,
    commonSeed: number,
    commonPaths: number
): SimulationParams {
    const simYears = Math.max(1, Math.round(safeNumber(inputs.simYears, DEFAULTS.simYears)));
    const simPaths = Math.max(5000, Math.min(50000, commonPaths));
    // Guard for tDfManual (against undefined): default value is the same as DEFAULTS.simDfNum (4.0)
    const tDfManualValue = (inputs.tDfManual !== undefined && inputs.tDfManual !== null) ? inputs.tDfManual : 4.0;
    const guardrailTrigger = clampNonPositive(inputs.guardrailTrigger);

    return {
        initialRiskAsset: clampNonNegative(inputs.initialRiskAsset),
        initialCashBuffer: inputs.cashBufferEnabled ? clampNonNegative(inputs.initialCashBuffer) : 0,
        monthlyExpense: clampNonNegative(inputs.monthlyExpense),
        expenseChangeToggle: Boolean(inputs.expenseChangeEnabled),
        expenseChangeYear: clampExpenseChangeYear(inputs.expenseChangeYear ?? DEFAULTS.expenseChangeYear, simYears),
        postChangeMonthlyExpense: clampNonNegative(inputs.postChangeMonthlyExpense ?? 200_000),
        expectedReturn: Math.max(-99.99, inputs.expectedReturn),
        volatility: clampNonNegative(inputs.volatility),
        inflationRate: Math.max(-99.99, inputs.inflationRate),
        simYears,
        simPaths: simPaths,
        cashBufferToggle: inputs.cashBufferEnabled,
        drawdownTrigger: clampNonPositive(inputs.drawdownTrigger),
        drawdownReplenish: clampNonPositive(inputs.drawdownReplenish),
        replenishPace: clampNonNegative(inputs.replenishPace),
        guardrailToggle: inputs.guardrailEnabled,
        guardrailTrigger,
        guardrailReduction: clampRange(inputs.guardrailReduction, -100, 0),
        guardrailRelease: resolveGuardrailRelease(
            inputs.guardrailEnabled,
            guardrailTrigger,
            clampNonPositive(inputs.guardrailRelease)
        ),
        useArInflation: inputs.inflationModel === 'ar1',
        infVol: clampNonNegative(inputs.infVol),
        infAr: clampRange(inputs.infAr, 0, 1.0),
        useTDistribution: inputs.returnModel === 'log-t',
        simDfManual: inputs.tDfMode === 'manual',
        simDfNum: clampMinDf(tDfManualValue),
        useFixedSeed: true,
        seedNum: commonSeed,
        targetAssetRatio: clampRange(inputs.targetAssetRatio, 0, 500),
    };
}

export async function runAllScenarios(
    onProgress: (current: number, total: number) => void,
    onScenarioComplete: (id: string, result: AggregatedMetrics) => void,
    onAllComplete: () => void,
    onError: (id: string, errorMsg: string) => void
): Promise<void> {
    if (getIsRunning()) return;
    const scenarios = getScenarios();
    if (scenarios.length === 0) {
        onAllComplete();
        return;
    }

    setIsRunning(true);
    const releaseLangLock = acquireLangSwitchLock();
    const seed = getCommonSeed();
    const paths = getCommonPaths();
    const percentiles = [10, 30, 50, 70, 90];

    try {
        for (let i = 0; i < scenarios.length; i++) {
            const scenario = scenarios[i];
            onProgress(i + 1, scenarios.length);
            try {
                const legacyParams = convertComparisonParamsToLegacy(scenario.inputs, seed, paths);
                const result = await runSimulation(legacyParams, percentiles, null);
                setScenarioResult(scenario.id, result);
                onScenarioComplete(scenario.id, result);
            } catch (err: unknown) {
                const message = err instanceof Error ? err.message : String(err);
                const errorMsg = message.startsWith('error.') ? t(message) : (message || t('error.simulationFailed'));
                setScenarioError(scenario.id, errorMsg);
                onError(scenario.id, errorMsg);
                console.error(`Simulation failed for scenario "${scenario.name}":`, err);
            }
        }
        // Do not call onProgress after the loop ends (prevents duplicate progress notification after completion)
    } finally {
        setIsRunning(false);
        releaseLangLock();
        onAllComplete();
    }
}
