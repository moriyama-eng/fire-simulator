// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
    updateExpenseChangePanel,
    syncExpenseChangeYearBounds,
    flashClampRing,
} from '../../src/app/ui-helpers.js';
import { setLanguage } from '../../src/i18n.js';

function setupExpenseChangeDom(): void {
    document.body.innerHTML = `
        <input type="checkbox" id="expenseChangeToggle" aria-controls="expenseChangePanel" aria-expanded="false" />
        <div id="expenseChangePanel" class="hidden">
            <span id="expenseChangeDeltaBadge"></span>
            <div id="expenseChangeBarBefore" style="width: 50%"></div>
            <div id="expenseChangeBarAfter" style="width: 50%"></div>
            <span id="expenseChangePeriodBefore"></span>
            <span id="expenseChangePeriodAfter"></span>
            <span id="expenseChangeAmountBefore"></span>
            <span id="expenseChangeAmountAfter"></span>
            <p id="expenseChangeSameNote" class="hidden"></p>
            <p id="expenseChangeInflationNote"></p>
        </div>
        <div class="stepper-value-container" id="simYearsContainer">
            <input type="number" id="simYearsNum" min="5" max="60" step="5" value="30" />
        </div>
        <div class="stepper-value-container" id="monthlyContainer">
            <input type="number" id="monthlyExpenseNum" min="0" max="500" step="5" value="30" />
        </div>
        <div class="stepper-value-container" id="changeYearContainer">
            <input type="number" id="expenseChangeYearNum" min="2" max="30" step="1" value="16" />
        </div>
        <div class="stepper-value-container" id="postExpContainer">
            <input type="number" id="postChangeMonthlyExpenseNum" min="0" max="500" step="5" value="20" />
        </div>
        <input type="number" id="inflationRateNum" value="2.0" />
        <input type="checkbox" id="inflationModelToggle" />
    `;
}

describe('updateExpenseChangePanel', () => {
    beforeEach(() => {
        setLanguage('ja');
        setupExpenseChangeDom();
    });

    afterEach(() => {
        setLanguage('ja');
    });

    it('toggles panel visibility and syncs aria-expanded attribute', () => {
        const toggle = document.getElementById('expenseChangeToggle') as HTMLInputElement;
        const panel = document.getElementById('expenseChangePanel')!;

        toggle.checked = false;
        updateExpenseChangePanel();
        expect(panel.classList.contains('hidden')).toBe(true);
        expect(toggle.getAttribute('aria-expanded')).toBe('false');

        toggle.checked = true;
        updateExpenseChangePanel();
        expect(panel.classList.contains('hidden')).toBe(false);
        expect(toggle.getAttribute('aria-expanded')).toBe('true');
    });

    it('renders single-year labels at year 2 and final year, and clamps bar widths to [5%, 95%]', () => {
        const toggle = document.getElementById('expenseChangeToggle') as HTMLInputElement;
        const simYears = document.getElementById('simYearsNum') as HTMLInputElement;
        const changeYear = document.getElementById('expenseChangeYearNum') as HTMLInputElement;
        toggle.checked = true;
        simYears.value = '60';
        changeYear.value = '2';

        updateExpenseChangePanel();
        expect(document.getElementById('expenseChangePeriodBefore')?.textContent).toBe('1年目');
        expect(document.getElementById('expenseChangePeriodAfter')?.textContent).toBe('2〜60年目');
        expect(document.getElementById('expenseChangeBarBefore')?.style.width).toBe('5%');
        expect(document.getElementById('expenseChangeBarAfter')?.style.width).toBe('95%');

        // Final year start in EN
        setLanguage('en');
        simYears.value = '30';
        changeYear.value = '30';
        updateExpenseChangePanel();
        expect(document.getElementById('expenseChangePeriodBefore')?.textContent).toBe('Yr 1–29');
        expect(document.getElementById('expenseChangePeriodAfter')?.textContent).toBe('Yr 30');
        expect(document.getElementById('expenseChangeBarBefore')?.style.width).toBe('95%');
        expect(document.getElementById('expenseChangeBarAfter')?.style.width).toBe('5%');
    });

    it('renders all delta badge branches, same-amount note, inflation note, and EN $0 formatting', () => {
        const toggle = document.getElementById('expenseChangeToggle') as HTMLInputElement;
        const initExp = document.getElementById('monthlyExpenseNum') as HTMLInputElement;
        const postExp = document.getElementById('postChangeMonthlyExpenseNum') as HTMLInputElement;
        const infToggle = document.getElementById('inflationModelToggle') as HTMLInputElement;
        const badge = document.getElementById('expenseChangeDeltaBadge')!;
        const sameNote = document.getElementById('expenseChangeSameNote')!;
        const infNote = document.getElementById('expenseChangeInflationNote')!;
        toggle.checked = true;

        // Decrease (emerald)
        initExp.value = '30';
        postExp.value = '15';
        updateExpenseChangePanel();
        expect(badge.textContent).toBe('-50.0%');
        expect(badge.classList.contains('text-emerald-300')).toBe(true);
        expect(sameNote.classList.contains('hidden')).toBe(true);
        expect(infNote.textContent).toContain('2.0%');

        // Increase (amber) + AR-1 note
        postExp.value = '45';
        infToggle.checked = true;
        updateExpenseChangePanel();
        expect(badge.textContent).toBe('+50.0%');
        expect(badge.classList.contains('text-amber-300')).toBe(true);
        expect(infNote.textContent).toContain('変動インフレ');

        // Same amount (slate + same-amount note visible)
        postExp.value = '30';
        updateExpenseChangePanel();
        expect(badge.textContent).toBe('±0.0%');
        expect(badge.classList.contains('text-slate-300')).toBe(true);
        expect(sameNote.classList.contains('hidden')).toBe(false);

        // Initial 0 -> positive (Starts badge)
        initExp.value = '0';
        postExp.value = '20';
        updateExpenseChangePanel();
        expect(badge.textContent).toBe('取崩し開始');
        expect(badge.classList.contains('text-amber-300')).toBe(true);

        // Both 0 in EN -> ±0.0% and $0 / mo (never $0K)
        setLanguage('en');
        initExp.value = '0';
        postExp.value = '0';
        updateExpenseChangePanel();
        expect(badge.textContent).toBe('±0.0%');
        expect(document.getElementById('expenseChangeAmountBefore')?.textContent).toBe('$0 / mo');
        expect(document.getElementById('expenseChangeAmountAfter')?.textContent).toBe('$0 / mo');
    });
});

describe('syncExpenseChangeYearBounds', () => {
    beforeEach(() => {
        setupExpenseChangeDom();
    });

    it('clamps silently when toggle is OFF or showFeedback is false, and flashes ring only when ON + out-of-range/empty', () => {
        const toggle = document.getElementById('expenseChangeToggle') as HTMLInputElement;
        const simYears = document.getElementById('simYearsNum') as HTMLInputElement;
        const changeYear = document.getElementById('expenseChangeYearNum') as HTMLInputElement;
        const container = document.getElementById('changeYearContainer')!;

        // Toggle OFF: clamps silently without ring
        toggle.checked = false;
        simYears.value = '10';
        changeYear.value = '20';
        expect(syncExpenseChangeYearBounds(true)).toBe(true);
        expect(changeYear.value).toBe('10');
        expect(container.classList.contains('ring-rose-500')).toBe(false);

        // Toggle ON + in-range decimal: rounds silently without ring
        toggle.checked = true;
        simYears.value = '30';
        changeYear.value = '15.4';
        expect(syncExpenseChangeYearBounds(true)).toBe(true);
        expect(changeYear.value).toBe('15');
        expect(container.classList.contains('ring-rose-500')).toBe(false);

        // Toggle ON + out-of-range: clamps and flashes ring
        simYears.value = '12';
        changeYear.value = '25';
        expect(syncExpenseChangeYearBounds(true)).toBe(true);
        expect(changeYear.value).toBe('12');
        expect(container.classList.contains('ring-rose-500')).toBe(true);
    });
});

describe('flashClampRing timer concurrency', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        setupExpenseChangeDom();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('cancels prior timers on rapid consecutive calls so the rose ring stays active for full 500ms after the last call', () => {
        const input = document.getElementById('expenseChangeYearNum') as HTMLInputElement;
        const container = document.getElementById('changeYearContainer')!;

        flashClampRing(input);
        expect(container.classList.contains('ring-rose-500')).toBe(true);

        // Advance 300ms and call again (simulating rapid stepper hold)
        vi.advanceTimersByTime(300);
        flashClampRing(input);

        // At t=550ms (50ms past first timer's 500ms), ring MUST still be present because second call reset it
        vi.advanceTimersByTime(250);
        expect(container.classList.contains('ring-rose-500')).toBe(true);

        // Advance remaining 250ms (500ms after second call) -> ring-rose-500 removed
        vi.advanceTimersByTime(250);
        expect(container.classList.contains('ring-rose-500')).toBe(false);

        // Advance 300ms -> transition/offset classes cleaned up
        vi.advanceTimersByTime(300);
        expect(container.classList.contains('ring-offset-2')).toBe(false);
    });
});
