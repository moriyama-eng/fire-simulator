// src/analysis-runner.ts
// Analysis tab scenario generation and execution

import * as AS from './analysis-state.js';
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
import { runSimulation } from './simulation-engine.js';
import type { SimulationParams } from './types/params.js';
import type { AggregatedMetrics } from './types/simulation.js';
import type { FactorDefinition } from './types/params.js';
import type { BaseEffectiveParams, BaseMetrics, ScenarioPoint, AnalysisResult } from './analysis-state.js';

export type { AnalysisResult, BaseMetrics, ScenarioPoint };

/**
 * Converts analysis effective parameters (`ep`) to the `SimulationParams` format required by the engine,
 * applying canonical clamps, zeroing `initialCashBuffer` when `cashBufferToggle` is false, and forcing
 * `useFixedSeed: true` (paired with `convertToEffectiveParams` in `app/actions.ts`).
 */
export function convertToLegacyParams(ep: BaseEffectiveParams): SimulationParams {
    const simYears = Math.max(1, Math.round(safeNumber(ep.simYears, DEFAULTS.simYears)));
    const guardrailToggle = ep.guardrailToggle ?? false;
    const guardrailTrigger = clampNonPositive(ep.guardrailTrigger ?? 0);
    return {
        initialRiskAsset: clampNonNegative(ep.initialRiskAsset),
        initialCashBuffer: ep.cashBufferToggle ? clampNonNegative(ep.initialCashBuffer ?? 0) : 0,
        monthlyExpense: clampNonNegative(ep.monthlyExpense),
        expenseChangeToggle: ep.expenseChangeToggle ?? false,
        expenseChangeYear: clampExpenseChangeYear(ep.expenseChangeYear, simYears),
        postChangeMonthlyExpense: clampNonNegative(ep.postChangeMonthlyExpense ?? 200_000),
        expectedReturn: Math.max(-99.99, ep.expectedReturn),
        volatility: clampNonNegative(ep.volatility),
        inflationRate: Math.max(-99.99, ep.inflationRate),
        simYears,
        simPaths: Math.max(5000, Math.min(50000, ep.simPaths)),
        cashBufferToggle: ep.cashBufferToggle ?? false,
        drawdownTrigger: clampNonPositive(ep.drawdownTrigger ?? 0),
        drawdownReplenish: clampNonPositive(ep.drawdownReplenish ?? 0),
        replenishPace: clampNonNegative(ep.replenishPace ?? 0),
        guardrailToggle,
        guardrailTrigger,
        guardrailReduction: clampRange(ep.guardrailReduction ?? 0, -100, 0),
        guardrailRelease: resolveGuardrailRelease(
            guardrailToggle,
            guardrailTrigger,
            clampNonPositive(ep.guardrailRelease ?? 0)
        ),
        useArInflation: ep.useArInflation ?? false,
        infVol: clampNonNegative(ep.infVol ?? 2.0),
        infAr: clampRange(ep.infAr ?? 0.5, 0, 1.0),
        useTDistribution: ep.modelType === 'log-t',
        simDfManual: ep.simDfManual ?? false,
        simDfNum: clampMinDf(ep.simDfNum ?? 4.0),
        useFixedSeed: true,
        seedNum: ep.seed,
        targetAssetRatio: clampRange(ep.targetAssetRatio, 0, 500),
    };
}

export interface AnalysisProgress {
    done: number;
    total: number;
}

export async function runAnalysis(onProgress?: (progress: AnalysisProgress) => void): Promise<AnalysisResult> {
    const baseEp = AS.getState().baseEffectiveParams;
    if (!baseEp) throw new Error('error.noBase');
    const selected = AS.getSelectedFactors();
    if (selected.length === 0) throw new Error('error.noFactors');

    const baseLegacy = convertToLegacyParams(baseEp);
    const pcts = [10, 30, 50, 70, 90];
    const totalScenarios = 1 + selected.length * 4;
    if (onProgress) onProgress({ done: 0, total: totalScenarios });

    const baseRes = await runSimulation(baseLegacy, pcts, null);
    const baseMetrics = extractMetrics(baseRes);

    const perFactorResults: Record<string, ScenarioPoint[]> = {};
    let current = 1;
    for (const factorKey of selected) {
        const factor = AS.FACTORS.find(f => f.key === factorKey);
        if (!factor) continue;
        const baseValue = AS.getFactorBaseValue(factorKey); // Factor UI unit (JPY scale)
        if (baseValue === null) continue;
        const results: ScenarioPoint[] = [];
        for (const level of [-2, -1, 0, 1, 2]) {
            if (level === 0) continue; // Skip the baseline level (level=0) as it has already been executed
            const modifiedEp: BaseEffectiveParams = { ...baseEp };
            // Pass the clamped value in factor UI units (JPY scale). applyFactorChange multiplies by scale to convert to the raw value.
            const clampedUiValue = AS.clampFactorValue(factor.key, baseValue + factor.step * level);
            applyFactorChange(modifiedEp, factor, clampedUiValue);
            const leg = convertToLegacyParams(modifiedEp);
            const res = await runSimulation(leg, pcts, null);
            // Calculate the display value after change (divide by scale to convert back to factor UI units, JPY scale)
            const rawValue = modifiedEp[factor.paramKey];
            const displayValue = (typeof rawValue === 'number' ? rawValue : 0) / (factor.scale || 1);
            results.push({
                level,
                metrics: extractMetrics(res),
                modifiedEp: { ...modifiedEp },
                modifiedValue: displayValue
            });
            current++;
            if (onProgress) onProgress({ done: current, total: totalScenarios });
        }
        perFactorResults[factorKey] = results;
    }

    return {
        baseScenario: { metrics: baseMetrics },
        perFactorResults,
    };
}

export function applyFactorChange(ep: BaseEffectiveParams, factor: FactorDefinition, value: number): void {
    const scaledValue = factor.scale && factor.scale !== 1 ? Math.round(value * factor.scale) : value;
    ep[factor.paramKey] = scaledValue;
}

function extractMetrics(simResult: AggregatedMetrics): BaseMetrics {
    const pcts = [10, 30, 50, 70, 90];
    const p10Idx = pcts.indexOf(10);
    return {
        success_rate_pct: simResult.successRate,
        final_median_jpy: simResult.finalMedian,
        final_p10_jpy: simResult.totalPercentileData[p10Idx][simResult.dataLen - 1],
        worst10_max_dd: simResult.worst10MaxDd,
        target_asset_maintain_rate: simResult.targetAssetMaintainRate,
    };
}
