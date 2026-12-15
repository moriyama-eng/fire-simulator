// src/comparison-runner.ts
// Comparison tab execution logic

import { runSimulation } from './simulation-engine.js';
import { clampExpenseChangeYear, DEFAULTS } from './core/params.js';
import { setScenarioResult, setScenarioError, setIsRunning, getIsRunning, getScenarios, getCommonSeed, getCommonPaths } from './comparison-state.js';
import type { ComparisonScenarioInputs } from './comparison-state.js';
import type { SimulationParams } from './types/params.js';
import type { AggregatedMetrics } from './types/simulation.js';
import { t } from './i18n.js';
import { setLangButtonsDisabled } from './app/ui-helpers.js';

export function convertComparisonParamsToLegacy(
    inputs: ComparisonScenarioInputs,
    commonSeed: number,
    commonPaths: number
): SimulationParams {
    const simPaths = Math.max(5000, Math.min(50000, commonPaths));
    const clampNegative = (val: number): number => Math.min(0, val);
    const clampPositive = (val: number, minVal = 0): number => Math.max(minVal, val);
    // Guard for tDfManual (against undefined): default value is the same as DEFAULTS.simDfNum (4.0)
    const tDfManualValue = (inputs.tDfManual !== undefined && inputs.tDfManual !== null) ? inputs.tDfManual : 4.0;

    return {
        initialRiskAsset: inputs.initialRiskAsset,
        initialCashBuffer: inputs.cashBufferEnabled ? inputs.initialCashBuffer : 0,
        monthlyExpense: inputs.monthlyExpense,
        expenseChangeToggle: Boolean(inputs.expenseChangeEnabled),
        expenseChangeYear: clampExpenseChangeYear(inputs.expenseChangeYear ?? DEFAULTS.expenseChangeYear, inputs.simYears),
        postChangeMonthlyExpense: Math.max(0, inputs.postChangeMonthlyExpense ?? 200_000),
        expectedReturn: inputs.expectedReturn,
        volatility: inputs.volatility,
        inflationRate: inputs.inflationRate,
        simYears: inputs.simYears,
        simPaths: simPaths,
        cashBufferToggle: inputs.cashBufferEnabled,
        drawdownTrigger: clampNegative(inputs.drawdownTrigger),
        drawdownReplenish: clampNegative(inputs.drawdownReplenish),
        replenishPace: clampPositive(inputs.replenishPace),
        guardrailToggle: inputs.guardrailEnabled,
        guardrailTrigger: clampNegative(inputs.guardrailTrigger),
        guardrailReduction: clampNegative(inputs.guardrailReduction),
        guardrailRelease: clampNegative(inputs.guardrailRelease),
        useArInflation: inputs.inflationModel === 'ar1',
        infVol: clampPositive(inputs.infVol),
        infAr: Math.min(1.0, Math.max(0, inputs.infAr)),
        useTDistribution: inputs.returnModel === 'log-t',
        simDfManual: inputs.tDfMode === 'manual',
        simDfNum: Math.max(2.5, tDfManualValue),
        useFixedSeed: true,
        seedNum: commonSeed,
        targetAssetRatio: Math.min(500, Math.max(0, inputs.targetAssetRatio)),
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
    setLangButtonsDisabled(true);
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
        // Do not call onProgress after the loop ends (prevents double execution)
    } finally {
        setIsRunning(false);
        setLangButtonsDisabled(false);
        onAllComplete();
    }
}
