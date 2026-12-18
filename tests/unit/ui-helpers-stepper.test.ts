// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { setLanguage } from '../../src/i18n.js';
import { updateDfPanel, setupHybridInputs } from '../../src/app/ui-helpers.js';

describe('ui-helpers updateDfPanel and hybrid stepper guards', () => {
    beforeEach(() => {
        setLanguage('ja');
        document.body.innerHTML = '';
    });

    afterEach(() => {
        setLanguage('ja');
        document.body.innerHTML = '';
    });

    it('displays calcAutoDf(0) = 30.0 in updateDfPanel when volatility is 0 or negative, and falls back to default on invalid input', () => {
        document.body.innerHTML = `
            <input type="checkbox" id="simDfToggle" checked>
            <div id="dfAutoDisplayWrapper"></div>
            <div id="dfManualWrapper"></div>
            <input type="number" id="volatilityNum" value="0">
        `;

        updateDfPanel();
        expect(document.getElementById('autoDfDisplay')?.textContent).toBe('30.0');

        const volInput = document.getElementById('volatilityNum') as HTMLInputElement;
        volInput.value = '-5';
        updateDfPanel();
        expect(document.getElementById('autoDfDisplay')?.textContent).toBe('30.0');

        volInput.value = '';
        updateDfPanel();
        expect(document.getElementById('autoDfDisplay')?.textContent).toBe('4.2');

        volInput.value = 'abc';
        updateDfPanel();
        expect(document.getElementById('autoDfDisplay')?.textContent).toBe('4.2');
    });

    it('restores default and applies +/-step without writing NaN when stepper buttons are clicked on empty, whitespace, or invalid input', () => {
        document.body.innerHTML = `
            <button type="button" class="stepper-btn decrement" data-target="simPathsNum">-</button>
            <div class="stepper-value-container">
                <input type="text" id="simPathsNum" min="5000" max="50000" step="5000" value="abc" data-integer-only="true" class="stepper-input formatted-number">
            </div>
            <button type="button" class="stepper-btn increment" data-target="simPathsNum">+</button>

            <button type="button" class="stepper-btn decrement" data-target="initialCashBufferNum">-</button>
            <div class="stepper-value-container">
                <input type="text" id="initialCashBufferNum" min="0" max="10000" step="500" value="" class="stepper-input formatted-number">
            </div>
            <button type="button" class="stepper-btn increment" data-target="initialCashBufferNum">+</button>
        `;
        setupHybridInputs();

        const pathsInput = document.getElementById('simPathsNum') as HTMLInputElement;
        const pathsInc = document.querySelector<HTMLButtonElement>('.increment[data-target="simPathsNum"]')!;
        const pathsDec = document.querySelector<HTMLButtonElement>('.decrement[data-target="simPathsNum"]')!;

        // Invalid text "abc" -> restores DEFAULTS.simPathsNum (10000) + 5000 = 15,000
        pathsInc.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true }));
        pathsInc.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        expect(pathsInput.value).toBe('15,000');

        // Empty / whitespace -> restores DEFAULTS.simPathsNum (10000) - 5000 = 5,000
        pathsInput.value = '   ';
        pathsDec.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true }));
        pathsDec.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        expect(pathsInput.value).toBe('5,000');

        // Currency field in EN mode: DEFAULTS.initialCashBufferNum (1000) / 10 = 100, step=50 -> 150
        setLanguage('en');
        const cashInput = document.getElementById('initialCashBufferNum') as HTMLInputElement;
        cashInput.setAttribute('step', '50');
        cashInput.setAttribute('max', '1000');
        cashInput.value = '';
        const cashInc = document.querySelector<HTMLButtonElement>('.increment[data-target="initialCashBufferNum"]')!;
        cashInc.dispatchEvent(new MouseEvent('mousedown', { button: 0, bubbles: true }));
        cashInc.dispatchEvent(new MouseEvent('mouseup', { bubbles: true }));
        expect(cashInput.value).toBe('150');
        expect(cashInput.value).not.toContain('NaN');
    });

    it('rounds decimal values to integers on blur for data-integer-only fields (#simYearsNum, #simPathsNum)', () => {
        document.body.innerHTML = `
            <div class="stepper-value-container">
                <input type="number" id="simYearsNum" min="5" max="60" step="5" value="15.7" data-integer-only="true" class="stepper-input">
            </div>
            <div class="stepper-value-container">
                <input type="text" id="simPathsNum" min="5000" max="50000" step="5000" value="10000.5" data-integer-only="true" class="stepper-input formatted-number">
            </div>
        `;
        setupHybridInputs();

        const yearsInput = document.getElementById('simYearsNum') as HTMLInputElement;
        yearsInput.dispatchEvent(new Event('blur'));
        expect(yearsInput.value).toBe('16');

        const pathsInput = document.getElementById('simPathsNum') as HTMLInputElement;
        pathsInput.dispatchEvent(new Event('blur'));
        expect(pathsInput.value).toBe('10,001');
    });
});
