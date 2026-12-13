// ====================================================================
// src/app/ui-helpers.ts
// UI helper functions
// Dependencies: i18n.ts, core/params.ts only (does not reference state.ts)
// ====================================================================

import { t, getLanguage } from '../i18n.js';
import { calcAutoDf, clampRange, safeNumber, DEFAULTS } from '../core/params.js';

/**
 * Triggers the standard 0.5-second rose clamp ring feedback on a stepper input.
 */
export function flashClampRing(input: HTMLInputElement): void {
    const container = input.closest('.stepper-value-container');
    if (container) {
        container.classList.add('ring-2', 'ring-rose-500', 'ring-offset-2', 'ring-offset-slate-900', 'transition-all', 'duration-300');
        setTimeout(() => {
            container.classList.remove('ring-2', 'ring-rose-500');
            setTimeout(() => container.classList.remove('ring-offset-2', 'ring-offset-slate-900', 'transition-all', 'duration-300'), 300);
        }, 500);
    } else {
        input.classList.add('ring-2', 'ring-rose-500');
        setTimeout(() => input.classList.remove('ring-2', 'ring-rose-500'), 500);
    }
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
            const vol = parseFloat(volatilityInput.value) || 18.0;
            const dfVal = calcAutoDf(vol).toFixed(1);
            const wrappedDf = '<span id="autoDfDisplay" class="font-bold text-indigo-300">' + dfVal + '</span>';
            dfAutoDisplayWrapper.innerHTML = t('market.dfAutoDisplay', [wrappedDf]);
        }
    }
}

/**
 * Converts the values of cash buffer and monthly withdrawal amount according to the language.
 * @param targetLang - 'ja' or 'en'
 */
export function convertCurrencyInputs(targetLang: string): void {
    const cashInput = document.getElementById('initialCashBufferNum') as HTMLInputElement | null;
    const expenseInput = document.getElementById('monthlyExpenseNum') as HTMLInputElement | null;
    if (!cashInput || !expenseInput) return;

    // Get the current values (remove commas)
    let cashVal = parseFloat(cashInput.value.replace(/,/g, ''));
    let expenseVal = parseFloat(expenseInput.value.replace(/,/g, ''));
    if (isNaN(cashVal)) cashVal = 0;
    if (isNaN(expenseVal)) expenseVal = 0;

    // Get step, min, max
    let cashStep = parseFloat(cashInput.getAttribute('step') || '500');
    let expenseStep = parseFloat(expenseInput.getAttribute('step') || '5');
    let cashMin = parseFloat(cashInput.getAttribute('min') || '0');
    let expenseMin = parseFloat(expenseInput.getAttribute('min') || '0');
    let cashMax = parseFloat(cashInput.getAttribute('max') || '10000');
    let expenseMax = parseFloat(expenseInput.getAttribute('max') || '500');

    if (targetLang === 'en') {
        // Japanese -> English (10,000 yen -> dollar, /10)
        cashVal = cashVal / 10;
        expenseVal = expenseVal / 10;
        cashStep = cashStep / 10;
        expenseStep = expenseStep / 10;
        cashMin = cashMin / 10;
        expenseMin = expenseMin / 10;
        cashMax = cashMax / 10;
        expenseMax = expenseMax / 10;
    } else {
        // English -> Japanese (dollar -> 10,000 yen, *10)
        cashVal = cashVal * 10;
        expenseVal = expenseVal * 10;
        cashStep = cashStep * 10;
        expenseStep = expenseStep * 10;
        cashMin = cashMin * 10;
        expenseMin = expenseMin * 10;
        cashMax = cashMax * 10;
        expenseMax = expenseMax * 10;
    }

    // Display format (no decimal if integer, otherwise display up to 10 digits removing trailing zeros)
    const formatNum = (val: number): string => {
        if (Number.isInteger(val)) return val.toString();
        return val.toFixed(10).replace(/\.?0+$/, '');
    };

    cashInput.value = formatNum(cashVal).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    expenseInput.value = formatNum(expenseVal).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    // Update attributes
    cashInput.setAttribute('step', cashStep.toString());
    expenseInput.setAttribute('step', expenseStep.toString());
    cashInput.setAttribute('min', cashMin.toString());
    expenseInput.setAttribute('min', expenseMin.toString());
    cashInput.setAttribute('max', cashMax.toString());
    expenseInput.setAttribute('max', expenseMax.toString());

    // Fire change event (to update dirty state)
    cashInput.dispatchEvent(new Event('input', { bubbles: true }));
    expenseInput.dispatchEvent(new Event('input', { bubbles: true }));

    // Optional post-change monthly withdrawal input (safe when absent in minimal DOM fixtures)
    const postExpenseInput = document.getElementById('postChangeMonthlyExpenseNum') as HTMLInputElement | null;
    if (postExpenseInput) {
        let postVal = parseFloat(postExpenseInput.value.replace(/,/g, ''));
        if (isNaN(postVal)) postVal = 0;
        let postStep = parseFloat(postExpenseInput.getAttribute('step') || '5');
        let postMin = parseFloat(postExpenseInput.getAttribute('min') || '0');
        let postMax = parseFloat(postExpenseInput.getAttribute('max') || '500');

        if (targetLang === 'en') {
            postVal = postVal / 10;
            postStep = postStep / 10;
            postMin = postMin / 10;
            postMax = postMax / 10;
        } else {
            postVal = postVal * 10;
            postStep = postStep * 10;
            postMin = postMin * 10;
            postMax = postMax * 10;
        }

        postExpenseInput.value = formatNum(postVal).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        postExpenseInput.setAttribute('step', postStep.toString());
        postExpenseInput.setAttribute('min', postMin.toString());
        postExpenseInput.setAttribute('max', postMax.toString());
        postExpenseInput.dispatchEvent(new Event('input', { bubbles: true }));
    }
}

/**
 * Synchronizes expenseChangeYearNum max attribute and clamps its value when simYears changes.
 * Fires the 0.5s rose clamp ring only when showFeedback is true AND the scheduled change panel is visible (ON).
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

    const rawYear = safeNumber(changeYearInput.value, DEFAULTS.expenseChangeYear);
    const roundedYear = Math.round(rawYear);
    const clampedYear = clampRange(roundedYear, 2, newMax);
    const changed = clampedYear !== rawYear || changeYearInput.value.trim() === '';
    if (changed) {
        changeYearInput.value = String(clampedYear);
        changeYearInput.dispatchEvent(new Event('input', { bubbles: true }));
        const toggle = document.getElementById('expenseChangeToggle') as HTMLInputElement | null;
        if (showFeedback && toggle?.checked) {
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
        if (isJa) {
            return val.toLocaleString('ja-JP', { maximumFractionDigits: 1 }) + t('unit.man');
        }
        return '$' + val.toLocaleString('en-US', { maximumFractionDigits: 1 }) + 'K';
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

        // Move the tooltip body to the dedicated area directly under body (only if not already moved)
        if (tooltip.parentElement !== tooltipContainer) {
            tooltipContainer.appendChild(tooltip);
        }

        // Remove existing listeners before re-setting (prevents duplicates)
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

    // Determine the number of decimal places to display based on the attributes of each input field
    function getPrecision(input: HTMLInputElement): number {
        if (input.dataset.integerOnly === 'true') {
            return 0;
        }
        const stepAttr = input.getAttribute('step') || "1";
        // Use the real-time display value (remove commas)
        const currentValue = (input.value || "0").replace(/,/g, '');

        if (stepAttr.includes('.')) {
            return stepAttr.split('.')[1].length;
        }
        if (currentValue.includes('.')) {
            return currentValue.split('.')[1].length;
        }
        return 0;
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

            let val = Number(input.value.replace(/,/g, ''));
            const step = Number(input.getAttribute('step')) || 1;
            const min = Number(input.getAttribute('min'));
            const max = Number(input.getAttribute('max'));
            const isIncrement = btn.classList.contains('increment');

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
            if (val < min) { val = min; clamped = true; }
            if (val > max) { val = max; clamped = true; }

            if (clamped) {
                flashClampRing(input);
            }

            // Prevent floating point rounding errors while maintaining the number of decimal places based on HTML attributes
            const precision = getPrecision(input);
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
            // Notify via custom event because markInputChanged is defined in actions.ts
            input.dispatchEvent(new Event('change', { bubbles: true }));
        };

        // Register mouse touch events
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

    // Add validation (clamp to within range) when each input field loses focus
    document.querySelectorAll<HTMLInputElement>('.stepper-input').forEach(input => {
        input.addEventListener('blur', () => {
            let val = Number(input.value.replace(/,/g, ''));
            if (!Number.isFinite(val)) {
                val = Number(input.getAttribute('min')) || 0;
            }
            if (input.dataset.integerOnly === 'true') {
                val = Math.round(val);
            }
            const min = Number(input.getAttribute('min'));
            const max = Number(input.getAttribute('max'));

            let clamped = false;
            if (val < min) { val = min; clamped = true; }
            if (val > max) { val = max; clamped = true; }

            if (clamped) {
                flashClampRing(input);
            }

            const precision = getPrecision(input);
            const formatted = val.toFixed(precision);

            if (input.classList.contains('formatted-number')) {
                const parts = formatted.split('.');
                parts[0] = parseInt(parts[0], 10).toLocaleString('en-US');
                input.value = parts.join('.');
            } else {
                input.value = formatted;
            }
            input.dispatchEvent(new Event('change', { bubbles: true }));
        });
    });
}
