// src/core/factors.ts
// Strategy lever definitions (FACTORS), UI-unit bounds (FACTOR_BOUNDS), and clamping helper.
// paramKey must match the corresponding property name in effectiveParams.
// This file is re-exported from analysis-state.ts.
import type { FactorDefinition } from '../types/params.js';

export const FACTORS: readonly FactorDefinition[] = [
    { key: 'initial_risk_asset_jpy', labelKey: 'analysis.factors.initial_risk_asset_jpy', categoryKey: 'analysis.category.asset', catClass: 'cat-asset', unitKey: 'unit.oku', step: 0.1, decimals: 1, scale: 1e8, paramKey: 'initialRiskAsset' },
    { key: 'initial_cash_buffer_jpy', labelKey: 'analysis.factors.initial_cash_buffer_jpy', categoryKey: 'analysis.category.asset', catClass: 'cat-asset', unitKey: 'unit.man', step: 500, decimals: 0, scale: 1e4, paramKey: 'initialCashBuffer' },
    { key: 'monthly_expense_jpy', labelKey: 'analysis.factors.monthly_expense_jpy', categoryKey: 'analysis.category.asset', catClass: 'cat-asset', unitKey: 'unit.man', step: 5, decimals: 0, scale: 1e4, paramKey: 'monthlyExpense' },
    { key: 'expected_return_pct', labelKey: 'analysis.factors.expected_return_pct', categoryKey: 'analysis.category.market', catClass: 'cat-market', unitKey: 'unit.percent', step: 1.0, decimals: 1, scale: 1, paramKey: 'expectedReturn' },
    { key: 'volatility_pct', labelKey: 'analysis.factors.volatility_pct', categoryKey: 'analysis.category.market', catClass: 'cat-market', unitKey: 'unit.percent', step: 1.0, decimals: 1, scale: 1, paramKey: 'volatility' },
    { key: 'inflation_rate_pct', labelKey: 'analysis.factors.inflation_rate_pct', categoryKey: 'analysis.category.market', catClass: 'cat-market', unitKey: 'unit.percent', step: 0.5, decimals: 1, scale: 1, paramKey: 'inflationRate' },
    { key: 'drawdown_trigger_pct', labelKey: 'analysis.factors.drawdown_trigger_pct', categoryKey: 'analysis.category.buffer', catClass: 'cat-buffer', unitKey: 'unit.percent', step: 5.0, decimals: 1, scale: 1, paramKey: 'drawdownTrigger', requiresFeature: 'cashBuffer' },
    { key: 'replenish_pace_x_expense', labelKey: 'analysis.factors.replenish_pace_x_expense', categoryKey: 'analysis.category.buffer', catClass: 'cat-buffer', unitKey: 'unit.multiplier', step: 0.5, decimals: 1, scale: 1, paramKey: 'replenishPace', requiresFeature: 'cashBuffer' },
    { key: 'guardrail_trigger_pct', labelKey: 'analysis.factors.guardrail_trigger_pct', categoryKey: 'analysis.category.guardrail', catClass: 'cat-guardrail', unitKey: 'unit.percent', step: 5.0, decimals: 1, scale: 1, paramKey: 'guardrailTrigger', requiresFeature: 'guardrail' },
    { key: 'guardrail_reduction_pct', labelKey: 'analysis.factors.guardrail_reduction_pct', categoryKey: 'analysis.category.guardrail', catClass: 'cat-guardrail', unitKey: 'unit.percent', step: 5.0, decimals: 1, scale: 1, paramKey: 'guardrailReduction', requiresFeature: 'guardrail' },
];

export interface FactorBounds {
    readonly min?: number;
    readonly max?: number;
}

/**
 * UI-unit clamping bounds per factor key.
 * Kept separate from FACTORS so CLI `list-factors` JSON schema remains invariant.
 */
export const FACTOR_BOUNDS: Readonly<Record<string, FactorBounds>> = Object.freeze({
    initial_risk_asset_jpy: Object.freeze({ min: 0 }),
    initial_cash_buffer_jpy: Object.freeze({ min: 0 }),
    monthly_expense_jpy: Object.freeze({ min: 0 }),
    expected_return_pct: Object.freeze({ min: -99.99 }),
    volatility_pct: Object.freeze({ min: 0 }),
    inflation_rate_pct: Object.freeze({ min: -99.99 }),
    drawdown_trigger_pct: Object.freeze({ min: -100, max: 0 }),
    replenish_pace_x_expense: Object.freeze({ min: 0 }),
    guardrail_trigger_pct: Object.freeze({ min: -100, max: 0 }),
    guardrail_reduction_pct: Object.freeze({ min: -100, max: 0 }),
});

/**
 * Clamps a factor's UI-unit value according to FACTOR_BOUNDS.
 * Unknown factor keys pass through unchanged.
 * @param factorKey - Key from `FACTORS` (e.g., `'expected_return_pct'`).
 * @param uiValue - Candidate factor value in UI units.
 * @returns Clamped value within `FACTOR_BOUNDS[factorKey]`, or `uiValue` if unbounded.
 */
export function clampFactorValue(factorKey: string, uiValue: number): number {
    const bounds = FACTOR_BOUNDS[factorKey];
    if (!bounds) return uiValue;
    let clamped = uiValue;
    if (bounds.min !== undefined && clamped < bounds.min) clamped = bounds.min;
    if (bounds.max !== undefined && clamped > bounds.max) clamped = bounds.max;
    return clamped;
}
