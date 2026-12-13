// ====================================================================
// src/app/summary.ts
// Summary card rendering module
// Dependencies: i18n.ts, app/state.ts, app/ui-helpers.ts
// ====================================================================

import { t, formatDate, formatYears, formatNumber, getLanguage } from '../i18n.js';
import { getIsResultDirty } from './state.js';
import { initTooltips } from './ui-helpers.js';
import type { SimulationParams } from '../types/params.js';
import type { AggregatedMetrics } from '../types/simulation.js';

export type PsychMetricKind = 'maxDd' | 'medianUw' | 'lossSell';

export interface SummaryResultInput {
    successRate: number;
    finalMedian: number;
    targetAssetMaintainRate: number;
    worst10MaxDd?: number;
    medianMaxUw?: number;
    worst10ConsecutiveSell?: number;
    modelType?: string;
    usedDf?: number;
    usedSeed: number | string;
    [key: string]: unknown;
}

export type SummaryParamsInput = SimulationParams | (Record<string, unknown> & {
    initialRiskAsset: number;
    initialCashBuffer: number;
    monthlyExpense: number;
    expenseChangeToggle?: boolean;
    expenseChangeYear?: number;
    postChangeMonthlyExpense?: number;
    expectedReturn: number;
    volatility: number;
    inflationRate: number;
    infVol: number;
    simYears: number;
    simPaths: number;
    cashBufferToggle: boolean;
    guardrailToggle: boolean;
    useArInflation: boolean;
    targetAssetRatio: number;
    drawdownTrigger: number;
    drawdownReplenish: number;
    replenishPace: number;
    guardrailTrigger: number;
    guardrailRelease: number;
    guardrailReduction: number;
});

/**
 * Returns the WCAG AA-compliant dark-theme Tailwind text color class
 * for a psychological load KPI based on its threshold rules.
 */
export function getPsychMetricColorClass(kind: PsychMetricKind, value: number): string {
    if (kind === 'maxDd') {
        if (value > -0.30) return 'text-emerald-400';
        if (value > -0.50) return 'text-amber-400';
        return 'text-rose-400';
    }
    if (kind === 'medianUw') {
        if (value < 36) return 'text-emerald-400';
        if (value < 72) return 'text-amber-400';
        return 'text-rose-400';
    }
    // lossSell (months)
    if (value < 12) return 'text-emerald-400';
    if (value < 36) return 'text-amber-400';
    return 'text-rose-400';
}

/**
 * Formats a duration in months as years with 1 decimal place
 * according to the current UI language (e.g., "4.2 years" in EN).
 */
export function formatMonthsAsYears(months: number): string {
    const lang = getLanguage() || '';
    const yrs = (months / 12).toFixed(1);
    return lang.startsWith('ja') ? `${yrs}\u5e74` : `${yrs} years`;
}

function bindPsychKpiInteractions(container: HTMLElement): void {
    container.querySelectorAll<HTMLElement>('[data-tooltip-stop="true"]').forEach(el => {
        el.addEventListener('click', (e: MouseEvent) => {
            e.stopPropagation();
        });
        el.addEventListener('keydown', (e: KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.stopPropagation();
            }
        });
    });

    const scrollToTargetChart = (targetId: string): void => {
        const canvas = document.getElementById(targetId);
        if (!canvas) return;
        const target = canvas.closest('.glass-card') ?? canvas;
        if (typeof target.scrollIntoView === 'function') {
            target.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    container.querySelectorAll<HTMLElement>('[data-scroll-target]').forEach(btn => {
        const targetId = btn.getAttribute('data-scroll-target');
        if (!targetId) return;

        btn.addEventListener('click', () => {
            scrollToTargetChart(targetId);
        });
    });
}

function renderPsychKpiCard(opts: {
    kind: PsychMetricKind;
    scrollTarget: string;
    labelKey: string;
    tooltipKey: string;
    valueText: string;
    colorClass: string;
    interactive: boolean;
}): string {
    const labelText = t(opts.labelKey);
    const tooltipAria = t('summary.psych.tooltipAria', [labelText]);
    const jumpAria = t('summary.psych.jumpAria', [labelText]);
    const interactiveContainerClasses = opts.interactive
        ? 'hover:border-indigo-400/50 hover:bg-slate-900/80'
        : '';

    return `
        <div data-psych-kpi="${opts.kind}"
            class="relative flex flex-col justify-between gap-1.5 sm:gap-2 p-3 rounded-lg bg-slate-900/60 border border-slate-700/50 transition-colors ${interactiveContainerClasses}">
            <div class="flex items-center justify-between gap-2 min-w-0">
                <span class="text-xs text-slate-200 font-semibold leading-snug" data-i18n="${opts.labelKey}">${labelText}</span>
                <div class="tooltip-container tooltip-center-align shrink-0" data-tooltip-stop="true" tabindex="0" aria-label="${tooltipAria}">
                    <span class="inline-flex items-center justify-center min-w-[32px] min-h-[32px] -my-1.5 -mr-1.5 rounded-full text-xs cursor-pointer text-indigo-400 hover:text-indigo-300 hover:bg-slate-800/70">ℹ️</span>
                    <div class="tooltip-text">
                        ${t(opts.tooltipKey)}
                    </div>
                </div>
            </div>
            <div class="flex items-center">
                <p class="text-xl sm:text-2xl font-bold tabular-nums whitespace-nowrap ${opts.colorClass} drop-shadow-sm">
                    ${opts.valueText}
                </p>
            </div>
            ${opts.interactive ? `<button type="button" data-scroll-target="${opts.scrollTarget}" aria-label="${jumpAria}" class="absolute inset-0 z-10 rounded-lg cursor-pointer bg-transparent focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60"></button>` : ''}
        </div>
    `;
}

/**
 * Updates the content of the summary card
 */
export function updateSummaryCard(
    result: AggregatedMetrics | SummaryResultInput,
    params: SummaryParamsInput
): void {
    const container = document.getElementById('summaryCardContainer');
    if (!container) return;

    const isDirty = getIsResultDirty();
    const successRate = result.successRate.toFixed(1);

    // Status color according to success rate
    let statusGrad = 'from-emerald-500/20 to-teal-500/5';
    let statusText = 'text-emerald-400';
    if (result.successRate < 80) {
        statusGrad = 'from-rose-500/20 to-red-500/5';
        statusText = 'text-rose-400';
    } else if (result.successRate < 90) {
        statusGrad = 'from-amber-500/20 to-orange-500/5';
        statusText = 'text-amber-400';
    }

    const hasMaxDd = typeof result.worst10MaxDd === 'number';
    const hasMedianUw = typeof result.medianMaxUw === 'number';
    const hasLossSell = typeof result.worst10ConsecutiveSell === 'number';

    const maxDdText = hasMaxDd ? `${((result.worst10MaxDd as number) * 100).toFixed(1)}%` : '-';
    const maxDdColor = hasMaxDd ? getPsychMetricColorClass('maxDd', result.worst10MaxDd as number) : 'text-slate-500';

    const medianUwText = hasMedianUw ? formatMonthsAsYears(result.medianMaxUw as number) : '-';
    const medianUwColor = hasMedianUw ? getPsychMetricColorClass('medianUw', result.medianMaxUw as number) : 'text-slate-500';

    const lossSellText = hasLossSell ? formatMonthsAsYears(result.worst10ConsecutiveSell as number) : '-';
    const lossSellColor = hasLossSell ? getPsychMetricColorClass('lossSell', result.worst10ConsecutiveSell as number) : 'text-slate-500';

    const kpiDimClass = isDirty ? 'opacity-60 transition-opacity duration-200' : 'transition-opacity duration-200';

    container.innerHTML = `
        <div class="glass-card rounded-2xl p-5 sm:p-6 relative overflow-hidden group">
            <div class="absolute inset-0 bg-gradient-to-br ${statusGrad} opacity-30"></div>
            <div class="relative z-10">
                <div class="flex items-center justify-between gap-4 mb-5 border-b border-white/10 pb-3">
                    <div class="flex items-center space-x-2">
                        <h3 class="text-sm font-bold tracking-widest text-slate-100 drop-shadow-sm" data-i18n="summary.title">${t('summary.title')}</h3>
                        ${isDirty ? `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30" data-i18n="summary.dirtyWarning">${t('summary.dirtyWarning')}</span>` : ''}
                    </div>
                    <span id="uiExecTime" class="text-xs text-slate-300 font-medium">${formatDate(new Date())}</span>
                </div>

                <!-- Results KPIs (1: Basic KPIs -> 2: Psychological Load KPIs) -->
                <div data-summary-section="results" class="${kpiDimClass}">
                    <div data-summary-section="basic-kpis" class="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                        <div class="w-full bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                            <div class="flex justify-between items-center mb-1">
                                <p class="text-xs text-slate-200 font-semibold uppercase tracking-widest" data-i18n="summary.successRate">${t('summary.successRate')}</p>
                                <div class="tooltip-container tooltip-center-align" tabindex="0" aria-label="${t('summary.psych.tooltipAria', [t('summary.successRate')])}">
                                    <span class="text-xs cursor-pointer text-indigo-400 hover:text-indigo-300">ℹ️</span>
                                    <div class="tooltip-text">
                                        ${t('summary.successRate.tooltip')}
                                    </div>
                                </div>
                            </div>
                            <p class="text-3xl sm:text-4xl font-extrabold tabular-nums whitespace-nowrap ${statusText} drop-shadow-md">
                                ${successRate}<span class="text-xl ml-1">%</span>
                            </p>
                        </div>
                        <div class="w-full bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                            <p class="text-xs text-slate-200 font-semibold uppercase tracking-widest mb-1" data-i18n="summary.finalMedian">${t('summary.finalMedian')}</p>
                            <p class="text-2xl sm:text-3xl font-bold tabular-nums whitespace-nowrap text-blue-300 drop-shadow-md">
                                ${(() => {
        const lang = getLanguage() || '';
        const isJa = lang.startsWith('ja');
        if (isJa) return (result.finalMedian / 100000000).toLocaleString('ja-JP', { maximumFractionDigits: 1 }) + '\u5104\u5186';
        const usd = result.finalMedian / 100;
        const m = usd / 1000000;
        return '$' + m.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' M';
    })()}
                            </p>
                        </div>
                        <div class="w-full bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                            <div class="flex justify-between items-center mb-1">
                                <p class="text-xs text-slate-200 font-semibold uppercase tracking-widest" data-i18n="summary.targetMaintainRate">${t('summary.targetMaintainRate')}</p>
                                <div class="tooltip-container tooltip-left-align" tabindex="0" aria-label="${t('summary.psych.tooltipAria', [t('summary.targetMaintainRate')])}">
                                    <span class="text-xs cursor-pointer text-indigo-400 hover:text-indigo-300">ℹ️</span>
                                    <div class="tooltip-text">
                                        ${t('summary.targetMaintainRate.tooltip')}
                                    </div>
                                </div>
                            </div>
                            <p class="text-2xl sm:text-3xl font-bold tabular-nums whitespace-nowrap ${result.targetAssetMaintainRate >= 80 ? 'text-emerald-400' : (result.targetAssetMaintainRate >= 50 ? 'text-amber-400' : 'text-rose-400')} drop-shadow-md">
                                ${result.targetAssetMaintainRate.toFixed(1)}<span class="text-xl ml-1">%</span>
                            </p>
                            <p class="text-xs text-slate-400 mt-1 tabular-nums">${t('capture.targetLabel', [params.targetAssetRatio])}</p>
                        </div>
                    </div>

                    <!-- Psychological Load KPIs -->
                    <div data-summary-section="psych-kpis" class="mt-4 rounded-xl bg-slate-900/40 border border-slate-700/40 border-l-2 border-l-indigo-400/70 p-3 sm:p-4">
                        <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2 mb-2.5">
                            <p class="text-xs font-semibold tracking-wider text-indigo-300 uppercase" data-i18n="summary.psych.heading">${t('summary.psych.heading')}</p>
                            <span class="text-[11px] text-slate-400" data-i18n="summary.psych.jumpHint">${t('summary.psych.jumpHint')}</span>
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                            ${renderPsychKpiCard({
        kind: 'maxDd',
        scrollTarget: 'ddHistCanvas',
        labelKey: 'summary.psych.maxDd',
        tooltipKey: 'summary.psych.maxDd.tooltip',
        valueText: maxDdText,
        colorClass: maxDdColor,
        interactive: true,
    })}
                            ${renderPsychKpiCard({
        kind: 'medianUw',
        scrollTarget: 'uwHistCanvas',
        labelKey: 'summary.psych.medianUw',
        tooltipKey: 'summary.psych.medianUw.tooltip',
        valueText: medianUwText,
        colorClass: medianUwColor,
        interactive: true,
    })}
                            ${renderPsychKpiCard({
        kind: 'lossSell',
        scrollTarget: 'sellChartCanvas',
        labelKey: 'summary.psych.lossSell',
        tooltipKey: 'summary.psych.lossSell.tooltip',
        valueText: lossSellText,
        colorClass: lossSellColor,
        interactive: true,
    })}
                        </div>
                    </div>
                </div>

                <!-- 3: Parameters -->
                <div data-summary-section="params" class="mt-5 pt-5 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-4 text-sm content-center">
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.riskAsset">${t('summary.riskAsset')}</p>
                        <p class="font-bold text-white text-base">${(function () {
        const lang = getLanguage() || '';
        const isJa = lang.startsWith('ja');
        return isJa
            ? (params.initialRiskAsset / 100000000).toLocaleString('ja-JP', { maximumFractionDigits: 1 }) + '\u5104\u5186'
            : '$' + (params.initialRiskAsset / 100000000).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' M';
    })()}</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.cashBuffer">${t('summary.cashBuffer')}</p>
                        <p class="font-bold text-white text-base">${params.cashBufferToggle ? (() => {
        const lang = getLanguage() || '';
        const isJa = lang.startsWith('ja');
        if (isJa) return (params.initialCashBuffer / 10000).toLocaleString('ja-JP', { maximumFractionDigits: 0 }) + '\u4e07\u5186';
        // 10,000 JPY -> JPY -> USD (/100) -> K USD (/1000)
        const usd = params.initialCashBuffer / 100;
        const k = usd / 1000;
        return '$' + k.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' K';
    })() : '<span class="text-slate-500">0</span>'}</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="${params.expenseChangeToggle ? 'summary.expenseScheduled' : 'summary.expense'}">${params.expenseChangeToggle ? t('summary.expenseScheduled') : t('summary.expense')}</p>
                        ${(() => {
        const lang = getLanguage() || '';
        const isJa = lang.startsWith('ja');
        const fmtMonthly = (amount: number): string => {
            if (isJa) return (amount / 10000).toLocaleString('ja-JP', { maximumFractionDigits: 1 }) + '\u4e07\u5186';
            const k = amount / 100000;
            return '$' + k.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' K';
        };
        if (params.expenseChangeToggle) {
            const postVal = typeof params.postChangeMonthlyExpense === 'number' ? params.postChangeMonthlyExpense : 200000;
            const changeYr = typeof params.expenseChangeYear === 'number' ? params.expenseChangeYear : 16;
            return `<p class="font-bold text-white text-base">${fmtMonthly(params.monthlyExpense)} \u2192 ${fmtMonthly(postVal)}</p><p class="text-xs text-indigo-300/90 mt-0.5">${t('summary.expenseScheduled.sub', [changeYr])}</p>`;
        }
        return `<p class="font-bold text-white text-base">${fmtMonthly(params.monthlyExpense)}</p>`;
    })()}
                    </div>

                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.returnVol">${t('summary.returnVol')}</p>
                        <p class="font-bold text-white text-base">${params.expectedReturn.toFixed(1)}% / ${params.volatility.toFixed(1)}%</p>
                    </div>
                    <div class="space-y-1 shrink-0">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.inflation">${t('summary.inflation')}</p>
                        <p class="font-bold text-white text-base">${params.useArInflation ? t('summary.inflation.ar1', [params.inflationRate.toFixed(1), params.infVol.toFixed(1)]) : t('summary.inflation.fixed', [params.inflationRate.toFixed(1)])}</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.simSettings">${t('summary.simSettings')}</p>
                        <p class="font-bold text-white text-base">${formatYears(params.simYears)} / ${formatNumber(params.simPaths, 'unit.paths')}</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.model.label">${t('summary.model.label')}</p>
                        <p class="font-bold text-white text-base">
                            ${result.modelType === 'log-t' ? `${t('summary.model.logt')} <span class="text-xs ml-1">${t('summary.usedDf', [result.usedDf ? result.usedDf.toFixed(1) : ''])}</span>` : t('summary.model.lognormal')}
                        </p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.seed">${t('summary.seed')}</p>
                        <p class="font-bold text-white text-base">${result.usedSeed !== undefined && result.usedSeed !== null ? result.usedSeed.toString() : ''}</p>
                    </div>

                    <div class="space-y-1 col-span-2 sm:col-span-3 lg:col-span-2 pt-2 border-t border-slate-700/50">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.cbSettings">${t('summary.cbSettings')}</p>
                        <div class="font-bold text-slate-100 text-xs sm:text-sm space-y-0.5">
                            ${params.cashBufferToggle ? `
                             <p><span class="text-slate-400">${t('summary.cb.triggerLabel')}:</span> <span class="font-bold text-white">${t('summary.cb.triggerValue', [params.drawdownTrigger])}</span></p>
                             <p><span class="text-slate-400">${t('summary.cb.replenishStart')}:</span> <span class="font-bold text-white">${t('summary.cb.replenishStartValue')}</span></p>
                             <p><span class="text-slate-400">${t('summary.cb.replenishEnd')}:</span> <span class="font-bold text-white">${t('summary.cb.replenishEndValue', [params.drawdownReplenish])}</span></p>
                             <p><span class="text-slate-400">${t('summary.cb.replenishPace')}:</span> <span class="font-bold text-white">${t('summary.cb.replenishPaceValue', [params.replenishPace])}</span></p>
                            ` : `<p class="text-slate-500" data-i18n="summary.off">OFF</p>`}
                        </div>
                    </div>

                    <div class="space-y-1 col-span-2 sm:col-span-3 lg:col-span-2 pt-2 border-t border-slate-700/50">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.grSettings">${t('summary.grSettings')}</p>
                        <div class="font-bold text-slate-100 text-xs sm:text-sm">
                            ${params.guardrailToggle ? `
                             <p><span class="text-slate-400">${t('summary.gr.triggerLabel')}:</span> <span class="font-bold text-white">${t('summary.gr.triggerValue', [params.guardrailTrigger])}</span></p>
                             <p><span class="text-slate-400">${t('summary.gr.releaseLabel')}:</span> <span class="font-bold text-white">${t('summary.gr.releaseValue', [params.guardrailRelease])}</span></p>
                             <p><span class="text-slate-400">${t('summary.gr.reductionLabel')}:</span> <span class="font-bold text-white">${t('summary.gr.reductionValue', [params.guardrailReduction])}</span></p>
                            ` : `<p class="text-slate-500" data-i18n="summary.off">OFF</p>`}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    // Fade-in display
    container.classList.remove('hidden');
    // reflow
    void container.offsetWidth;
    container.classList.add('opacity-100');

    // Apply dynamic translations within summary container
    container.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key) el.textContent = t(key);
    });
    initTooltips();
    bindPsychKpiInteractions(container);
}

// ====================================================================
// Summary card rendering for the un-executed state
// ====================================================================
export function renderEmptySummaryCard(_cbChecked: boolean = false): void {
    const container = document.getElementById('summaryCardContainer');
    if (!container) return;

    container.innerHTML = `
        <div class="glass-card rounded-2xl p-5 sm:p-6 relative overflow-hidden group">
            <div class="absolute inset-0 bg-slate-800/20 opacity-30"></div>
            <div class="relative z-10">
                <div class="flex items-center justify-between mb-5 border-b border-white/10 pb-3">
                    <h3 class="text-sm font-bold tracking-widest text-slate-100 drop-shadow-sm" data-i18n="summary.title">${t('summary.title')}</h3>
                    <span class="text-xs text-slate-400 font-medium whitespace-nowrap overflow-hidden text-ellipsis" data-i18n="summary.notExecuted">${t('summary.notExecuted')}</span>
                </div>

                <!-- Results KPIs (Empty State) -->
                <div data-summary-section="results">
                    <div data-summary-section="basic-kpis" class="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                        <div class="w-full bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                            <div class="flex justify-between items-center mb-1">
                                <p class="text-xs text-slate-200 font-semibold uppercase tracking-widest" data-i18n="summary.successRate">${t('summary.successRate')}</p>
                                <div class="tooltip-container tooltip-center-align" tabindex="0" aria-label="${t('summary.psych.tooltipAria', [t('summary.successRate')])}">
                                    <span class="text-xs cursor-pointer text-indigo-400 hover:text-indigo-300">ℹ️</span>
                                    <div class="tooltip-text">
                                        ${t('summary.successRate.tooltip')}
                                    </div>
                                </div>
                            </div>
                            <p class="text-3xl sm:text-4xl font-extrabold text-slate-500 drop-shadow-md">
                                -
                            </p>
                        </div>
                        <div class="w-full bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                            <p class="text-xs text-slate-200 font-semibold uppercase tracking-widest mb-1" data-i18n="summary.finalMedian">${t('summary.finalMedian')}</p>
                            <p class="text-2xl sm:text-3xl font-bold text-slate-500 drop-shadow-md">
                                -
                            </p>
                        </div>
                        <div class="w-full bg-slate-900/50 p-4 rounded-xl border border-slate-700/50">
                            <div class="flex justify-between items-center mb-1">
                                <p class="text-xs text-slate-200 font-semibold uppercase tracking-widest" data-i18n="summary.targetMaintainRate">${t('summary.targetMaintainRate')}</p>
                                <div class="tooltip-container tooltip-left-align" tabindex="0" aria-label="${t('summary.psych.tooltipAria', [t('summary.targetMaintainRate')])}">
                                    <span class="text-xs cursor-pointer text-indigo-400 hover:text-indigo-300">ℹ️</span>
                                    <div class="tooltip-text">
                                        ${t('summary.targetMaintainRate.tooltip')}
                                    </div>
                                </div>
                            </div>
                            <p class="text-2xl sm:text-3xl font-bold text-slate-500 drop-shadow-md">
                                -
                            </p>
                            <p class="text-xs text-slate-500 mt-1">-</p>
                        </div>
                    </div>

                    <!-- Psychological Load KPIs (Empty State) -->
                    <div data-summary-section="psych-kpis" class="mt-4 rounded-xl bg-slate-900/40 border border-slate-700/40 border-l-2 border-l-indigo-400/40 p-3 sm:p-4">
                        <div class="flex items-center justify-between gap-2 mb-2.5">
                            <p class="text-xs font-semibold tracking-wider text-indigo-300/80 uppercase" data-i18n="summary.psych.heading">${t('summary.psych.heading')}</p>
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
                            ${renderPsychKpiCard({
        kind: 'maxDd',
        scrollTarget: 'ddHistCanvas',
        labelKey: 'summary.psych.maxDd',
        tooltipKey: 'summary.psych.maxDd.tooltip',
        valueText: '-',
        colorClass: 'text-slate-500',
        interactive: false,
    })}
                            ${renderPsychKpiCard({
        kind: 'medianUw',
        scrollTarget: 'uwHistCanvas',
        labelKey: 'summary.psych.medianUw',
        tooltipKey: 'summary.psych.medianUw.tooltip',
        valueText: '-',
        colorClass: 'text-slate-500',
        interactive: false,
    })}
                            ${renderPsychKpiCard({
        kind: 'lossSell',
        scrollTarget: 'sellChartCanvas',
        labelKey: 'summary.psych.lossSell',
        tooltipKey: 'summary.psych.lossSell.tooltip',
        valueText: '-',
        colorClass: 'text-slate-500',
        interactive: false,
    })}
                        </div>
                    </div>
                </div>

                <!-- Parameters (Empty State) -->
                <div data-summary-section="params" class="mt-5 pt-5 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-4 text-sm content-center opacity-70">
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.riskAsset">${t('summary.riskAsset')}</p>
                        <p class="font-bold text-slate-500 text-base">-</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.cashBuffer">${t('summary.cashBuffer')}</p>
                        <p class="font-bold text-slate-500 text-base">-</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.expense">${t('summary.expense')}</p>
                        <p class="font-bold text-slate-500 text-base">-</p>
                    </div>

                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.returnVol">${t('summary.returnVol')}</p>
                        <p class="font-bold text-slate-500 text-base">-</p>
                    </div>
                    <div class="space-y-1 shrink-0">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.inflation">${t('summary.inflation')}</p>
                        <p class="font-bold text-slate-500 text-base">-</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.simSettings">${t('summary.simSettings')}</p>
                        <p class="font-bold text-slate-500 text-base">-</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.model.label">${t('summary.model.label')}</p>
                        <p class="font-bold text-slate-500 text-base">-</p>
                    </div>
                    <div class="space-y-1">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.seed">${t('summary.seed')}</p>
                        <p class="font-bold text-slate-500 text-base">-</p>
                    </div>

                    <div class="space-y-1 col-span-2 sm:col-span-3 lg:col-span-2 pt-2 border-t border-slate-700/50">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.cbSettings">${t('summary.cbSettings')}</p>
                        <div class="font-bold text-slate-500 text-xs sm:text-sm">
                            <p>-</p>
                        </div>
                    </div>

                    <div class="space-y-1 col-span-2 sm:col-span-3 lg:col-span-2 pt-2 border-t border-slate-700/50">
                        <p class="text-xs text-slate-300 font-medium tracking-wide" data-i18n="summary.grSettings">${t('summary.grSettings')}</p>
                        <div class="font-bold text-slate-500 text-xs sm:text-sm">
                            <p>-</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;

    container.classList.remove('hidden');
    void container.offsetWidth;
    container.classList.add('opacity-100');

    // Apply dynamic translations within summary container
    container.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (key) el.textContent = t(key);
    });
    initTooltips();
}
