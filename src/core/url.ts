// ====================================================================
// src/core/url.ts
// ====================================================================

import { formatPercentileInput } from './format.js';
import { clampExpenseChangeYear, clampRange, safeNumber, DEFAULTS } from './params.js';
import type { SimulationParams } from '../types/params.js';

export interface BuildSimulationUrlOptions {
    autoRun?: boolean;
    fixedSeed?: boolean;
    baseUrl?: string;
    seed?: number;
    percentileRaw?: string;
    lang?: string | null;
}

/**
 * Serializes `SimulationParams` and sharing options into a reproducible simulation URL
 * with language-appropriate monetary query units (`10,000 JPY` for JA, `K USD` for EN).
 */
export function buildSimulationUrl(
    params: SimulationParams,
    options: BuildSimulationUrlOptions = {}
): URL {
    const {
        autoRun = true,
        fixedSeed = true,
        baseUrl,
        seed = params.seedNum,
        percentileRaw = '',
        lang = null
    } = options;
    const fallbackOrigin = typeof location !== 'undefined' ? `${location.origin}${location.pathname}` : 'http://localhost/';
    const url = new URL(baseUrl || fallbackOrigin);
    url.searchParams.set('asset', (params.initialRiskAsset / 100_000_000).toString());
    // Switch the unit of cash, expense, and post-change expense (`expChgVal`) according to the language
    // Japanese mode (lang === 'ja' or lang unspecified): 10,000 yen unit (1 man-yen = 10,000 yen)
    // English mode (lang === 'en'): K USD unit ($1K = 100,000 JPY display convention)
    const isEnglish = lang === 'en';
    let cashParam: string, expenseParam: string;
    if (isEnglish) {
        // K dollars = internal yen / 100,000
        cashParam = (params.initialCashBuffer / 100_000).toString();
        expenseParam = (params.monthlyExpense / 100_000).toString();
    } else {
        // 10,000 yen = internal yen / 10,000
        cashParam = (params.initialCashBuffer / 10_000).toString();
        expenseParam = (params.monthlyExpense / 10_000).toString();
    }
    url.searchParams.set('cash', cashParam);
    url.searchParams.set('expense', expenseParam);
    if (params.expenseChangeToggle === true) {
        const changeYr = clampExpenseChangeYear(params.expenseChangeYear, params.simYears);
        const postExpenseRaw = params.postChangeMonthlyExpense ?? 200_000;
        const postExpenseParam = isEnglish
            ? (postExpenseRaw / 100_000).toString()
            : (postExpenseRaw / 10_000).toString();
        url.searchParams.set('expChg', '1');
        url.searchParams.set('expChgYr', changeYr.toString());
        url.searchParams.set('expChgVal', postExpenseParam);
    }
    url.searchParams.set('ret', params.expectedReturn.toFixed(1));
    url.searchParams.set('vol', params.volatility.toFixed(1));
    url.searchParams.set('inf', params.inflationRate.toFixed(1));
    url.searchParams.set('years', params.simYears.toString());
    url.searchParams.set('paths', params.simPaths.toString());
    url.searchParams.set('pct', formatPercentileInput(percentileRaw).replace(/\s/g, ''));
    url.searchParams.set('cb', params.cashBufferToggle ? '1' : '0');
    url.searchParams.set('gr', params.guardrailToggle ? '1' : '0');
    url.searchParams.set('seed', seed.toString());
    url.searchParams.set('fixSeed', fixedSeed ? '1' : '0');
    url.searchParams.set('auto', autoRun ? '1' : '0');
    url.searchParams.set('model', params.useTDistribution ? 'log-t' : 'log-normal');
    url.searchParams.set('dfAuto', params.simDfManual ? '0' : '1');
    url.searchParams.set('dfNum', params.simDfNum.toFixed(1));
    url.searchParams.set('infModel', params.useArInflation ? '1' : '0');
    url.searchParams.set('infVol', params.infVol.toFixed(1));
    url.searchParams.set('infAr', params.infAr.toFixed(1));
    url.searchParams.set('ddTrig', params.drawdownTrigger.toFixed(1));
    url.searchParams.set('ddRepl', params.drawdownReplenish.toFixed(1));
    url.searchParams.set('replPace', params.replenishPace.toFixed(1));
    url.searchParams.set('grTrig', params.guardrailTrigger.toFixed(1));
    url.searchParams.set('grRel', params.guardrailRelease.toFixed(1));
    url.searchParams.set('grRed', params.guardrailReduction.toFixed(1));
    // targetAssetRatio: parameter name 'tar'
    if (params.targetAssetRatio !== undefined) {
        url.searchParams.set('tar', params.targetAssetRatio.toFixed(1));
    }
    if (lang) {
        url.searchParams.set('lang', lang);
    }
    return url;
}

/**
 * Extracts recognized simulation query parameters (31 whitelisted keys) from a URL search string.
 */
export function parseQueryParams(searchString: string): Record<string, string> {
    const p = new URLSearchParams(searchString);
    const keys = [
        'asset','cash','expense','expChg','expChgYr','expChgVal','ret','vol','inf','years','paths','pct',
        'cb','gr','seed','fixSeed','auto','model','dfAuto','dfNum',
        'infModel','infVol','infAr','ddTrig','ddRepl','replPace','grTrig','grRel','grRed',
        'tar', 'lang'
    ];
    const result: Record<string, string> = {};
    for (const k of keys) {
        const val = p.get(k);
        if (val !== null) result[k] = val;
    }
    return result;
}

/**
 * Applies parsed URL query parameter strings to Simulation tab DOM inputs and dispatches change events.
 */
export function applyParsedParams(parsed: Record<string, string>): void {
    if (typeof document === 'undefined') return;

    const setNum = (id: string, key: string): void => {
        if (parsed[key] === undefined) return;
        const el = document.getElementById(id) as HTMLInputElement | null;
        if (!el) return;
        el.value = parsed[key];
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('blur', { bubbles: true }));
    };
    const setBool = (id: string, key: string, invert?: boolean): void => {
        if (parsed[key] === undefined) return;
        const el = document.getElementById(id) as HTMLInputElement | null;
        if (!el) return;
        el.checked = invert ? (parsed[key] !== '1') : (parsed[key] === '1');
        el.dispatchEvent(new Event('change', { bubbles: true }));
    };

    setNum('initialRiskAssetNum','asset'); setNum('initialCashBufferNum','cash'); setNum('monthlyExpenseNum','expense');
    setNum('expectedReturnNum','ret'); setNum('volatilityNum','vol'); setNum('inflationRateNum','inf');
    setNum('simYearsNum','years'); setNum('simPathsNum','paths'); setNum('seedNum','seed');

    // Sync expenseChangeYearNum.max directly from resolved simYears before applying expChg/expChgYr/expChgVal
    const simYearsEl = document.getElementById('simYearsNum') as HTMLInputElement | null;
    const simYearsMin = simYearsEl ? safeNumber(simYearsEl.getAttribute('min'), 5) : 5;
    const simYearsMax = simYearsEl ? safeNumber(simYearsEl.getAttribute('max'), 60) : 60;
    const resolvedSimYears = Math.round(clampRange(
        safeNumber(simYearsEl?.value, DEFAULTS.simYears),
        simYearsMin,
        simYearsMax
    ));
    const changeYearEl = document.getElementById('expenseChangeYearNum') as HTMLInputElement | null;
    if (changeYearEl) {
        changeYearEl.setAttribute('min', '2');
        changeYearEl.setAttribute('max', String(Math.max(2, resolvedSimYears)));
    }

    setBool('expenseChangeToggle', 'expChg');
    setNum('expenseChangeYearNum', 'expChgYr');
    setNum('postChangeMonthlyExpenseNum', 'expChgVal');

    // Ensure expenseChangeYearNum.value is aligned within [2, simYears] (covers missing expChgYr or out-of-range values)
    if (changeYearEl) {
        const clampedYear = String(clampExpenseChangeYear(changeYearEl.value, resolvedSimYears));
        if (changeYearEl.value !== clampedYear) {
            changeYearEl.value = clampedYear;
            changeYearEl.dispatchEvent(new Event('input', { bubbles: true }));
        }
    }

    if (parsed['pct'] !== undefined) {
        const el = document.getElementById('percentileInput') as HTMLInputElement | null;
        if (el) el.value = parsed['pct'];
    }
    if (parsed['model'] !== undefined) {
        const s = document.getElementById('returnModelSelect') as HTMLSelectElement | null;
        if (s) {
            s.value = parsed['model'];
            s.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }
    if (parsed['dfAuto'] !== undefined) {
        const t = document.getElementById('simDfToggle') as HTMLInputElement | null;
        if (t) {
            t.checked = (parsed['dfAuto'] === '1');
            t.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }
    setNum('simDfNum','dfNum');
    setBool('seedToggle','fixSeed', true);
    setBool('cashBufferToggle','cb');
    setBool('guardrailToggle','gr');

    if (parsed['infModel'] !== undefined) {
        const t = document.getElementById('inflationModelToggle') as HTMLInputElement | null;
        if (t) {
            t.checked = (parsed['infModel'] === '1');
            t.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }
    setNum('infVolNum','infVol'); setNum('infArNum','infAr');
    setNum('drawdownTriggerNum','ddTrig'); setNum('drawdownReplenishNum','ddRepl'); setNum('replenishPaceNum','replPace');
    setNum('guardrailTriggerNum','grTrig'); setNum('guardrailReleaseNum','grRel'); setNum('guardrailReductionNum','grRed');
    // targetAssetRatio: parameter name 'tar'
    if (parsed['tar'] !== undefined) {
        const el = document.getElementById('targetAssetRatioNum') as HTMLInputElement | null;
        if (el) {
            el.value = parsed['tar'];
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('blur', { bubbles: true }));
        }
    }
}

/**
 * Parses `window.location.search`, populates the Simulation tab DOM, and triggers `runMainFn` when `auto=1`.
 */
export function applyQueryParams(runMainFn: () => void): void {
    if (typeof window === 'undefined') return;
    const parsed = parseQueryParams(window.location.search);
    if (Object.keys(parsed).length === 0) return;

    // Initialization order contract:
    // boot script (lang resolved) -> i18n.ts guard passthrough -> step 17 (translate + render)
    // -> step 18 (EN: convertCurrencyInputs HTML defaults) -> step 23 (applyQueryParams URL values)
    // Language is already set at boot; setLanguage must NOT be called here to avoid
    // double-conversion of currency inputs.

    applyParsedParams(parsed);
    if (parsed['auto'] === '1') setTimeout(() => runMainFn(), 150);
}
