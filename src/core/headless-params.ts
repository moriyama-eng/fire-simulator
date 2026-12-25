// src/core/headless-params.ts
// Headless execution parameter normalization module.
// Currency is label-only. No fixed-rate conversion ($1=100JPY) is applied.
// All monetary values are accepted in base currency units (JPY or USD).

import {
    clampSimPaths,
    clampNonPositive,
    clampNonNegative,
    clampRange,
    clampMinDf,
    clampExpenseChangeYear,
    resolveGuardrailRelease
} from './params.js';
import type { HeadlessParams } from '../types/params.js';

// ----- Defaults for headless execution (base currency units) -----
// Do NOT mix in UI-unit DEFAULTS from src/core/params.ts.
export const HEADLESS_DEFAULTS: Readonly<HeadlessParams> = Object.freeze({
    initialRiskAsset:  100_000_000,   // 100M JPY equivalent (base unit)
    initialCashBuffer:  10_000_000,   // 10M JPY equivalent
    monthlyExpense:        300_000,   // 300K JPY equivalent
    expenseChangeYear:          16,   // 1-indexed start year (Year 16 = month 181 onward)
    postChangeMonthlyExpense: 200_000, // 200K JPY equivalent (real terms, initial purchasing power)
    expectedReturn:           10.0,
    volatility:               18.0,
    inflationRate:             2.0,
    simYears:                   30,
    simPaths:                10000,
    drawdownTrigger:         -20.0,
    drawdownReplenish:        -5.0,
    replenishPace:             5.0,
    guardrailTrigger:        -20.0,
    guardrailReduction:      -20.0,
    guardrailRelease:        -15.0,
    infVol:                    2.0,
    infAr:                     0.5,
    simDfNum:                  4.0,
    seedNum:                123456,
    targetAssetRatio:        100.0,
    // Boolean fields (all false by default)
    expenseChangeToggle:     false,
    cashBufferToggle:        false,
    guardrailToggle:         false,
    useArInflation:          false,
    useTDistribution:        false,
    simDfManual:             false,   // false = auto DF mode (uses calcAutoDf)
    currency:               'JPY',
});

// ----- Percentiles normalization -----
/**
 * Normalize a percentiles array for headless execution:
 * - Numeric inputs are rounded to integers in the range 1-99 (non-numeric, boolean, null, empty strings rejected)
 * - Deduplicated
 * - Sorted ascending
 * - Maximum 5 entries
 * - Returns default [10,30,50,70,90] when input is empty or invalid
 * @param arr - Raw percentiles input (typically from JSON).
 * @returns Normalized ascending array of 1–5 integer percentiles.
 */
export function normalizeHeadlessPercentiles(arr: unknown): number[] {
    const DEFAULT_PERCENTILES = [10, 30, 50, 70, 90];
    if (!Array.isArray(arr) || arr.length === 0) return DEFAULT_PERCENTILES;

    const valid = (arr as unknown[])
        .filter(v => v !== null && v !== '' && typeof v !== 'boolean')
        .map(v => Math.round(Number(v)))
        .filter(v => Number.isFinite(v) && v >= 1 && v <= 99);

    // Deduplicate and sort ascending
    const unique = [...new Set(valid)].sort((a, b) => a - b);
    // Limit to 5 entries
    const limited = unique.slice(0, 5);

    return limited.length === 0 ? DEFAULT_PERCENTILES : limited;
}

// ----- Parameter normalization (single clamp aggregation layer) -----
/**
 * Accept raw input (flat JSON in base currency units), fill missing fields with
 * HEADLESS_DEFAULTS, and apply input clamps/corrections aligned with getParamsFromInputs.
 * This function is the primary input clamp layer; runSimulationHeadless does not clamp
 * input fields (aside from deriving `usedDf` with `Math.max(2.5, ...)`).
 * @param raw - Optional partial or unvalidated input parameter object.
 * @returns Fully normalized HeadlessParams ready for `runSimulationHeadless`.
 */
export function normalizeHeadlessParams(raw?: Record<string, unknown> | Partial<HeadlessParams>): HeadlessParams {
    // Fill missing fields with HEADLESS_DEFAULTS
    const p: HeadlessParams = { ...HEADLESS_DEFAULTS, ...raw };

    // ----- Sanitize floats (NaN/Inf/null/empty/boolean fall back to default value) -----
    const safeFloat = (key: keyof HeadlessParams): number => {
        const rawVal: unknown = p[key];
        if (rawVal === null || rawVal === '' || typeof rawVal === 'boolean') {
            return HEADLESS_DEFAULTS[key] as number;
        }
        const v = Number(rawVal);
        return Number.isFinite(v) ? v : (HEADLESS_DEFAULTS[key] as number);
    };

    // ----- Normalize booleans strictly (only literal true enables a flag) -----
    p.expenseChangeToggle = p.expenseChangeToggle === true;
    p.cashBufferToggle    = p.cashBufferToggle === true;
    p.guardrailToggle  = p.guardrailToggle === true;
    p.useArInflation   = p.useArInflation === true;
    p.useTDistribution = p.useTDistribution === true;
    p.simDfManual      = p.simDfManual === true;

    p.expectedReturn = Math.max(-99.99, safeFloat('expectedReturn'));
    p.volatility     = clampNonNegative(safeFloat('volatility'));
    p.inflationRate  = Math.max(-99.99, safeFloat('inflationRate'));

    // ----- Clamps (aligned across getParamsFromInputs, comparison-runner, and analysis-runner) -----

    // simPaths: clamp to [5000, 50000] and round (matches getParamsFromInputs)
    p.simPaths = clampSimPaths(safeFloat('simPaths'));

    // simYears: minimum 1 (prevents zero-month or negative dataLen)
    p.simYears = Math.max(1, Math.round(safeFloat('simYears')));

    // seedNum: clamp to [1, 99999999] (preserve 0 -> default fallback for backwards compatibility)
    const rawSeed = safeFloat('seedNum');
    p.seedNum = Math.min(99999999, Math.max(1, Math.floor(rawSeed === 0 ? HEADLESS_DEFAULTS.seedNum : rawSeed)));

    // Monetary values: guard against negatives
    p.initialRiskAsset         = Math.max(0, safeFloat('initialRiskAsset'));
    p.initialCashBuffer        = Math.max(0, safeFloat('initialCashBuffer'));
    p.monthlyExpense           = Math.max(0, safeFloat('monthlyExpense'));
    p.expenseChangeYear        = clampExpenseChangeYear(safeFloat('expenseChangeYear'), p.simYears);
    p.postChangeMonthlyExpense = Math.max(0, safeFloat('postChangeMonthlyExpense'));

    // Non-positive and range clamps (matches getParamsFromInputs)
    p.drawdownTrigger    = clampNonPositive(safeFloat('drawdownTrigger'));
    p.drawdownReplenish  = clampNonPositive(safeFloat('drawdownReplenish'));
    p.guardrailTrigger   = clampNonPositive(safeFloat('guardrailTrigger'));
    p.guardrailReduction = clampRange(safeFloat('guardrailReduction'), -100, 0);
    p.guardrailRelease   = clampNonPositive(safeFloat('guardrailRelease'));

    // Non-negative clamp (matches getParamsFromInputs)
    p.replenishPace = clampNonNegative(safeFloat('replenishPace'));

    // infVol: minimum 0 (matches getParamsFromInputs and comparison-runner)
    p.infVol = clampNonNegative(safeFloat('infVol'));

    // infAr: clamp to [0, 1.0] (matches getParamsFromInputs and comparison-runner)
    p.infAr = clampRange(safeFloat('infAr'), 0, 1.0);

    // simDfNum: minimum 2.5 (matches getParamsFromInputs)
    p.simDfNum = clampMinDf(safeFloat('simDfNum'));

    // targetAssetRatio: clamp to [0, 500] (matches getParamsFromInputs and comparison-runner)
    p.targetAssetRatio = clampRange(safeFloat('targetAssetRatio'), 0, 500);

    // ----- Guardrail cross-validation -----
    // When guardrailToggle is true and guardrailRelease < guardrailTrigger,
    // snap guardrailRelease to guardrailTrigger (shared with core/params.ts).
    p.guardrailRelease = resolveGuardrailRelease(p.guardrailToggle, p.guardrailTrigger, p.guardrailRelease);

    // currency: accept only 'JPY' or 'USD' (label-only, no conversion)
    if (p.currency !== 'JPY' && p.currency !== 'USD') {
        p.currency = HEADLESS_DEFAULTS.currency;
    }

    return p;
}
