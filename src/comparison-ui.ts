// src/comparison-ui.ts
// Comparison tab UI control

import * as CS from './comparison-state.js';
import type { ComparisonScenarioInputs } from './comparison-state.js';
import type { AggregatedMetrics } from './types/simulation.js';
import type { SortableInstance } from './types/global.js';
import { runAllScenarios } from './comparison-runner.js';
import { initTooltips } from './app/ui-helpers.js';
import { calcAutoDf } from './core/params.js';
import { getCurrentSimParams } from './params-accessor.js';
import { t, getLanguage, formatCurrency } from './i18n.js';

let runningState: { current: number; total: number } | null = null;
export interface ParamRowDef {
    key: string;
    labelKey: string;
    inputType: 'number' | 'select' | 'checkbox';
    options?: string[];
    unitKey?: string;
    tooltipKey: string;
    field: string;
    step?: number;
    min?: number;
    max?: number;
    scale?: number;
    displayCondition: ((inputs: ComparisonScenarioInputs) => boolean) | null;
}

interface OutputRowDef {
    key: string;
    labelKey: string;
    tooltipKey: string;
    getValue: (r: AggregatedMetrics | null | undefined) => number | undefined;
    format: (v: number | undefined) => string | null;
}


// Utility function to temporarily display a toast message
function showToast(message: string, duration = 2000): void {
    const toast = document.createElement('div');
    toast.textContent = message;
    toast.className = 'fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-slate-800 text-white px-4 py-2 rounded-lg shadow-lg z-50 text-sm';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), duration);
}

// ----- Constant definitions (PARAM_ROWS) -----
const PARAM_ROWS: ParamRowDef[] = [
    { key: 'initial_risk_asset', labelKey: 'summary.riskAsset', inputType: 'number', unitKey: 'unit.oku', tooltipKey: 'asset.riskAsset.tooltip', field: 'initialRiskAsset', step: 0.1, min: 0, max: 10, scale: 1e8, displayCondition: null },
    { key: 'initial_cash_buffer', labelKey: 'summary.cashBuffer', inputType: 'number', unitKey: 'unit.man', tooltipKey: 'asset.cashBuffer.tooltip', field: 'initialCashBuffer', step: 500, min: 0, max: 10000, scale: 1e4, displayCondition: (inputs) => inputs.cashBufferEnabled },
    { key: 'monthly_expense', labelKey: 'summary.expense', inputType: 'number', unitKey: 'unit.man', tooltipKey: 'asset.expense.tooltip', field: 'monthlyExpense', step: 5, min: 0, max: 500, scale: 1e4, displayCondition: null },
    { key: 'expense_change_enabled', labelKey: 'asset.expenseChange.toggle', inputType: 'checkbox', tooltipKey: 'asset.expenseChange.tooltip', field: 'expenseChangeEnabled', displayCondition: null },
    { key: 'expense_change_year', labelKey: 'comparison.expenseChangeYear', inputType: 'number', unitKey: 'unit.yearFrom', tooltipKey: 'asset.expenseChange.year.tooltip', field: 'expenseChangeYear', step: 1, min: 2, max: 30, scale: 1, displayCondition: (inputs) => inputs.expenseChangeEnabled },
    { key: 'post_change_monthly_expense', labelKey: 'asset.expenseChange.postExpense', inputType: 'number', unitKey: 'unit.man', tooltipKey: 'asset.expenseChange.postExpense.tooltip', field: 'postChangeMonthlyExpense', step: 5, min: 0, max: 500, scale: 1e4, displayCondition: (inputs) => inputs.expenseChangeEnabled },
    { key: 'target_asset_ratio', labelKey: 'asset.targetAsset', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'asset.targetAsset.tooltip', field: 'targetAssetRatio', step: 1, min: 0, max: 500, scale: 1, displayCondition: null },
    { key: 'expected_return', labelKey: 'market.expectedReturn', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'market.expectedReturn.tooltip', field: 'expectedReturn', step: 1.0, min: 0, max: 50, scale: 1, displayCondition: null },
    { key: 'volatility', labelKey: 'market.volatility', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'market.volatility.tooltip', field: 'volatility', step: 1.0, min: 0, max: 80, scale: 1, displayCondition: null },
    { key: 'inflation_rate', labelKey: 'market.inflation', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'market.inflation.tooltip', field: 'inflationRate', step: 0.5, min: 0, max: 15, scale: 1, displayCondition: null },
    { key: 'return_model', labelKey: 'market.modelLabel', inputType: 'select', options: ['log-normal', 'log-t'], tooltipKey: 'market.modelTooltip', field: 'returnModel', displayCondition: null },
    { key: 't_df', labelKey: 'comparison.dfLabel', inputType: 'select', options: ['auto', 'manual'], tooltipKey: 'market.dfTooltip', field: 'tDfMode', displayCondition: null },
    { key: 't_df_manual', labelKey: 'comparison.dfValue', inputType: 'number', unitKey: '', tooltipKey: 'market.dfTooltip', field: 'tDfManual', step: 0.1, min: 2.5, max: 30, scale: 1, displayCondition: (inputs) => inputs.tDfMode === 'manual' },
    { key: 'inflation_model', labelKey: 'market.inflationModelLabel', inputType: 'select', options: ['fixed', 'ar1'], tooltipKey: 'market.inflationModelTooltip', field: 'inflationModel', displayCondition: null },
    { key: 'inf_vol', labelKey: 'market.inflationVol', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'market.inflationVol.tooltip', field: 'infVol', step: 0.5, min: 0, max: 10, scale: 1, displayCondition: (inputs) => inputs.inflationModel === 'ar1' },
    { key: 'inf_ar', labelKey: 'market.inflationAr', inputType: 'number', unitKey: '', tooltipKey: 'market.inflationAr.tooltip', field: 'infAr', step: 0.1, min: 0, max: 1.0, scale: 1, displayCondition: (inputs) => inputs.inflationModel === 'ar1' },
    { key: 'sim_years', labelKey: 'sim.years', inputType: 'number', unitKey: 'unit.years', tooltipKey: 'sim.years.tooltip', field: 'simYears', step: 5, min: 5, max: 60, scale: 1, displayCondition: null },
    { key: 'cash_buffer_enabled', labelKey: 'cb.title', inputType: 'checkbox', tooltipKey: 'cb.ddTrigger.tooltip', field: 'cashBufferEnabled', displayCondition: null },
    { key: 'drawdown_trigger', labelKey: 'cb.ddTrigger', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'cb.ddTrigger.tooltip', field: 'drawdownTrigger', step: 5.0, min: -100, max: 0, scale: 1, displayCondition: (inputs) => inputs.cashBufferEnabled },
    { key: 'drawdown_replenish', labelKey: 'cb.ddReplenish', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'cb.ddReplenish.tooltip', field: 'drawdownReplenish', step: 1.0, min: -100, max: 0, scale: 1, displayCondition: (inputs) => inputs.cashBufferEnabled },
    { key: 'replenish_pace', labelKey: 'cb.replenishPace', inputType: 'number', unitKey: 'unit.multiplier', tooltipKey: 'cb.replenishPace.tooltip', field: 'replenishPace', step: 0.5, min: 0, max: 10, scale: 1, displayCondition: (inputs) => inputs.cashBufferEnabled },
    { key: 'guardrail_enabled', labelKey: 'gr.title', inputType: 'checkbox', tooltipKey: 'gr.trigger.tooltip', field: 'guardrailEnabled', displayCondition: null },
    { key: 'guardrail_trigger', labelKey: 'gr.trigger', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'gr.trigger.tooltip', field: 'guardrailTrigger', step: 5.0, min: -100, max: 0, scale: 1, displayCondition: (inputs) => inputs.guardrailEnabled },
    { key: 'guardrail_release', labelKey: 'gr.release', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'gr.release.tooltip', field: 'guardrailRelease', step: 5.0, min: -100, max: 0, scale: 1, displayCondition: (inputs) => inputs.guardrailEnabled },
    { key: 'guardrail_reduction', labelKey: 'gr.reduction', inputType: 'number', unitKey: 'unit.percent', tooltipKey: 'gr.reduction.tooltip', field: 'guardrailReduction', step: 5.0, min: -100, max: 0, scale: 1, displayCondition: (inputs) => inputs.guardrailEnabled },
];

// ----- Output row definitions -----
const OUTPUT_ROWS: OutputRowDef[] = [
    { key: 'success_rate', labelKey: 'summary.successRate', tooltipKey: 'summary.successRate.tooltip', getValue: (r) => r?.successRate, format: (v) => v !== undefined ? v.toFixed(1) + '%' : null },
    { key: 'final_median', labelKey: 'summary.finalMedian', tooltipKey: 'comparison.finalMedian.tooltip', getValue: (r) => r?.finalMedian, format: (v) => v !== undefined ? formatCurrency(v, '\u5104\u5186') : null },
    { key: 'target_maintain_rate', labelKey: 'summary.targetMaintainRate', tooltipKey: 'summary.targetMaintainRate.tooltip', getValue: (r) => r?.targetAssetMaintainRate, format: (v) => v !== undefined ? v.toFixed(1) + '%' : null },
    { key: 'worst10_max_dd', labelKey: 'analysis.compare.headers.worst10MaxDd', tooltipKey: 'analysis.compare.headers.worst10MaxDd.tooltip', getValue: (r) => r?.worst10MaxDd, format: (v) => v !== undefined ? (v * 100).toFixed(1) + '%' : null },
    { key: 'median_max_uw', labelKey: 'comparison.medianMaxUw', tooltipKey: 'comparison.medianMaxUw.tooltip', getValue: (r) => r?.medianMaxUw, format: (v) => v !== undefined ? (v / 12).toFixed(1) + ' ' + t('unit.years') : null },
];

// ----- Helper functions (English-mode USD <-> JPY currency conversion and boundary conversion) -----
/**
 * Converts an English-mode USD UI input value to internal JPY base units using the fixed `$1 = 100 JPY` convention
 * (`unit.oku` = M USD -> `100,000,000 JPY`; `unit.man` = K USD -> `100,000 JPY`).
 * English-mode only: do NOT call in Japanese mode (where `1 man-yen = 10,000 JPY`, 10x smaller than `$1K`).
 */
export function convertDisplayValueToJPY(displayValue: string | number, unitKey?: string): number {
    const numericValue = typeof displayValue === 'string' ? parseFloat(displayValue) : displayValue;
    if (isNaN(numericValue)) return 0;
    if (unitKey !== 'unit.oku' && unitKey !== 'unit.man') return numericValue;
    if (unitKey === 'unit.oku') return numericValue * 100_000_000;
    if (unitKey === 'unit.man') return numericValue * 100_000;
    return numericValue;
}

/**
 * Converts an internal JPY base amount to an English-mode USD UI value using the fixed `$1 = 100 JPY` convention
 * (`unit.oku` -> M USD; `unit.man` -> K USD).
 * English-mode only: do NOT call in Japanese mode.
 */
export function convertJPYToDisplayValue(valueInJPY: string | number | null | undefined, unitKey?: string): number {
    if (valueInJPY === undefined || valueInJPY === null) return 0;
    const numericValue = typeof valueInJPY === 'string' ? parseFloat(valueInJPY) : valueInJPY;
    if (isNaN(numericValue)) return 0;
    if (unitKey !== 'unit.oku' && unitKey !== 'unit.man') return numericValue;
    const usd = numericValue / 100;
    if (unitKey === 'unit.oku') return usd / 1_000_000;
    if (unitKey === 'unit.man') return usd / 1_000;
    return numericValue;
}

export function getLocalizedInputBounds(rowDef: { key: string; step?: number; min?: number; max?: number }, isEnglish: boolean): { step?: number; min?: number; max?: number } {
    if (!isEnglish) return { step: rowDef.step, min: rowDef.min, max: rowDef.max };
    if (rowDef.key === 'initial_risk_asset') return { step: 0.1, min: 0, max: 10 };
    if (rowDef.key === 'initial_cash_buffer') return { step: 50, min: 0, max: 1000 };
    if (rowDef.key === 'monthly_expense') return { step: 0.5, min: 0, max: 50 };
    if (rowDef.key === 'post_change_monthly_expense') return { step: 0.5, min: 0, max: 50 };
    return { step: rowDef.step, min: rowDef.min, max: rowDef.max };
}

function escapeHtml(text: string | null | undefined): string {
    if (!text) return '';
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

function processInputValue(input: HTMLInputElement, scenarioId: string, field: string, scale: number, unitKey: string, isEnglish: boolean): void {
    if (input.disabled) return;
    let rawValue = parseFloat(input.value);
    if (isNaN(rawValue)) rawValue = parseFloat(input.min) || 0;
    const min = parseFloat(input.min);
    const max = parseFloat(input.max);
    const step = parseFloat(input.step);
    let clamped = false;
    let newValue = rawValue;
    if (newValue < min) { newValue = min; clamped = true; }
    if (newValue > max) { newValue = max; clamped = true; }
    if (step > 0) {
        const stepped = Math.round(newValue / step) * step;
        const precision = (step.toString().split('.')[1] || '').length;
        newValue = parseFloat(stepped.toFixed(precision));
        newValue = Math.min(max, Math.max(min, newValue));
    }
    input.value = String(newValue);
    let internalValue;
    if (isEnglish && (unitKey === 'unit.oku' || unitKey === 'unit.man')) {
        internalValue = convertDisplayValueToJPY(newValue, unitKey);
    } else if (scale !== 1) {
        internalValue = newValue * scale;
    } else {
        internalValue = newValue;
    }
    CS.updateScenarioInput(scenarioId, field, internalValue);

    if (field === 'simYears') {
        const newMax = Math.max(2, Math.round(internalValue));
        const scenario = CS.getScenarios().find(s => s.id === scenarioId);
        const currentChangeYear = scenario ? (scenario.inputs.expenseChangeYear ?? 16) : 16;
        const container = document.getElementById('comparisonTableContainer');
        if (scenario && currentChangeYear > newMax) {
            CS.updateScenarioInput(scenarioId, 'expenseChangeYear', newMax);
            const showChangeYearFeedback = Boolean(scenario.inputs.expenseChangeEnabled);
            renderComparisonTab();
            const refreshedContainer = document.getElementById('comparisonTableContainer');
            if (clamped && refreshedContainer) {
                const simYearsEl = refreshedContainer.querySelector<HTMLInputElement>(
                    `input[data-id="${scenarioId}"][data-field="simYears"]`
                );
                if (simYearsEl) {
                    simYearsEl.classList.add('clamp-feedback');
                    setTimeout(() => simYearsEl.classList.remove('clamp-feedback'), 300);
                }
            }
            if (showChangeYearFeedback && refreshedContainer) {
                const changeYearEl = refreshedContainer.querySelector<HTMLInputElement>(
                    `input[data-id="${scenarioId}"][data-field="expenseChangeYear"]`
                );
                if (changeYearEl) {
                    changeYearEl.classList.add('clamp-feedback');
                    setTimeout(() => changeYearEl.classList.remove('clamp-feedback'), 300);
                }
            }
            return;
        }
        if (container) {
            const changeYearEl = container.querySelector<HTMLInputElement>(
                `input[data-id="${scenarioId}"][data-field="expenseChangeYear"]`
            );
            if (changeYearEl) {
                changeYearEl.setAttribute('max', String(newMax));
            }
        }
    }

    if (field === 'volatility') {
        const scenario = CS.getScenarios().find(s => s.id === scenarioId);
        if (scenario && scenario.inputs.returnModel === 'log-t' && scenario.inputs.tDfMode === 'auto') {
            const container = document.getElementById('comparisonTableContainer');
            const dfEl = container?.querySelector<HTMLInputElement>(
                `input[data-id="${scenarioId}"][data-field="tDfManual"]`
            );
            if (dfEl) {
                dfEl.value = calcAutoDf(internalValue).toFixed(1);
            }
        }
    }

    if (clamped) {
        input.classList.add('clamp-feedback');
        setTimeout(() => input.classList.remove('clamp-feedback'), 300);
    }
    updateResultCellsForScenario(scenarioId);
}

function updateResultCellsForScenario(scenarioId: string): void {
    const container = document.getElementById('comparisonTableContainer') as (HTMLElement & { _delegationSetup?: boolean }) | null;
    if (!container) return;
    const headers = Array.from(container.querySelectorAll<HTMLElement>('.scenario-header'));
    const idx = headers.findIndex(h => h.dataset.scenarioId === scenarioId);
    if (idx === -1) return;
    const rows = container.querySelectorAll<HTMLTableRowElement>('tbody tr');
    let isOutputSection = false;
    rows.forEach(row => {
        if (row.dataset.section === 'output-header') {
            isOutputSection = true;
            return;
        }
        if (isOutputSection) {
            const cells = row.querySelectorAll('td');
            const targetCell = cells[idx + 1];
            if (targetCell) {
                targetCell.innerHTML = `<span class="text-slate-500">-</span>`;
            }
        }
    });
}

interface ActiveInputInfo {
    type: 'input';
    id: string;
    datasetId?: string;
    datasetField?: string;
    selectionStart: number | null;
    selectionEnd: number | null;
}

interface ActiveEditableInfo {
    type: 'contenteditable';
    datasetId: string;
    datasetField?: string;
    startOffset: number;
    endOffset: number;
}

type ActiveElementInfo = ActiveInputInfo | ActiveEditableInfo;

function getActiveElementInfo(): ActiveElementInfo | null {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement)) return null;
    if (el.id || (el.dataset.id && el.dataset.field)) {
        const inputEl = (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) ? el : null;
        return {
            type: 'input',
            id: el.id,
            datasetId: el.dataset.id,
            datasetField: el.dataset.field,
            selectionStart: inputEl ? inputEl.selectionStart : null,
            selectionEnd: inputEl ? inputEl.selectionEnd : null
        };
    }
    if (el.getAttribute('contenteditable') === 'true') {
        const datasetId = el.dataset.id;
        if (datasetId) {
            const sel = window.getSelection ? window.getSelection() : null;
            const range = sel && sel.rangeCount > 0 ? sel.getRangeAt(0) : null;
            let startOffset = 0, endOffset = 0;
            if (range && range.startContainer === el.firstChild) {
                startOffset = range.startOffset;
                endOffset = range.endOffset;
            }
            return {
                type: 'contenteditable',
                datasetId: datasetId,
                datasetField: el.dataset.field,
                startOffset: startOffset,
                endOffset: endOffset
            };
        }
    }
    return null;
}

function restoreActiveElement(info: ActiveElementInfo | null): void {
    if (!info) return;
    let el: HTMLElement | null = null;
    if (info.type === 'input') {
        if (info.id) {
            el = document.getElementById(info.id);
        } else if (info.datasetId && info.datasetField) {
            el = document.querySelector(`[data-id="${info.datasetId}"][data-field="${info.datasetField}"]`);
        }
        if (el instanceof HTMLInputElement || el instanceof HTMLSelectElement) {
            el.focus();
            if (info.selectionStart !== null && info.selectionEnd !== null && el instanceof HTMLInputElement) {
                try { el.setSelectionRange(info.selectionStart, info.selectionEnd); } catch (_e) {}
            }
        }
    } else if (info.type === 'contenteditable') {
        el = document.querySelector(`.scenario-name[data-id="${info.datasetId}"]`);
        if (el && el.getAttribute('contenteditable') === 'true') {
            el.focus();
            if (info.startOffset !== undefined && window.getSelection) {
                const range = document.createRange();
                if (el.firstChild && el.firstChild.textContent) {
                    const maxLen = el.firstChild.textContent.length;
                    range.setStart(el.firstChild, Math.min(info.startOffset, maxLen));
                    range.setEnd(el.firstChild, Math.min(info.endOffset, maxLen));
                    const sel = window.getSelection();
                    if (sel) {
                        sel.removeAllRanges();
                        sel.addRange(range);
                    }
                }
            }
        }
    }
}
export function renderComparisonTab(): void {
    const container = document.getElementById('comparisonTableContainer');
    if (!container) return;
    const oldWrapper = container.querySelector('.comparison-table-wrapper');
    const savedScrollLeft = oldWrapper ? oldWrapper.scrollLeft : 0;
    const activeInfo = getActiveElementInfo();
    const scenarios = CS.getScenarios();
    const commonSeed = CS.getCommonSeed();
    const commonPaths = CS.getCommonPaths();
    const isRunning = CS.getIsRunning();
    const lang = getLanguage();
    const isEnglish = lang === 'en';

    const hasPending = !isRunning && scenarios.some(s => !s.result || s.error);

    const existingToggle = document.getElementById('commonSeedToggle') as HTMLInputElement | null;
    const isSeedRandom = existingToggle ? existingToggle.checked : true;
    const isSeedDisabled = isRunning || isSeedRandom;
    const seedDisabledClass = isSeedDisabled ? 'opacity-50 cursor-not-allowed' : '';


    let html = `<div class="comparison-controls flex flex-wrap items-center gap-4 mb-4">
        <button id="runAllBtn" data-action="run-all" class="px-4 py-2 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 bg-[length:200%_auto] hover:bg-right transition-all duration-500 rounded-lg text-sm font-bold shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed" ${isRunning ? 'disabled' : ''}>
            ${isRunning ? (runningState ? t('comparison.running', [runningState.current, runningState.total]) : t('comparison.running', ['0', scenarios.length])) : t('comparison.runAll')}
        </button>
        ${hasPending ? `
        <div class="flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-3 py-1.5 rounded-lg text-xs font-semibold select-none">
            ${t('comparison.pendingExecution')}
        </div>` : ''}
        <span class="text-xs text-slate-400 select-none">${t('comparison.moveHintText')}</span>
        <div class="flex flex-wrap items-center gap-3 ml-auto">
            <div class="flex-shrink-0 flex items-center gap-2">
                <label class="text-xs text-slate-300">${t('seed.label')}</label>
                <div class="flex items-center gap-1.5">
                    <span class="text-xs text-slate-300 font-medium">${t('seed.fixed')}</span>
                    <label class="relative inline-flex items-center ${isRunning ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}">
                        <input type="checkbox" id="commonSeedToggle" class="sr-only peer" ${isSeedRandom ? 'checked' : ''} ${isRunning ? 'disabled' : ''}>
                        <div class="toggle-bg w-7 h-3.5 bg-slate-600 rounded-full peer peer-checked:bg-purple-600"></div>
                        <div class="toggle-dot absolute left-[2px] top-[2px] w-2.5 h-2.5 bg-white rounded-full peer-checked:translate-x-3.5"></div>
                    </label>
                    <span class="text-xs text-slate-300 font-medium">${t('seed.random')}</span>
                </div>
                <div class="flex items-center gap-1">
                    <input type="number" id="commonSeedInput" value="${commonSeed}" min="1" max="99999999" step="1" class="bg-slate-800 border border-slate-600 rounded px-2 py-1 min-w-[120px] w-auto flex-1 text-sm ${seedDisabledClass}" ${isSeedDisabled ? 'disabled' : ''}>
                </div>
            </div>
            <div class="flex items-center gap-2">
                <label class="text-xs text-slate-300">${t('sim.paths')}</label>
                <input type="number" id="commonPathsInput" value="${commonPaths}" min="5000" max="50000" step="5000" class="bg-slate-800 border border-slate-600 rounded px-2 py-1 min-w-[120px] w-auto flex-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed" ${isRunning ? 'disabled' : ''}>
            </div>
        </div>
    </div>
    <div class="comparison-table-wrapper overflow-x-auto">
    <table class="comparison-table w-full border-collapse text-sm">
        <thead>
            <tr>
                <th class="sticky-left min-w-[160px] p-3 text-left" scope="col">${t('comparison.parameter')}</th>`;

    for (let i = 0; i < scenarios.length; i++) {
        const s = scenarios[i];
        const isFirst = i === 0;
        const isLast = i === scenarios.length - 1;
        const isPending = !s.result || s.error;
        const pendingClass = isPending ? 'pending-col' : '';
        html += `
                <th class="scenario-header min-w-[200px] p-3 bg-slate-800 border-b border-slate-700 ${pendingClass}" scope="col" data-scenario-id="${s.id}">
                    <div class="flex justify-center mb-1">
                        <span class="scenario-name font-bold text-indigo-300 editable" contenteditable="${!isRunning}" data-field="name" data-id="${s.id}" aria-label="${t('comparison.scenarioName')}">${escapeHtml(s.name)}</span>
                    </div>
                    <div class="action-menu-wrapper mt-1 flex items-center justify-center gap-1" data-id="${s.id}">
                        <span class="drag-handle text-slate-500 ${isRunning ? 'opacity-50 cursor-not-allowed' : 'cursor-grab'}">
                            <svg class="drag-handle-icon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Drag handle">
                                <path d="M11 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-2-8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 4c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"/>
                            </svg>
                        </span>
                        <button class="action-menu-trigger p-1.5 rounded text-slate-400 hover:text-indigo-300 hover:bg-slate-700/60 transition-colors" data-id="${s.id}" aria-haspopup="true" aria-expanded="false" ${isRunning ? 'disabled' : ''} title="${t('comparison.scenarioName')}">
                            <span class="sr-only">Scenario operation menu</span>
                            <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="12" cy="5" r="2" />
                                <circle cx="12" cy="12" r="2" />
                                <circle cx="12" cy="19" r="2" />
                            </svg>
                        </button>
                        <div class="action-dropdown hidden" data-id="${s.id}" role="menu">
                            <button class="dropdown-item" data-action="move-left" data-id="${s.id}" role="menuitem" ${isRunning || isFirst ? 'disabled' : ''}>← ${t('comparison.moveLeft')}</button>
                            <button class="dropdown-item" data-action="move-right" data-id="${s.id}" role="menuitem" ${isRunning || isLast ? 'disabled' : ''}>→ ${t('comparison.moveRight')}</button>
                            <button class="dropdown-item" data-action="duplicate" data-id="${s.id}" role="menuitem" ${isRunning ? 'disabled' : ''}>📋 ${t('comparison.duplicateTitle')}</button>
                            <button class="dropdown-item" data-action="overwrite" data-id="${s.id}" role="menuitem" ${isRunning ? 'disabled' : ''}>🔄 ${t('comparison.overwriteFromSim')}</button>
                            <button class="dropdown-item text-rose-400 hover:bg-rose-950/40" data-action="delete" data-id="${s.id}" role="menuitem" ${isRunning || scenarios.length === 1 ? 'disabled' : ''}>🗑️ ${t('comparison.deleteScenario')}</button>
                        </div>
                    </div>
                </th>`;
    }
    html += `
                <th class="add-column bg-slate-800/20 border-b border-slate-700 p-3" scope="col">
                    <button id="addScenarioBtn" data-action="add" class="w-8 h-8 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 rounded-full text-white font-bold transition-colors shadow-md shadow-indigo-500/20 mx-auto disabled:opacity-50 disabled:cursor-not-allowed" ${isRunning ? 'disabled' : ''} title="${t('comparison.addScenario')}">
                        <svg class="w-4 h-4 fill-current" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
                            <path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clip-rule="evenodd"/>
                        </svg>
                    </button>
                </th>`;

    html += `</tr></thead><tbody>`;

    for (const rowDef of PARAM_ROWS) {
        const bounds = getLocalizedInputBounds(rowDef, isEnglish);
        const step = bounds.step;
        const min = bounds.min;
        const max = bounds.max;

        let sectionHeaderHtml = '';
        if (rowDef.key === 'initial_risk_asset') {
            sectionHeaderHtml = `<tr class="section-header-row"><td colspan="${scenarios.length + 2}"><span class="section-header-title">${t('comparison.section.assets')}</span></td></tr>`;
        } else if (rowDef.key === 'expected_return') {
            sectionHeaderHtml = `<tr class="section-header-row"><td colspan="${scenarios.length + 2}"><span class="section-header-title">${t('market.title')}</span></td></tr>`;
        } else if (rowDef.key === 'sim_years') {
            sectionHeaderHtml = `<tr class="section-header-row"><td colspan="${scenarios.length + 2}"><span class="section-header-title">${t('sim.title')}</span></td></tr>`;
        } else if (rowDef.key === 'cash_buffer_enabled') {
            sectionHeaderHtml = `<tr class="section-header-row"><td colspan="${scenarios.length + 2}"><span class="section-header-title">${t('cb.title')}</span></td></tr>`;
        } else if (rowDef.key === 'guardrail_enabled') {
            sectionHeaderHtml = `<tr class="section-header-row"><td colspan="${scenarios.length + 2}"><span class="section-header-title">${t('gr.title')}</span></td></tr>`;
        }
        if (sectionHeaderHtml) {
            html += sectionHeaderHtml;
        }

        let rowHtml = `<tr><td class="sticky-left p-3 border-b border-slate-700">
            <div class="flex items-center justify-between">
                <span class="font-medium">${t(rowDef.labelKey)}</span>
                ${rowDef.tooltipKey ? `<div class="tooltip-container" tabindex="0"><span class="text-xs cursor-pointer text-indigo-400">ℹ️</span><div class="tooltip-text">${t(rowDef.tooltipKey)}</div></div>` : ''}
            </div>
         </td>`;
        for (const scenario of scenarios) {
            let isDisabledByCondition = rowDef.displayCondition && !rowDef.displayCondition(scenario.inputs);
            if (scenario.inputs.returnModel !== 'log-t') {
                if (rowDef.key === 't_df' || rowDef.key === 't_df_manual') {
                    isDisabledByCondition = true;
                }
            }
            const isDisabled = Boolean(isRunning || isDisabledByCondition);
            const disabledAttr = isDisabled ? 'disabled' : '';
            const disabledClass = isDisabledByCondition ? 'opacity-50 cursor-not-allowed bg-slate-900' : '';
            const isPending = !scenario.result || scenario.error;
            const pendingClass = isPending ? 'pending-col' : '';
            
            let rawValue = scenario.inputs[rowDef.field] as string | number | undefined;
            if (isDisabledByCondition && (rowDef.key === 'initial_cash_buffer' || rowDef.key === 'monthly_expense')) {
                rawValue = 0;
            }
            
            let displayValue = rawValue;
            if (rowDef.scale && rowDef.scale !== 1 && typeof rawValue === 'number') displayValue = rawValue / rowDef.scale;
            if (isEnglish && (rowDef.key === 'initial_risk_asset' || rowDef.key === 'initial_cash_buffer' || rowDef.key === 'monthly_expense' || rowDef.key === 'post_change_monthly_expense')) {
                displayValue = convertJPYToDisplayValue(rawValue, rowDef.unitKey);
            }

            const colMax = rowDef.key === 'expense_change_year'
                ? Math.max(2, scenario.inputs.simYears)
                : max;

            let autoIndicator = '';
            if (rowDef.key === 't_df_manual' && scenario.inputs.tDfMode === 'auto') {
                displayValue = calcAutoDf(scenario.inputs.volatility).toFixed(1);
                autoIndicator = t('comparison.autoIndicator');
            }

            let unitLabel = '';
            if (rowDef.unitKey && !(isEnglish && rowDef.key === 'expense_change_year')) {
                unitLabel = t(rowDef.unitKey);
            }
            if (rowDef.inputType === 'number') {
                rowHtml += `<td class="p-3 border-b border-slate-700 ${pendingClass}">
                    <div class="flex items-center gap-1">
                        <input type="number" value="${displayValue}" step="${step}" min="${min}" max="${colMax}"
                            data-id="${scenario.id}" data-field="${rowDef.field}" data-scale="${rowDef.scale || 1}" data-unit-key="${rowDef.unitKey || ''}"
                            class="scenario-input w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 ${disabledClass}" ${disabledAttr}>
                        ${autoIndicator ? `<span class="text-xs text-slate-400 whitespace-nowrap">${autoIndicator}</span>` : ''}
                        ${unitLabel ? `<span class="text-xs text-slate-400 whitespace-nowrap">${unitLabel}</span>` : ''}
                    </div>
                   </td>`;
            } else if (rowDef.inputType === 'select') {
                const currentVal = scenario.inputs[rowDef.field];
                rowHtml += `<td class="p-3 border-b border-slate-700 ${pendingClass}">
                    <select data-id="${scenario.id}" data-field="${rowDef.field}" class="scenario-input w-full bg-slate-800 border border-slate-600 rounded px-2 py-1 ${disabledClass}" ${disabledAttr}>`;
                for (const opt of (rowDef.options || [])) {
                    let optLabel = opt;
                    if (rowDef.key === 'return_model') optLabel = opt === 'log-normal' ? t('market.model.lognormal') : t('market.model.logt');
                    else if (rowDef.key === 't_df') optLabel = opt === 'auto' ? t('comparison.auto') : t('comparison.manual');
                    else if (rowDef.key === 'inflation_model') optLabel = opt === 'fixed' ? t('comparison.fixed') : t('comparison.variable');
                    rowHtml += `<option value="${opt}" ${currentVal === opt ? 'selected' : ''}>${optLabel}</option>`;
                }
                rowHtml += `</select></td>`;
            } else if (rowDef.inputType === 'checkbox') {
                const isChecked = scenario.inputs[rowDef.field];
                rowHtml += `<td class="p-3 border-b border-slate-700 text-center ${pendingClass}">
                    <div class="flex justify-center items-center">
                        <label class="relative inline-flex items-center ${isDisabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}">
                            <input type="checkbox" data-id="${scenario.id}" data-field="${rowDef.field}" class="scenario-checkbox sr-only peer" ${isChecked ? 'checked' : ''} ${disabledAttr}>
                            <div class="toggle-bg w-7 h-3.5 bg-slate-600 rounded-full peer peer-checked:bg-indigo-600"></div>
                            <div class="toggle-dot absolute left-[2px] top-[2px] w-2.5 h-2.5 bg-white rounded-full peer-checked:translate-x-3.5"></div>
                        </label>
                    </div>
                   </td>`;
            }
        }
        rowHtml += `<td class="add-column border-b border-slate-700 bg-slate-900/10"></td>`;
        rowHtml += `</tr>`;
        html += rowHtml;
    }

    html += `<tr class="section-header-row" data-section="output-header"><td colspan="${scenarios.length + 2}"><span class="section-header-title">${t('summary.title')}</span></td></tr>`;

    for (const outDef of OUTPUT_ROWS) {
        let tooltipText = t(outDef.tooltipKey);
        let rowHtml = `<tr><td class="sticky-left p-3 border-b border-slate-700">
            <div class="flex items-center justify-between">
                <span>${t(outDef.labelKey)}</span>
                <div class="tooltip-container" tabindex="0"><span class="text-xs cursor-pointer text-indigo-400">ℹ️</span><div class="tooltip-text">${tooltipText}</div></div>
            </div>
            </td>`;
        const values = scenarios.map(s => { if (s.error) return null; const v = outDef.getValue(s.result); return v !== undefined && v !== null ? v : null; });
        for (let i = 0; i < scenarios.length; i++) {
            const s = scenarios[i];
            const val = values[i];
            const isPending = !s.result || s.error;
            const pendingClass = isPending ? 'pending-col' : '';
            if (s.error) {
                rowHtml += `<td class="p-3 border-b border-slate-700 text-right ${pendingClass}"><span class="text-rose-400 text-xs font-semibold">⚠️ ${escapeHtml(s.error)}</span></td>`;
            } else if (val === null) {
                rowHtml += `<td class="p-3 border-b border-slate-700 text-right ${pendingClass}"></td>`;
            } else {
                const formatted = outDef.format(val);
                rowHtml += `<td class="p-3 border-b border-slate-700 text-right font-semibold text-indigo-100 ${pendingClass}">${formatted}</td>`;
            }
        }
        rowHtml += `<td class="add-column border-b border-slate-700 bg-slate-900/10"></td>`;
        rowHtml += `</tr>`;
        html += rowHtml;
    }

    html += `</tbody></table></div>`;
    container.innerHTML = html;

    // Restore scroll position (ensure layout is finalized using double requestAnimationFrame)
    requestAnimationFrame(() => {
        requestAnimationFrame(() => {
            const newWrapper = container.querySelector('.comparison-table-wrapper');
            if (newWrapper) newWrapper.scrollLeft = savedScrollLeft;
        });
    });

    setupEventDelegation();
    initTooltips();
    restoreActiveElement(activeInfo);
    // Reorder scenario columns via drag and drop
    initSortable(container);
}

/**
 * Make thead th columns draggable using SortableJS
 * Skip in test environments (JSDOM) where Sortable is not defined
 * @param container - The comparisonTableContainer element
 */
function initSortable(container: HTMLElement): void {
    // Skip if in test environment or Sortable is not loaded
    if (typeof Sortable === 'undefined') return;
    if (CS.getIsRunning()) return;

    const thead = container.querySelector('.comparison-table thead tr') as (HTMLTableRowElement & { _sortableInstance?: SortableInstance | null }) | null;
    if (!thead) return;

    // Destroy existing instance if present
    if (thead._sortableInstance) {
        thead._sortableInstance.destroy();
        thead._sortableInstance = null;
    }

    thead._sortableInstance = Sortable!.create(thead, {
        handle: '.drag-handle',    // Specify only the drag handle icon as the operation point
        animation: 150,
        filter: '.sticky-left, .add-column',   // Prohibit moving the leftmost "Parameter" column and the rightmost "Add" column
        ghostClass: 'sortable-ghost',
        onEnd: (evt: { oldIndex?: number; newIndex?: number }) => {
            // Offset-correct the index for `.sticky-left` (the first column of thead is the parameter column)
            const fromIndex = (evt.oldIndex ?? 0) - 1;
            const toIndex = (evt.newIndex ?? 0) - 1;
            if (fromIndex < 0 || toIndex < 0) return;
            CS.moveScenario(fromIndex, toIndex);
            renderComparisonTab();
        },
    });
}

function updateProgress(current: number, total: number): void {
    runningState = { current, total };
    // Re-acquire the button element each time (to prevent staleness)
    const btn = document.getElementById('runAllBtn') as HTMLButtonElement | null;
    if (btn) {
        btn.textContent = t('comparison.running', [current, total]);
        btn.disabled = true;
    }
}

// Centralized function to handle scenario operations
function handleScenarioAction(action: string, id: string): void {
    if (CS.getIsRunning()) return;
    switch (action) {
        case 'move-left':
        case 'move-right': {
            const scenarios = CS.getScenarios();
            const fromIndex = scenarios.findIndex(s => s.id === id);
            if (fromIndex === -1) return;
            const toIndex = action === 'move-left' ? fromIndex - 1 : fromIndex + 1;
            CS.moveScenario(fromIndex, toIndex);
            renderComparisonTab();
            break;
        }
        case 'duplicate': {
            const duplicated = CS.duplicateScenario(id, t);
            if (duplicated) {
                renderComparisonTab();
                showToast(t('comparison.duplicateSuccess'));
            } else {
                showToast(t('comparison.maxScenarios'));
            }
            break;
        }
        case 'overwrite': {
            const simParams = getCurrentSimParams();
            const newInputs = CS.createInputsFromSimParams(simParams);
            CS.overwriteScenarioFromSim(id, newInputs);
            renderComparisonTab();
            showToast(t('comparison.overwriteSuccess'));
            break;
        }
        case 'delete': {
            if (CS.getScenarioCount() <= 1) {
                showToast(t('comparison.cannotDeleteLast'), 2000);
                return;
            }
            if (!window.confirm(t('comparison.confirmDelete'))) {
                return;
            }
            const deleted = CS.deleteScenario(id);
            if (deleted) {
                renderComparisonTab();
                showToast(t('comparison.deleteSuccess'), 1500);
            } else {
                showToast(t('comparison.deleteFailed'), 2000);
            }
            break;
        }
    }
}

export function setupComparisonEventDelegation(): void {
    setupEventDelegation();
}

function setupEventDelegation(): void {
    const container = document.getElementById('comparisonTableContainer') as (HTMLElement & { _delegationSetup?: boolean }) | null;
    if (!container || container._delegationSetup) return;
    container._delegationSetup = true;

    // Click event delegation (button-related - primarily add, run-all, etc., or dropdown triggers and dropdown items)
    container.addEventListener('click', (e) => {
        const target = e.target instanceof Element ? e.target : null;
        if (!target) return;
        const btn = target.closest('[data-action]') as (HTMLButtonElement | HTMLElement) | null;
        const isRunning = CS.getIsRunning();

        if (btn && !('disabled' in btn && (btn as HTMLButtonElement).disabled) && !isRunning) {
            const action = btn.dataset.action;
            if (action === 'add') {
                const simParams = getCurrentSimParams();
                const inputs = CS.createInputsFromSimParams(simParams);
                const added = CS.addScenario(inputs, t);
                if (added) {
                    renderComparisonTab();
                    showToast(t('comparison.addSuccess'));
                    requestAnimationFrame(() => {
                        const wrapper = container.querySelector('.comparison-table-wrapper');
                        if (wrapper) wrapper.scrollLeft = wrapper.scrollWidth;
                    });
                } else {
                    showToast(t('comparison.maxScenarios'));
                }
            } else if (action === 'run-all') {
                const seedToggle = document.getElementById('commonSeedToggle') as HTMLInputElement | null;
                if (seedToggle && seedToggle.checked) {
                    const newSeed = (Date.now() >>> 0) % 99999999 + 1;
                    CS.setCommonSeed(newSeed);
                    const seedInput = document.getElementById('commonSeedInput') as HTMLInputElement | null;
                    if (seedInput) {
                        seedInput.value = String(CS.getCommonSeed());
                    }
                }
                // Confirm editing scenario name
                const editingEl = document.querySelector('.scenario-name[contenteditable="true"]:focus') as HTMLElement | null;
                if (editingEl && editingEl.dataset.id && editingEl.textContent) {
                    CS.updateScenarioName(editingEl.dataset.id, editingEl.textContent);
                    editingEl.blur();
                }
                runAllScenarios(
                    (current, total) => updateProgress(current, total),
                    () => {
                        renderComparisonTab();
                    },
                    () => {
                        runningState = null;
                        renderComparisonTab();
                    },
                    () => {
                        renderComparisonTab();
                    }
                );
                renderComparisonTab();
            }
        }

        // Dropdown trigger click (open/close)
        const trigger = target.closest('.action-menu-trigger') as (HTMLButtonElement | HTMLElement) | null;
        if (trigger) {
            if (CS.getIsRunning()) return;
            if (!('disabled' in trigger && (trigger as HTMLButtonElement).disabled)) {
                e.stopPropagation();
                const wrapper = trigger.closest('.action-menu-wrapper');
                const dropdown = wrapper?.querySelector('.action-dropdown');
                if (dropdown) {
                    // Close any other menus that are already open
                    document.querySelectorAll('.action-dropdown:not(.hidden)').forEach(el => {
                        if (el !== dropdown) el.classList.add('hidden');
                    });
                    dropdown.classList.toggle('hidden');
                    const isOpened = !dropdown.classList.contains('hidden');
                    trigger.setAttribute('aria-expanded', String(isOpened));
                    
                    if (isOpened) {
                        const firstItem = dropdown.querySelector('.dropdown-item') as HTMLElement | null;
                        if (firstItem) firstItem.focus();
                    }
                }
            }
        }

        // Dropdown item click
        const item = target.closest('.dropdown-item') as (HTMLButtonElement | HTMLElement) | null;
        if (item && !('disabled' in item && (item as HTMLButtonElement).disabled) && !isRunning) {
            e.stopPropagation();
            const action = item.dataset.action;
            const id = item.dataset.id;
            
            // Close the dropdown
            const dropdown = item.closest('.action-dropdown');
            if (dropdown) dropdown.classList.add('hidden');
            const wrapper = item.closest('.action-menu-wrapper');
            const triggerEl = wrapper?.querySelector('.action-menu-trigger');
            if (triggerEl) triggerEl.setAttribute('aria-expanded', 'false');

            if (action && id) {
                handleScenarioAction(action, id);
            }
        }
    });

    // Close on click outside the menu (delegated to document)
    document.addEventListener('click', (e) => {
        const target = e.target instanceof Element ? e.target : null;
        if (!target?.closest('.action-menu-wrapper')) {
            document.querySelectorAll('.action-dropdown:not(.hidden)').forEach(el => {
                el.classList.add('hidden');
                const trigger = el.closest('.action-menu-wrapper')?.querySelector('.action-menu-trigger');
                if (trigger) trigger.setAttribute('aria-expanded', 'false');
            });
        }
    });

    // Monitor Escape key to close dropdown
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const activeDropdown = document.querySelector('.action-dropdown:not(.hidden)');
            if (activeDropdown) {
                activeDropdown.classList.add('hidden');
                const wrapper = activeDropdown.closest('.action-menu-wrapper');
                const trigger = wrapper ? wrapper.querySelector('.action-menu-trigger') as HTMLElement | null : null;
                if (trigger) {
                    trigger.setAttribute('aria-expanded', 'false');
                    trigger.focus();
                }
            }
        }
    });

    container.addEventListener('change', (e) => {
        const isRunning = CS.getIsRunning();
        if (isRunning) return;

        const target = e.target instanceof HTMLElement ? e.target : null;
        if (!target) return;

        if (target.id === 'commonSeedToggle') {
            const seedToggle = target as HTMLInputElement;
            const seedInput = document.getElementById('commonSeedInput') as HTMLInputElement | null;
            if (seedInput) {
                const isChecked = seedToggle.checked; // true = random (disabled)
                const isRunningNow = CS.getIsRunning();
                const shouldDisable = isChecked || isRunningNow;
                seedInput.disabled = shouldDisable;
                // Immediately reflect the visual grayed-out state by toggling classes
                seedInput.classList.toggle('opacity-50', shouldDisable);
                seedInput.classList.toggle('cursor-not-allowed', shouldDisable);
            }
            // No table re-render needed (toggle DOM state is updated directly)
            return;
        }

        if (target.id === 'commonSeedInput') {
            const seedInput = target as HTMLInputElement;
            const val = parseInt(seedInput.value, 10);
            if (!isNaN(val)) {
                CS.setCommonSeed(val);
                renderComparisonTab();
            }
            return;
        }

        if (target.id === 'commonPathsInput') {
            const pathsInput = target as HTMLInputElement;
            const val = parseInt(pathsInput.value, 10);
            if (!isNaN(val)) {
                CS.setCommonPaths(val);
                renderComparisonTab();
            }
            return;
        }

        if (target.classList.contains('scenario-input')) {
            const scenarioId = target.dataset.id;
            const field = target.dataset.field;
            if (!scenarioId || !field) return;
            const lang = getLanguage();
            const isEnglish = lang === 'en';

            if (target instanceof HTMLSelectElement) {
                CS.updateScenarioInput(scenarioId, field, target.value);
                if (['returnModel', 'inflationModel', 'tDfMode', 'cashBufferEnabled', 'guardrailEnabled'].includes(field)) {
                    renderComparisonTab();
                } else {
                    updateResultCellsForScenario(scenarioId);
                }
            } else if (target instanceof HTMLInputElement) {
                const scale = parseFloat(target.dataset.scale || '1') || 1;
                const unitKey = target.dataset.unitKey || '';
                processInputValue(target, scenarioId, field, scale, unitKey, isEnglish);
            }
            return;
        }

        if (target.classList.contains('scenario-checkbox') && target instanceof HTMLInputElement) {
            const scenarioId = target.dataset.id;
            const field = target.dataset.field;
            if (!scenarioId || !field) return;
            CS.updateScenarioInput(scenarioId, field, target.checked);
            renderComparisonTab();
            return;
        }
    }, true);

    // Delegate focusin, focusout, and keydown events (for contenteditable scenario names)
    container.addEventListener('focusin', (e) => {
        const target = e.target instanceof HTMLElement ? (e.target as HTMLElement & { _originalName?: string }) : null;
        if (target && target.classList.contains('scenario-name')) {
            target._originalName = target.textContent ?? '';
        }
    });

    container.addEventListener('focusout', (e) => {
        const target = e.target instanceof HTMLElement ? (e.target as HTMLElement & { _originalName?: string }) : null;
        if (target && target.classList.contains('scenario-name')) {
            const scenarioId = target.dataset.id;
            if (!scenarioId) return;
            const newName = (target.textContent ?? '').trim();
            const originalName = target._originalName || '';
            if (newName === '') {
                target.textContent = originalName;
            } else {
                CS.updateScenarioName(scenarioId, newName);
                target._originalName = newName;
            }
        }
    });

    container.addEventListener('keydown', (e) => {
        const target = e.target instanceof HTMLElement ? (e.target as HTMLElement & { _originalName?: string }) : null;
        if (target && target.classList.contains('scenario-name')) {
            const originalName = target._originalName || '';
            if (e.key === 'Enter') {
                e.preventDefault();
                target.blur();
            }
            if (e.key === 'Escape') {
                e.preventDefault();
                target.textContent = originalName;
                target.blur();
            }
        }
    });
}

/**
 * Initialize and render the comparison tab
 * @param initialInputs - Initial parameters obtained from the simulation tab
 */
export function initComparisonTab(initialInputs: ComparisonScenarioInputs): void {
    CS.initScenarios(initialInputs, t);
    setupEventDelegation();
    renderComparisonTab();
}
