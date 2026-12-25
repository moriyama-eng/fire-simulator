// ====================================================================
// src/app/ui-helpers.ts
// UI helper functions
// Dependencies: i18n.ts, core/params.ts only (does not reference state.ts)
// ====================================================================

import { t, getLanguage, formatMonthlyWithdrawal } from '../i18n.js';
import { calcAutoDf, clampRange, safeNumber, DEFAULTS, INPUT_TO_DEFAULT_KEY } from '../core/params.js';
import type { NumericInputKey } from '../core/params.js';

const CURRENCY_INPUT_IDS = new Set<string>([
    'initialCashBufferNum',
    'monthlyExpenseNum',
    'postChangeMonthlyExpenseNum',
]);

interface ClampRingTimers {
    outer?: ReturnType<typeof setTimeout>;
    inner?: ReturnType<typeof setTimeout>;
}

const clampRingTimers = new WeakMap<Element, ClampRingTimers>();

function parseAttrBound(el: HTMLInputElement, attr: 'min' | 'max'): number {
    const raw = el.getAttribute(attr);
    if (raw === null || raw.trim() === '') return NaN;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : NaN;
}

function formatIntegerWithCommas(formatted: string): string {
    const parts = formatted.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
}

let langSwitchLockCount = 0;

/**
 * Enables or disables all language switcher buttons.
 * Safe in non-DOM (Node) environments.
 */
export function setLangButtonsDisabled(disabled: boolean): void {
    if (typeof document === 'undefined') return;
    document.querySelectorAll<HTMLButtonElement>('.lang-btn').forEach(btn => {
        btn.disabled = disabled;
    });
}

/**
 * Acquires a reference-counted lock that disables all language switcher buttons
 * until every concurrent holder invokes its returned idempotent release closure.
 * Safe in non-DOM (Node) environments and free of state.ts dependencies.
 */
export function acquireLangSwitchLock(): () => void {
    langSwitchLockCount += 1;
    setLangButtonsDisabled(true);
    let released = false;
    return () => {
        if (released) return;
        released = true;
        langSwitchLockCount = Math.max(0, langSwitchLockCount - 1);
        if (langSwitchLockCount === 0) {
            setLangButtonsDisabled(false);
        }
    };
}

/**
 * Test-only helper: resets the language switcher lock counter and re-enables buttons.
 */
export function _resetLangSwitchLockForTest(): void {
    langSwitchLockCount = 0;
    setLangButtonsDisabled(false);
}

/**
 * Triggers the standard 0.5-second rose clamp ring feedback on a stepper input.
 * Uses a WeakMap to clear prior timers so rapid consecutive calls never prematurely dismiss the ring.
 */
export function flashClampRing(input: HTMLInputElement): void {
    const container = input.closest('.stepper-value-container');
    const target: Element = container ?? input;
    const prev = clampRingTimers.get(target);
    if (prev?.outer !== undefined) clearTimeout(prev.outer);
    if (prev?.inner !== undefined) clearTimeout(prev.inner);

    const timers: ClampRingTimers = {};
    if (container) {
        container.classList.add('ring-2', 'ring-rose-500', 'ring-offset-2', 'ring-offset-slate-900', 'transition-all', 'duration-300');
        timers.outer = setTimeout(() => {
            container.classList.remove('ring-2', 'ring-rose-500');
            timers.inner = setTimeout(() => {
                container.classList.remove('ring-offset-2', 'ring-offset-slate-900', 'transition-all', 'duration-300');
                clampRingTimers.delete(target);
            }, 300);
        }, 500);
    } else {
        input.classList.add('ring-2', 'ring-rose-500');
        timers.outer = setTimeout(() => {
            input.classList.remove('ring-2', 'ring-rose-500');
            clampRingTimers.delete(target);
        }, 500);
    }
    clampRingTimers.set(target, timers);
}

// ====================================================================
// Update the t-distribution degrees of freedom panel (i18n-compatible, module level)
// ====================================================================
export function updateDfPanel(): void {
    const dfToggle = document.getElementById('simDfToggle') as HTMLInputElement | null;
    const dfAutoDisplayWrapper = document.getElementById('dfAutoDisplayWrapper');
    const dfManualWrapper = document.getElementById('dfManualWrapper');
    const volatilityInput = document.getElementById('volatilityNum') as HTMLInputElement | null;
    if (!dfToggle) return;

    if (!dfToggle.checked) {
        // Fixed (unchecked)
        if (dfAutoDisplayWrapper) dfAutoDisplayWrapper.classList.add('hidden');
        if (dfManualWrapper) {
            dfManualWrapper.classList.remove('h-0', 'opacity-50', 'pointer-events-none');
            setTimeout(() => { dfManualWrapper.classList.add('opacity-100'); }, 10);
        }
    } else {
        // Auto (checked)
        if (dfAutoDisplayWrapper) dfAutoDisplayWrapper.classList.remove('hidden');
        if (dfManualWrapper) {
            dfManualWrapper.classList.add('h-0', 'opacity-50', 'pointer-events-none');
            dfManualWrapper.classList.remove('opacity-100');
        }
        // Update value
        if (volatilityInput && dfAutoDisplayWrapper) {
            const vol = Math.max(0, safeNumber(volatilityInput.value, DEFAULTS.volatility));
            const dfVal = calcAutoDf(vol).toFixed(1);
            const wrappedDf = '<span id="autoDfDisplay" class="font-bold text-indigo-300">' + dfVal + '</span>';
            dfAutoDisplayWrapper.innerHTML = t('market.dfAutoDisplay', [wrappedDf]);
        }
    }
}

/**
 * Converts cash buffer, initial monthly withdrawal, and post-change monthly withdrawal
 * (`postChangeMonthlyExpenseNum`) input values according to the target UI language.
 * @param targetLang - 'ja' or 'en'
 */
export function convertCurrencyInputs(targetLang: string): void {
    if (targetLang !== 'ja' && targetLang !== 'en') return;
    const cashInput = document.getElementById('initialCashBufferNum') as HTMLInputElement | null;
    const expenseInput = document.getElementById('monthlyExpenseNum') as HTMLInputElement | null;
    if (!cashInput || !expenseInput) return;

    // Display format (no decimal if integer, otherwise display up to 10 digits removing trailing zeros)
    const formatNum = (val: number): string => {
        if (Number.isInteger(val)) return val.toString();
        return val.toFixed(10).replace(/\.?0+$/, '');
    };

    const convertSingleInput = (
        el: HTMLInputElement,
        defaults: { step: string; min: string; max: string },
        useCommas: boolean
    ): void => {
        const currentLang = el.dataset.currencyLang || 'ja';
        if (currentLang === targetLang) return;

        let val = parseFloat(el.value.replace(/,/g, ''));
        if (isNaN(val)) val = 0;
        let step = parseFloat(el.getAttribute('step') || defaults.step);
        let min = parseFloat(el.getAttribute('min') || defaults.min);
        let max = parseFloat(el.getAttribute('max') || defaults.max);

        if (targetLang === 'en') {
            // Japanese -> English (10,000 JPY -> K USD, /10)
            val = val / 10;
            step = step / 10;
            min = min / 10;
            max = max / 10;
        } else {
            // English -> Japanese (K USD -> 10,000 JPY, *10)
            val = val * 10;
            step = step * 10;
            min = min * 10;
            max = max * 10;
        }

        const formatted = formatNum(val);
        el.value = useCommas ? formatIntegerWithCommas(formatted) : formatted;
        el.setAttribute('step', step.toString());
        el.setAttribute('min', min.toString());
        el.setAttribute('max', max.toString());
        el.dataset.currencyLang = targetLang;
        el.dispatchEvent(new Event('input', { bubbles: true }));
    };

    convertSingleInput(cashInput, { step: '500', min: '0', max: '10000' }, true);
    convertSingleInput(expenseInput, { step: '5', min: '0', max: '500' }, false);

    // Optional post-change monthly withdrawal input (safe when absent in minimal DOM fixtures)
    const postExpenseInput = document.getElementById('postChangeMonthlyExpenseNum') as HTMLInputElement | null;
    if (postExpenseInput) {
        convertSingleInput(postExpenseInput, { step: '5', min: '0', max: '500' }, false);
    }
}

/**
 * Synchronizes expenseChangeYearNum max attribute and clamps its value when simYears changes.
 * Fires the 0.5s rose clamp ring only when showFeedback is true, the scheduled change panel is visible (ON),
 * and the value was empty or outside [2, newMax] (in-range decimal rounding is silent).
 */
export function syncExpenseChangeYearBounds(showFeedback = false): boolean {
    const simYearsInput = document.getElementById('simYearsNum') as HTMLInputElement | null;
    const changeYearInput = document.getElementById('expenseChangeYearNum') as HTMLInputElement | null;
    if (!simYearsInput || !changeYearInput) return false;

    const simMin = safeNumber(simYearsInput.getAttribute('min'), 5);
    const simMax = safeNumber(simYearsInput.getAttribute('max'), 60);
    const clampedSimYears = Math.round(clampRange(
        safeNumber(simYearsInput.value, DEFAULTS.simYears),
        simMin,
        simMax
    ));
    const newMax = Math.max(2, clampedSimYears);
    changeYearInput.setAttribute('min', '2');
    changeYearInput.setAttribute('max', String(newMax));

    const isEmpty = changeYearInput.value.trim() === '';
    const rawYear = safeNumber(changeYearInput.value, DEFAULTS.expenseChangeYear);
    const outOfRange = rawYear < 2 || rawYear > newMax;
    const roundedYear = Math.round(rawYear);
    const clampedYear = clampRange(roundedYear, 2, newMax);
    const changed = clampedYear !== rawYear || isEmpty;
    if (changed) {
        changeYearInput.value = String(clampedYear);
        changeYearInput.dispatchEvent(new Event('input', { bubbles: true }));
        const toggle = document.getElementById('expenseChangeToggle') as HTMLInputElement | null;
        if (showFeedback && toggle?.checked && (isEmpty || outOfRange)) {
            flashClampRing(changeYearInput);
        }
    }
    return changed;
}

/**
 * Updates visibility and live schedule summary of the scheduled monthly withdrawal change panel.
 * Placeholder-interpolated elements intentionally omit data-i18n and are populated here via t(key, args).
 */
export function updateExpenseChangePanel(): void {
    const toggle = document.getElementById('expenseChangeToggle') as HTMLInputElement | null;
    const panel = document.getElementById('expenseChangePanel');
    if (!toggle || !panel) return;

    const isOn = toggle.checked;
    toggle.setAttribute('aria-expanded', String(isOn));
    panel.classList.toggle('hidden', !isOn);

    const lang = getLanguage() || 'ja';
    const isJa = lang.startsWith('ja');

    const simYearsEl = document.getElementById('simYearsNum') as HTMLInputElement | null;
    const initialExpEl = document.getElementById('monthlyExpenseNum') as HTMLInputElement | null;
    const changeYearEl = document.getElementById('expenseChangeYearNum') as HTMLInputElement | null;
    const postExpEl = document.getElementById('postChangeMonthlyExpenseNum') as HTMLInputElement | null;
    const infRateEl = document.getElementById('inflationRateNum') as HTMLInputElement | null;
    const infModelEl = document.getElementById('inflationModelToggle') as HTMLInputElement | null;

    const simMin = safeNumber(simYearsEl?.getAttribute('min'), 5);
    const simMax = safeNumber(simYearsEl?.getAttribute('max'), 60);
    const displaySimYears = Math.round(clampRange(safeNumber(simYearsEl?.value, DEFAULTS.simYears), simMin, simMax));
    const displayChangeYear = clampRange(
        Math.round(safeNumber(changeYearEl?.value, DEFAULTS.expenseChangeYear)),
        2,
        Math.max(2, displaySimYears)
    );
    const initialExp = Math.max(0, safeNumber(initialExpEl?.value, isJa ? DEFAULTS.monthlyExpense : DEFAULTS.monthlyExpense / 10));
    const postExp = Math.max(0, safeNumber(postExpEl?.value, isJa ? DEFAULTS.postChangeMonthlyExpense : DEFAULTS.postChangeMonthlyExpense / 10));
    const infRate = safeNumber(infRateEl?.value, DEFAULTS.inflationRate);
    const isAr1 = Boolean(infModelEl?.checked);

    const fmtDisplayAmount = (val: number): string => {
        const amountJpy = isJa ? val * 10_000 : val * 100_000;
        return formatMonthlyWithdrawal(amountJpy);
    };

    const badgeEl = document.getElementById('expenseChangeDeltaBadge');
    if (badgeEl) {
        badgeEl.classList.remove(
            'bg-emerald-500/20', 'text-emerald-300', 'border-emerald-500/30',
            'bg-amber-500/20', 'text-amber-300', 'border-amber-500/30',
            'bg-slate-700/60', 'text-slate-300', 'border-slate-600/50'
        );
        if (initialExp === 0 && postExp === 0) {
            badgeEl.textContent = '±0.0%';
            badgeEl.classList.add('bg-slate-700/60', 'text-slate-300', 'border-slate-600/50');
        } else if (initialExp === 0 && postExp > 0) {
            badgeEl.textContent = t('asset.expenseChange.startsBadge');
            badgeEl.classList.add('bg-amber-500/20', 'text-amber-300', 'border-amber-500/30');
        } else {
            const pct = ((postExp - initialExp) / initialExp) * 100;
            if (Math.abs(pct) < 0.05) {
                badgeEl.textContent = '±0.0%';
                badgeEl.classList.add('bg-slate-700/60', 'text-slate-300', 'border-slate-600/50');
            } else if (pct < 0) {
                badgeEl.textContent = `${pct.toFixed(1)}%`;
                badgeEl.classList.add('bg-emerald-500/20', 'text-emerald-300', 'border-emerald-500/30');
            } else {
                badgeEl.textContent = `+${pct.toFixed(1)}%`;
                badgeEl.classList.add('bg-amber-500/20', 'text-amber-300', 'border-amber-500/30');
            }
        }
    }

    const beforeYears = displayChangeYear - 1;
    const beforePct = Math.max(5, Math.min(95, (beforeYears / displaySimYears) * 100));
    const barBefore = document.getElementById('expenseChangeBarBefore');
    const barAfter = document.getElementById('expenseChangeBarAfter');
    if (barBefore) barBefore.style.width = `${beforePct.toFixed(1)}%`;
    if (barAfter) barAfter.style.width = `${(100 - beforePct).toFixed(1)}%`;

    const periodBeforeEl = document.getElementById('expenseChangePeriodBefore');
    const periodAfterEl = document.getElementById('expenseChangePeriodAfter');
    const amountBeforeEl = document.getElementById('expenseChangeAmountBefore');
    const amountAfterEl = document.getElementById('expenseChangeAmountAfter');
    if (periodBeforeEl) {
        periodBeforeEl.textContent = beforeYears <= 1
            ? t('asset.expenseChange.periodSingle', [1])
            : t('asset.expenseChange.periodRange', [1, beforeYears]);
    }
    if (periodAfterEl) {
        periodAfterEl.textContent = displayChangeYear >= displaySimYears
            ? t('asset.expenseChange.periodSingle', [displaySimYears])
            : t('asset.expenseChange.periodRange', [displayChangeYear, displaySimYears]);
    }
    if (amountBeforeEl) amountBeforeEl.textContent = t('asset.expenseChange.perMonth', [fmtDisplayAmount(initialExp)]);
    if (amountAfterEl) amountAfterEl.textContent = t('asset.expenseChange.perMonth', [fmtDisplayAmount(postExp)]);

    const sameNoteEl = document.getElementById('expenseChangeSameNote');
    if (sameNoteEl) {
        sameNoteEl.classList.toggle('hidden', Math.abs(postExp - initialExp) >= 1e-9);
    }

    const infNoteEl = document.getElementById('expenseChangeInflationNote');
    if (infNoteEl) {
        const key = isAr1 ? 'asset.expenseChange.inflationNoteAr1' : 'asset.expenseChange.inflationNoteFixed';
        infNoteEl.textContent = t(key, [infRate.toFixed(1)]);
    }
}

interface TooltipTriggerElement extends HTMLElement {
    _mouseEnterHandler?: () => void;
    _mouseLeaveHandler?: () => void;
    _focusInHandler?: () => void;
    _focusOutHandler?: () => void;
}

// ====================================================================
// Tooltip initialization (applies to all tooltips, both static and dynamic)
// ====================================================================
interface ManagedTooltipEntry {
    trigger: TooltipTriggerElement;
    tooltip: HTMLElement;
    cleanupScroll: () => void;
}

const managedTooltips = new Set<ManagedTooltipEntry>();

export function initTooltips(): void {
    let tooltipContainer = document.getElementById('tooltip-container');
    if (!tooltipContainer) {
        tooltipContainer = document.createElement('div');
        tooltipContainer.id = 'tooltip-container';
        tooltipContainer.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 9999;';
        document.body.appendChild(tooltipContainer);
    }

    // Prune orphaned tooltips whose trigger elements were removed by DOM re-renders
    for (const entry of managedTooltips) {
        if (!entry.trigger.isConnected) {
            entry.cleanupScroll();
            entry.tooltip.remove();
            managedTooltips.delete(entry);
        }
    }

    document.querySelectorAll('.tooltip-container').forEach(node => {
        if (!(node instanceof HTMLElement)) return;
        const trigger = node as TooltipTriggerElement;
        const tooltip = trigger.querySelector('.tooltip-text') as HTMLElement | null;
        if (!tooltip) return;

        // Defensive guard if a fresh `.tooltip-text` is re-inserted into an existing trigger:
        // relocate it under `#tooltip-container` and clear any prior handlers before binding.
        if (tooltip.parentElement !== tooltipContainer) {
            tooltipContainer.appendChild(tooltip);
        }

        const removeListeners = (): void => {
            if (trigger._mouseEnterHandler) trigger.removeEventListener('mouseenter', trigger._mouseEnterHandler);
            if (trigger._mouseLeaveHandler) trigger.removeEventListener('mouseleave', trigger._mouseLeaveHandler);
            if (trigger._focusInHandler) trigger.removeEventListener('focusin', trigger._focusInHandler);
            if (trigger._focusOutHandler) trigger.removeEventListener('focusout', trigger._focusOutHandler);
        };
        removeListeners();

        const positionTooltip = (): void => {
            const triggerRect = trigger.getBoundingClientRect();
            const tooltipHeight = tooltip.offsetHeight;
            const tooltipWidth = tooltip.offsetWidth;
            const viewportWidth = window.innerWidth;

            let left = triggerRect.left + triggerRect.width / 2;
            const tooltipMargin = 16;
            const tooltipRight = left + tooltipWidth / 2;
            if (tooltipRight > viewportWidth - tooltipMargin) {
                left = viewportWidth - tooltipWidth / 2 - tooltipMargin;
            }
            const tooltipLeft = left - tooltipWidth / 2;
            if (tooltipLeft < tooltipMargin) {
                left = tooltipWidth / 2 + tooltipMargin;
            }

            let top = triggerRect.top - tooltipHeight - tooltipMargin;
            if (top < tooltipMargin) {
                top = triggerRect.bottom + tooltipMargin;
            }
            const maxTop = Math.max(tooltipMargin, window.innerHeight - tooltipHeight - tooltipMargin);
            top = Math.min(Math.max(top, tooltipMargin), maxTop);

            tooltip.style.left = `${left}px`;
            tooltip.style.top = `${top}px`;
            tooltip.style.transform = 'translateX(-50%)';
        };

        const cleanupScroll = (): void => {
            window.removeEventListener('scroll', positionTooltip);
        };

        const mouseEnterHandler = (): void => {
            positionTooltip();
            tooltip.style.visibility = 'visible';
            tooltip.style.opacity = '1';
            window.addEventListener('scroll', positionTooltip);
        };
        const mouseLeaveHandler = (): void => {
            tooltip.style.visibility = 'hidden';
            tooltip.style.opacity = '0';
            cleanupScroll();
        };

        // Save handlers so they can be removed later
        trigger._mouseEnterHandler = mouseEnterHandler;
        trigger._mouseLeaveHandler = mouseLeaveHandler;
        trigger._focusInHandler = mouseEnterHandler;  // focusin uses the same processing
        trigger._focusOutHandler = mouseLeaveHandler; // focusout uses the same processing

        trigger.addEventListener('mouseenter', mouseEnterHandler);
        trigger.addEventListener('mouseleave', mouseLeaveHandler);
        trigger.addEventListener('focusin', mouseEnterHandler);
        trigger.addEventListener('focusout', mouseLeaveHandler);

        managedTooltips.add({ trigger, tooltip, cleanupScroll });
    });
}

// ====================================================================
// Initialization of hybrid inputs (numeric inputs with stepper buttons)
// ====================================================================
export function setupHybridInputs(): void {
    const buttons = document.querySelectorAll('.stepper-btn');

    const MAX_PRECISION = 10;

    // Normalize IEEE-754 floating-point noise and scientific notation before counting decimal places
    function countDecimals(val: number): number {
        if (!Number.isFinite(val) || Number.isInteger(val) || Math.abs(val) >= 1e21) {
            return 0;
        }
        const normalized = val.toFixed(MAX_PRECISION).replace(/\.?0+$/, '');
        const dotIdx = normalized.indexOf('.');
        return dotIdx === -1 ? 0 : normalized.length - dotIdx - 1;
    }

    // Determine the number of decimal places to display based on the step attribute and target value
    function getPrecision(input: HTMLInputElement, targetVal: number): number {
        if (input.dataset.integerOnly === 'true') {
            return 0;
        }
        const stepAttr = (input.getAttribute('step') || '1').trim();
        const stepNum = Number(stepAttr);
        let stepDecimals = 0;
        if (Number.isFinite(stepNum)) {
            const literalMatch = /^[+-]?\d+\.(\d+)$/.exec(stepAttr);
            stepDecimals = literalMatch
                ? Math.min(MAX_PRECISION, literalMatch[1].length)
                : countDecimals(stepNum);
        }
        const valueDecimals = countDecimals(targetVal);
        return Math.min(MAX_PRECISION, Math.max(stepDecimals, valueDecimals));
    }

    // Parse a stepper input value, restoring its default (or min / 0) on empty or invalid text
    function parseOrRestoreStepperValue(input: HTMLInputElement, min: number): { val: number; restored: boolean } {
        const cleaned = input.value.replace(/,/g, '').trim();
        const parsed = cleaned === '' ? NaN : Number(cleaned);
        if (Number.isFinite(parsed)) {
            return { val: parsed, restored: false };
        }
        const defaultKey = (input.id in INPUT_TO_DEFAULT_KEY)
            ? INPUT_TO_DEFAULT_KEY[input.id as NumericInputKey]
            : undefined;
        let val: number;
        if (defaultKey !== undefined) {
            const baseDefault = DEFAULTS[defaultKey];
            val = (CURRENCY_INPUT_IDS.has(input.id) && getLanguage() === 'en')
                ? baseDefault / 10
                : baseDefault;
        } else {
            val = Number.isFinite(min) ? min : 0;
        }
        return { val, restored: true };
    }

    buttons.forEach(btn => {
        let intervalId: ReturnType<typeof setInterval> | undefined;
        let timeoutId: ReturnType<typeof setTimeout> | undefined;

        const startIncrement = (): void => {
            updateValue();
            // Start continuous update after initial delay
            timeoutId = setTimeout(() => {
                intervalId = setInterval(updateValue, 50);
            }, 400); // Start continuous on 400ms long press
        };

        const stopIncrement = (): void => {
            clearTimeout(timeoutId);
            clearInterval(intervalId);
        };

        const updateValue = (): void => {
            const targetId = btn.getAttribute('data-target');
            if (!targetId) return;
            const input = document.getElementById(targetId) as HTMLInputElement | null;
            if (!input) return;

            const step = Number(input.getAttribute('step')) || 1;
            const min = parseAttrBound(input, 'min');
            const max = parseAttrBound(input, 'max');
            const isIncrement = btn.classList.contains('increment');

            const parsed = parseOrRestoreStepperValue(input, min);
            let val = parsed.val;
            const restored = parsed.restored;

            if (isIncrement) {
                val += step;
            } else {
                val -= step;
            }

            if (input.dataset.integerOnly === 'true') {
                val = Math.round(val);
            }

            // Clamp with min, max
            let clamped = false;
            if (Number.isFinite(min) && val < min) { val = min; clamped = true; }
            if (Number.isFinite(max) && val > max) { val = max; clamped = true; }

            if (clamped || restored) {
                flashClampRing(input);
            }

            // Prevent floating point rounding errors while preserving precision of both step and value
            const precision = getPrecision(input, val);
            const formatted = val.toFixed(precision);

            if (input.classList.contains('formatted-number')) {
                const parts = formatted.split('.');
                parts[0] = parseInt(parts[0], 10).toLocaleString('en-US');
                input.value = parts.join('.');
            } else {
                input.value = formatted;
            }

            // Fire event when value changes
            input.dispatchEvent(new Event('input', { bubbles: true }));
            // Notify listeners via standard change event (app/init.ts triggers markInputChanged)
            input.dispatchEvent(new Event('change', { bubbles: true }));
        };

        // Register mouse and touch events
        btn.addEventListener('mousedown', (e) => {
            const mouseEvent = e as MouseEvent;
            // Respond to left click only
            if (mouseEvent.button !== 0) return;
            mouseEvent.preventDefault();
            startIncrement();
        });
        btn.addEventListener('touchstart', (e) => {
            e.preventDefault(); // Prevent default swipe etc.
            startIncrement();
        });

        btn.addEventListener('mouseup', stopIncrement);
        btn.addEventListener('mouseleave', stopIncrement);
        btn.addEventListener('touchend', stopIncrement);
        btn.addEventListener('touchcancel', stopIncrement);

        // Single increment/decrement via keyboard operation (Enter / Space)
        btn.addEventListener('keydown', (e) => {
            const keyEvent = e as KeyboardEvent;
            if (keyEvent.key === 'Enter' || keyEvent.key === ' ') {
                keyEvent.preventDefault();
                updateValue();
            }
        });
    });

    // Add validation (restore defaults on empty/invalid, clamp to within range) when each input field loses focus
    document.querySelectorAll<HTMLInputElement>('.stepper-input').forEach(input => {
        input.addEventListener('blur', () => {
            const min = parseAttrBound(input, 'min');
            const max = parseAttrBound(input, 'max');
            const parsed = parseOrRestoreStepperValue(input, min);
            let val = parsed.val;
            const restored = parsed.restored;
            if (input.dataset.integerOnly === 'true') {
                val = Math.round(val);
            }

            let clamped = false;
            if (Number.isFinite(min) && val < min) { val = min; clamped = true; }
            if (Number.isFinite(max) && val > max) { val = max; clamped = true; }

            if (clamped || restored) {
                flashClampRing(input);
            }

            const precision = getPrecision(input, val);
            const formatted = val.toFixed(precision);

            if (input.classList.contains('formatted-number')) {
                const parts = formatted.split('.');
                parts[0] = parseInt(parts[0], 10).toLocaleString('en-US');
                input.value = parts.join('.');
            } else {
                input.value = formatted;
            }
            if (restored || clamped) {
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            input.dispatchEvent(new Event('change', { bubbles: true }));
        });
    });
}
