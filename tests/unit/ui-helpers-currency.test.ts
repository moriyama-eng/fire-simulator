// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'fs';
import { convertCurrencyInputs, setupHybridInputs } from '../../src/app/ui-helpers.js';
import { getParamsFromInputs } from '../../src/core/params.js';
import { setLanguage } from '../../src/i18n.js';

const fixtureHtml = readFileSync('tests/fixtures/dom-snippet.html', 'utf-8');

const baseInputs = {
    initialRiskAssetNum: '1.0',
    expectedReturnNum: '10.0',
    volatilityNum: '18.0',
    inflationRateNum: '2.0',
    simYearsNum: '30',
    simPathsNum: '10000',
    cashBufferToggle: true,
    drawdownTriggerNum: '-20.0',
    drawdownReplenishNum: '-5.0',
    replenishPaceNum: '5.0',
    guardrailToggle: false,
    guardrailTriggerNum: '-20.0',
    guardrailReleaseNum: '-15.0',
    guardrailReductionNum: '-20.0',
    inflationModelToggle: false,
    infVolNum: '2.0',
    infArNum: '0.5',
    returnModelSelect: 'log-t',
    simDfToggle: true,
    simDfNum: '4.0',
    seedToggle: false,
    seedNum: '123456',
};

function cashInput(): HTMLInputElement {
    return document.getElementById('initialCashBufferNum') as HTMLInputElement;
}

function expenseInput(): HTMLInputElement {
    return document.getElementById('monthlyExpenseNum') as HTMLInputElement;
}

function paramsFromDisplay() {
    return getParamsFromInputs({
        ...baseInputs,
        initialCashBufferNum: cashInput().value,
        monthlyExpenseNum: expenseInput().value,
    });
}

describe('convertCurrencyInputs', () => {
    afterEach(() => {
        setLanguage('ja');
    });

    beforeEach(() => {
        setLanguage('ja');
        document.body.innerHTML = fixtureHtml;
        const cash = cashInput();
        const expense = expenseInput();
        cash.value = '1000';
        expense.value = '30';
        cash.setAttribute('step', '500');
        expense.setAttribute('step', '5');
        cash.setAttribute('min', '0');
        expense.setAttribute('min', '0');
        cash.setAttribute('max', '10000');
        expense.setAttribute('max', '500');
    });

    it('converts JA man-yen display to EN K-dollar display and scales bounds', () => {
        convertCurrencyInputs('en');
        expect(cashInput().value.replace(/,/g, '')).toBe('100');
        expect(expenseInput().value.replace(/,/g, '')).toBe('3');
        expect(cashInput().getAttribute('step')).toBe('50');
        expect(expenseInput().getAttribute('step')).toBe('0.5');
        expect(cashInput().getAttribute('min')).toBe('0');
        expect(expenseInput().getAttribute('min')).toBe('0');
        expect(cashInput().getAttribute('max')).toBe('1000');
        expect(expenseInput().getAttribute('max')).toBe('50');
    });

    it('converts EN display back to JA man-yen and scales bounds', () => {
        convertCurrencyInputs('en');
        convertCurrencyInputs('ja');
        expect(cashInput().value.replace(/,/g, '')).toBe('1000');
        expect(expenseInput().value.replace(/,/g, '')).toBe('30');
        expect(cashInput().getAttribute('step')).toBe('500');
        expect(expenseInput().getAttribute('step')).toBe('5');
        expect(cashInput().getAttribute('max')).toBe('10000');
        expect(expenseInput().getAttribute('max')).toBe('500');
    });

    it('keeps internal JPY unchanged after a JA to EN to JA round trip', () => {
        setLanguage('ja');
        const yenBefore = paramsFromDisplay();
        convertCurrencyInputs('en');
        setLanguage('en');
        const yenEn = paramsFromDisplay();
        convertCurrencyInputs('ja');
        setLanguage('ja');
        const yenAfter = paramsFromDisplay();
        expect(yenEn.initialCashBuffer).toBe(yenBefore.initialCashBuffer);
        expect(yenEn.monthlyExpense).toBe(yenBefore.monthlyExpense);
        expect(yenAfter.initialCashBuffer).toBe(yenBefore.initialCashBuffer);
        expect(yenAfter.monthlyExpense).toBe(yenBefore.monthlyExpense);
        expect(yenBefore.initialCashBuffer).toBe(10_000_000);
        expect(yenBefore.monthlyExpense).toBe(300_000);
    });

    it('returns without throwing when cash and expense inputs are missing', () => {
        document.body.innerHTML = '';
        expect(() => convertCurrencyInputs('en')).not.toThrow();
        expect(() => convertCurrencyInputs('ja')).not.toThrow();
    });

    it('converts optional postChangeMonthlyExpenseNum in JA <-> EN round trip when present', () => {
        const postInput = document.createElement('input');
        postInput.id = 'postChangeMonthlyExpenseNum';
        postInput.value = '20';
        postInput.setAttribute('step', '5');
        postInput.setAttribute('min', '0');
        postInput.setAttribute('max', '500');
        document.body.appendChild(postInput);

        convertCurrencyInputs('en');
        expect(postInput.value).toBe('2');
        expect(postInput.getAttribute('step')).toBe('0.5');
        expect(postInput.getAttribute('max')).toBe('50');

        convertCurrencyInputs('ja');
        expect(postInput.value).toBe('20');
        expect(postInput.getAttribute('step')).toBe('5');
        expect(postInput.getAttribute('max')).toBe('500');
    });

    it('rounds and clamps data-integer-only="true" inputs on blur and stepper increment', () => {
        document.body.innerHTML = `
            <div class="stepper-value-container">
                <button type="button" class="stepper-btn increment" data-target="expenseChangeYearNum">+</button>
                <input type="number" id="expenseChangeYearNum" min="2" max="30" step="1" value="15.6" data-integer-only="true" class="stepper-input" />
            </div>
        `;
        setupHybridInputs();
        const yrInput = document.getElementById('expenseChangeYearNum') as HTMLInputElement;
        yrInput.dispatchEvent(new Event('blur'));
        expect(yrInput.value).toBe('16');

        // Value 30.6 rounds to 31 then clamps to max 30
        yrInput.value = '30.6';
        yrInput.dispatchEvent(new Event('blur'));
        expect(yrInput.value).toBe('30');

        // Stepper increment at max clamps cleanly at 30
        const incBtn = document.querySelector('.stepper-btn.increment') as HTMLButtonElement;
        incBtn.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        expect(yrInput.value).toBe('30');
    });

    it('preserves high-precision decimals without inserting commas into number inputs or decimal fractions', () => {
        const cash = cashInput();
        const expense = expenseInput();
        const postInput = document.createElement('input');
        postInput.type = 'number';
        postInput.id = 'postChangeMonthlyExpenseNum';
        postInput.setAttribute('step', '5');
        postInput.setAttribute('min', '0');
        postInput.setAttribute('max', '500');
        document.body.appendChild(postInput);

        cash.value = '1,234.567';
        expense.value = '1.234';
        postInput.value = '2.345';

        convertCurrencyInputs('en');
        expect(cash.value).toBe('123.4567');
        expect(expense.value).toBe('0.1234');
        expect(postInput.value).toBe('0.2345');

        convertCurrencyInputs('ja');
        expect(cash.value).toBe('1,234.567');
        expect(expense.value).toBe('1.234');
        expect(postInput.value).toBe('2.345');
    });

    it('is idempotent when called repeatedly with the same target language or invalid language', () => {
        convertCurrencyInputs('ja'); // already JA -> no-op
        expect(cashInput().value.replace(/,/g, '')).toBe('1000');
        expect(expenseInput().value).toBe('30');

        convertCurrencyInputs('en');
        convertCurrencyInputs('en'); // second call -> no-op
        expect(cashInput().value.replace(/,/g, '')).toBe('100');
        expect(expenseInput().value).toBe('3');
        expect(cashInput().getAttribute('max')).toBe('1000');
        expect(expenseInput().getAttribute('max')).toBe('50');

        convertCurrencyInputs('fr'); // unsupported -> no-op
        expect(cashInput().value.replace(/,/g, '')).toBe('100');
    });

    it('restores locale-safe defaults on empty blur, clamps to dynamic max, and dispatches input event for cashBufferToggle sync', () => {
        document.body.innerHTML = `
            <input type="checkbox" id="cashBufferToggle" />
            <div class="stepper-value-container">
                <input type="text" id="initialCashBufferNum" min="0" max="10000" step="500" value="" class="stepper-input formatted-number" />
            </div>
            <div class="stepper-value-container">
                <input type="number" id="expenseChangeYearNum" min="2" max="10" step="1" value="" data-integer-only="true" class="stepper-input" />
            </div>
            <div class="stepper-value-container">
                <input type="number" id="unboundedCustomInput" value="42" class="stepper-input" />
            </div>
        `;
        const cbToggle = document.getElementById('cashBufferToggle') as HTMLInputElement;
        const cbInput = document.getElementById('initialCashBufferNum') as HTMLInputElement;
        const yrInput = document.getElementById('expenseChangeYearNum') as HTMLInputElement;
        const customInput = document.getElementById('unboundedCustomInput') as HTMLInputElement;

        let inputFiredCount = 0;
        cbInput.addEventListener('input', () => {
            inputFiredCount++;
            cbToggle.checked = parseFloat(cbInput.value.replace(/,/g, '')) > 0;
        });

        setupHybridInputs();

        // Empty cash buffer restores to 1,000 in JA and triggers input event to sync toggle ON
        cbInput.dispatchEvent(new Event('blur'));
        expect(cbInput.value).toBe('1,000');
        expect(inputFiredCount).toBe(1);
        expect(cbToggle.checked).toBe(true);

        // Empty expenseChangeYear restores to DEFAULTS (16) then clamps to dynamic max (10)
        yrInput.dispatchEvent(new Event('blur'));
        expect(yrInput.value).toBe('10');

        // Input without min/max attributes is NOT erroneously clamped to 0 (Number(null) === 0 guard)
        customInput.dispatchEvent(new Event('blur'));
        expect(customInput.value).toBe('42');

        // EN mode empty cash buffer restores to 100
        setLanguage('en');
        cbInput.value = '';
        cbInput.dispatchEvent(new Event('blur'));
        expect(cbInput.value).toBe('100');
    });

    it('preserves 2+ decimal places on blur and stepper operations, keeps .0 for step=1.0/5.0, suppresses float noise, and avoids zero-padding on clamp', () => {
        setLanguage('en');
        document.body.innerHTML = `
            <div class="stepper-value-container">
                <button type="button" class="stepper-btn decrement" data-target="monthlyExpenseNum">-</button>
                <input type="number" id="monthlyExpenseNum" min="0" max="50" step="0.5" value="2.55" class="stepper-input" />
                <button type="button" class="stepper-btn increment" data-target="monthlyExpenseNum">+</button>
            </div>
            <div class="stepper-value-container">
                <input type="number" id="postChangeMonthlyExpenseNum" min="0" max="50" step="0.5" value="1.75" class="stepper-input" />
            </div>
            <div class="stepper-value-container">
                <button type="button" class="stepper-btn increment" data-target="initialRiskAssetNum">+</button>
                <input type="number" id="initialRiskAssetNum" min="0" max="100" step="0.1" value="1.25" class="stepper-input" />
            </div>
            <div class="stepper-value-container">
                <button type="button" class="stepper-btn increment" data-target="expectedReturnNum">+</button>
                <input type="number" id="expectedReturnNum" min="-20" max="30" step="1.0" value="10" class="stepper-input" />
            </div>
            <div class="stepper-value-container">
                <input type="number" id="drawdownTriggerNum" min="-90" max="0" step="5.0" value="-20" class="stepper-input" />
            </div>
            <div class="stepper-value-container">
                <button type="button" class="stepper-btn increment" data-target="unboundedStepper">+</button>
                <input type="number" id="unboundedStepper" step="any" value="10" class="stepper-input" />
            </div>
        `;

        setupHybridInputs();

        const exp = document.getElementById('monthlyExpenseNum') as HTMLInputElement;
        const postExp = document.getElementById('postChangeMonthlyExpenseNum') as HTMLInputElement;
        const risk = document.getElementById('initialRiskAssetNum') as HTMLInputElement;
        const ret = document.getElementById('expectedReturnNum') as HTMLInputElement;
        const dd = document.getElementById('drawdownTriggerNum') as HTMLInputElement;
        const unbounded = document.getElementById('unboundedStepper') as HTMLInputElement;

        // 1. Blur preserves 2nd decimal place on step="0.5" and step="0.1"
        exp.dispatchEvent(new Event('blur'));
        postExp.dispatchEvent(new Event('blur'));
        risk.dispatchEvent(new Event('blur'));
        expect(exp.value).toBe('2.55');
        expect(postExp.value).toBe('1.75');
        expect(risk.value).toBe('1.25');

        // 2. step="1.0" and step="5.0" retain .0 display on blur and stepper
        ret.dispatchEvent(new Event('blur'));
        dd.dispatchEvent(new Event('blur'));
        expect(ret.value).toBe('10.0');
        expect(dd.value).toBe('-20.0');
        const retInc = document.querySelector<HTMLButtonElement>('[data-target="expectedReturnNum"].increment')!;
        retInc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(ret.value).toBe('11.0');

        // 3. Stepper +/- preserves 2nd decimal place (2.25 -> 2.75 -> 2.25)
        exp.value = '2.25';
        const expInc = document.querySelector<HTMLButtonElement>('[data-target="monthlyExpenseNum"].increment')!;
        const expDec = document.querySelector<HTMLButtonElement>('[data-target="monthlyExpenseNum"].decrement')!;
        expInc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(exp.value).toBe('2.75');
        expDec.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(exp.value).toBe('2.25');

        // 4. IEEE-754 floating-point noise suppressed (0.2 + 0.1 -> "0.3", 0.14 + 0.1 -> "0.24")
        const riskInc = document.querySelector<HTMLButtonElement>('[data-target="initialRiskAssetNum"].increment')!;
        risk.value = '0.2';
        riskInc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(risk.value).toBe('0.3');
        risk.value = '0.14';
        riskInc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(risk.value).toBe('0.24');

        // 5. Out-of-range decimal (-0.123) clamped to min=0 does NOT zero-pad to "0.000"
        exp.value = '-0.123';
        exp.dispatchEvent(new Event('blur'));
        expect(exp.value).toBe('0.0');

        // 6. Stepper without min/max attributes is NOT erroneously clamped to 0
        const unboundedInc = document.querySelector<HTMLButtonElement>('[data-target="unboundedStepper"].increment')!;
        unboundedInc.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        expect(unbounded.value).toBe('11');
    });
});
