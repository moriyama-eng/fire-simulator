// @vitest-environment jsdom
import { vi } from 'vitest';

vi.mock('../../src/simulation-engine.js');

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { renderComparisonTab } from '../../src/comparison-ui.js';
import { _resetLangSwitchLockForTest } from '../../src/app/ui-helpers.js';
import { calcAutoDf } from '../../src/core/params.js';
import * as CS from '../../src/comparison-state.js';
import { setLanguage } from '../../src/i18n.js';
import { runSimulation } from '../../src/simulation-engine.js';
import { makeMockScenarioInputs, makeMockSimResult, mockT } from '../helpers/comparison-fixtures.js';
import { waitFor } from '../helpers/async-utils.js';

const runSimulationMock = runSimulation as unknown as ReturnType<typeof vi.fn>;

describe('comparison-ui integration', () => {
    let originalConfirm: typeof window.confirm;
    beforeEach(() => {
        vi.resetAllMocks();
        originalConfirm = window.confirm;
        window.confirm = vi.fn().mockReturnValue(true);
        runSimulationMock.mockResolvedValue(makeMockSimResult());
        CS._resetComparisonStateForTest();
        _resetLangSwitchLockForTest();
        document.body.innerHTML = '<div id="comparisonTableContainer"></div>';
        CS.initScenarios(makeMockScenarioInputs(), mockT);
        renderComparisonTab();
    });
    afterEach(() => {
        window.confirm = originalConfirm;
        _resetLangSwitchLockForTest();
        vi.restoreAllMocks();
    });

    it('Clicking the add scenario button increases the column count', () => {
        expect(CS.getScenarioCount()).toBe(1);
        const addBtn = document.getElementById('addScenarioBtn') as HTMLButtonElement | null;
        addBtn?.click();
        expect(CS.getScenarioCount()).toBe(2);
        renderComparisonTab();
        const headers = document.querySelectorAll('.scenario-header');
        expect(headers.length).toBe(2);
    });

    it('Clicking the delete scenario button decreases the column count', async () => {
        CS.addScenario(makeMockScenarioInputs(), mockT);
        renderComparisonTab();
        expect(CS.getScenarioCount()).toBe(2);
        const deleteBtn = document.querySelector('[data-action="delete"]') as HTMLButtonElement | null;
        deleteBtn?.click();
        await waitFor(() => expect(CS.getScenarioCount()).toBe(1));
    });

    it('does not decrease scenario count when delete confirm is cancelled', () => {
        window.confirm = vi.fn().mockReturnValue(false);
        CS.addScenario(makeMockScenarioInputs(), mockT);
        renderComparisonTab();
        expect(CS.getScenarioCount()).toBe(2);
        const deleteBtn = document.querySelector('[data-action="delete"]') as HTMLButtonElement | null;
        deleteBtn?.click();
        expect(CS.getScenarioCount()).toBe(2);
        expect(window.confirm).toHaveBeenCalled();
    });

    it('The last remaining scenario is not deleted', async () => {
        expect(CS.getScenarioCount()).toBe(1);
        const deleteBtn = document.querySelector('[data-action="delete"]') as HTMLButtonElement | null;
        expect(deleteBtn?.disabled).toBe(true);
        expect(CS.getScenarioCount()).toBe(1);
    });

    it('All results are cleared when common settings change', () => {
        const id = CS.getScenarios()[0]?.id!;
        CS.setScenarioResult(id, { successRate: 95 } as unknown as import('../../src/types/simulation.js').AggregatedMetrics);
        renderComparisonTab();
        const seedInput = document.getElementById('commonSeedInput') as HTMLInputElement | null;
        if (seedInput) {
            seedInput.value = '99999';
            seedInput.dispatchEvent(new Event('change'));
        }
        // Second cell in the row following data-section="output-header" (result of the first scenario)
        const resultCell = document.querySelector('tbody tr[data-section="output-header"] ~ tr td:nth-child(2)');
        expect(resultCell?.textContent?.trim()).toBe('');
    });

    it('The initial_cash_buffer input is disabled when CB is OFF', () => {
        const scenario = CS.getScenarios()[0]!;
        CS.updateScenarioInput(scenario.id, 'cashBufferEnabled', false);
        renderComparisonTab();
        const input = document.querySelector('input[data-field="initialCashBuffer"]') as HTMLInputElement | null;
        expect(input?.disabled).toBe(true);
    });

    it('The guardrail_trigger input is disabled when GR is OFF', () => {
        const scenario = CS.getScenarios()[0]!;
        CS.updateScenarioInput(scenario.id, 'guardrailEnabled', false);
        renderComparisonTab();
        const input = document.querySelector('input[data-field="guardrailTrigger"]') as HTMLInputElement | null;
        expect(input?.disabled).toBe(true);
    });

    it('Column order changes with left/right move buttons', () => {
        CS.addScenario(makeMockScenarioInputs(), mockT);
        CS.addScenario(makeMockScenarioInputs(), mockT);
        renderComparisonTab();
        const originalIds = CS.getScenarios().map(s => s.id);
        const moveRightBtn = document.querySelector('[data-action="move-right"]') as HTMLButtonElement | null;
        moveRightBtn?.click();
        const newIds = CS.getScenarios().map(s => s.id);
        expect(newIds[0]).toBe(originalIds[1]);
        expect(newIds[1]).toBe(originalIds[0]);
    });

    it('State does not become NaN and simulation can run even after changing the select box (volatility model)', async () => {
        const scenario = CS.getScenarios()[0]!;
        expect(scenario.inputs.returnModel).toBe('log-t');
        const select = document.querySelector(`select[data-id="${scenario.id}"][data-field="returnModel"]`) as HTMLSelectElement | null;
        if (select) {
            select.value = 'log-normal';
            select.dispatchEvent(new Event('change'));
        }
        const updatedScenario = CS.getScenarios()[0]!;
        expect(updatedScenario.inputs.returnModel).toBe('log-normal');
        expect(typeof updatedScenario.inputs.returnModel).toBe('string');

        const runBtn = document.getElementById('runAllBtn') as HTMLButtonElement | null;
        runBtn?.click();
        await vi.waitFor(() => {
            expect(CS.getScenarios()[0]?.result).not.toBeNull();
        });
        expect(Number.isFinite(CS.getScenarios()[0]?.result?.successRate)).toBe(true);
    });

    it('When the toggle is in random mode and "Run All" is clicked, the seed input value is immediately updated to the random seed value', async () => {
        const seedToggle = document.getElementById('commonSeedToggle') as HTMLInputElement | null;
        const seedInput = document.getElementById('commonSeedInput') as HTMLInputElement | null;
        
        // Initial state is random (checked === true)
        expect(seedToggle?.checked).toBe(true);
        const oldSeed = seedInput?.value;
        
        const runBtn = document.getElementById('runAllBtn') as HTMLButtonElement | null;
        runBtn?.click();
        
        // The seed input value is updated immediately after execution
        expect(seedInput?.value).not.toBe(oldSeed);
        expect(seedInput?.value).toBe(CS.getCommonSeed().toString());
    });

    it('does not leak orphaned .tooltip-text nodes across repeated renderComparisonTab() calls', () => {
        renderComparisonTab();
        const firstCount = document.querySelectorAll('#tooltip-container .tooltip-text').length;
        expect(firstCount).toBeGreaterThan(0);

        renderComparisonTab();
        renderComparisonTab();
        const afterCount = document.querySelectorAll('#tooltip-container .tooltip-text').length;
        expect(afterCount).toBe(firstCount);
    });

    it('escapes HTML in scenario error messages rendered in comparison table', () => {
        const scenario = CS.getScenarios()[0]!;
        CS.setScenarioError(scenario.id, '<img src=x onerror=alert(1)>');
        renderComparisonTab();
        const container = document.getElementById('comparisonTableContainer');
        expect(container?.querySelector('img')).toBeNull();
        expect(container?.textContent).toContain('<img src=x onerror=alert(1)>');
    });

    it('syncs per-column expenseChangeYear max on simYears extend/shorten and applies clamp-feedback only when enabled', () => {
        const scenario = CS.getScenarios()[0]!;
        CS.updateScenarioInput(scenario.id, 'expenseChangeEnabled', true);
        CS.updateScenarioInput(scenario.id, 'expenseChangeYear', 20);
        renderComparisonTab();

        const container = document.getElementById('comparisonTableContainer')!;
        const simYearsInput = container.querySelector<HTMLInputElement>(`input[data-id="${scenario.id}"][data-field="simYears"]`)!;
        const changeYearInput = container.querySelector<HTMLInputElement>(`input[data-id="${scenario.id}"][data-field="expenseChangeYear"]`)!;
        expect(changeYearInput.getAttribute('max')).toBe('30');

        // Extend simYears 30 -> 50: max must update to 50 even without clamping expenseChangeYear
        simYearsInput.value = '50';
        simYearsInput.dispatchEvent(new Event('change', { bubbles: true }));
        expect(changeYearInput.getAttribute('max')).toBe('50');

        // Shorten simYears 50 -> 15: expenseChangeYear (20) must clamp to 15 and receive .clamp-feedback after re-render
        simYearsInput.value = '15';
        simYearsInput.dispatchEvent(new Event('change', { bubbles: true }));
        const updatedScenario = CS.getScenarios()[0]!;
        expect(updatedScenario.inputs.expenseChangeYear).toBe(15);
        const refreshedChangeYear = container.querySelector<HTMLInputElement>(`input[data-id="${scenario.id}"][data-field="expenseChangeYear"]`)!;
        expect(refreshedChangeYear.getAttribute('max')).toBe('15');
        expect(refreshedChangeYear.value).toBe('15');
        expect(refreshedChangeYear.classList.contains('clamp-feedback')).toBe(true);
    });

    it('clamps hidden expenseChangeYear without applying clamp-feedback when expenseChangeEnabled is false', () => {
        const scenario = CS.getScenarios()[0]!;
        CS.updateScenarioInput(scenario.id, 'expenseChangeEnabled', false);
        CS.updateScenarioInput(scenario.id, 'expenseChangeYear', 20);
        renderComparisonTab();

        const container = document.getElementById('comparisonTableContainer')!;
        const simYearsInput = container.querySelector<HTMLInputElement>(`input[data-id="${scenario.id}"][data-field="simYears"]`)!;
        simYearsInput.value = '10';
        simYearsInput.dispatchEvent(new Event('change', { bubbles: true }));

        expect(CS.getScenarios()[0]!.inputs.expenseChangeYear).toBe(10);
        const refreshedChangeYear = container.querySelector<HTMLInputElement>(`input[data-id="${scenario.id}"][data-field="expenseChangeYear"]`)!;
        expect(refreshedChangeYear.disabled).toBe(true);
        expect(refreshedChangeYear.classList.contains('clamp-feedback')).toBe(false);
    });

    it('renders "Change from (Year)" without trailing unit in EN mode and preserves JA "変更開始 / 年目から"', () => {
        const scenario = CS.getScenarios()[0]!;
        CS.updateScenarioInput(scenario.id, 'expenseChangeEnabled', true);

        setLanguage('ja');
        renderComparisonTab();
        const jaInput = document.querySelector<HTMLInputElement>(`input[data-field="expenseChangeYear"]`)!;
        const jaRow = jaInput.closest('tr')!;
        expect(jaRow.querySelector('td')?.textContent).toContain('変更開始');
        expect(jaInput.parentElement?.textContent).toContain('年目から');

        setLanguage('en');
        renderComparisonTab();
        const enInput = document.querySelector<HTMLInputElement>(`input[data-field="expenseChangeYear"]`)!;
        const enRow = enInput.closest('tr')!;
        expect(enRow.querySelector('td')?.textContent).toContain('Change from (Year)');
        expect(enInput.parentElement?.querySelector('span')).toBeNull();

        setLanguage('ja');
    });

    it('updates auto t_df_manual display cell immediately when volatility changes in log-t + auto mode', () => {
        const scenario = CS.getScenarios()[0]!;
        CS.updateScenarioInput(scenario.id, 'returnModel', 'log-t');
        CS.updateScenarioInput(scenario.id, 'tDfMode', 'auto');
        CS.updateScenarioInput(scenario.id, 'volatility', 18.0);
        renderComparisonTab();

        const container = document.getElementById('comparisonTableContainer')!;
        const volInput = container.querySelector<HTMLInputElement>(`input[data-id="${scenario.id}"][data-field="volatility"]`)!;
        const dfInput = container.querySelector<HTMLInputElement>(`input[data-id="${scenario.id}"][data-field="tDfManual"]`)!;
        expect(dfInput.value).toBe(calcAutoDf(18.0).toFixed(1));

        volInput.value = '25';
        volInput.dispatchEvent(new Event('change', { bubbles: true }));
        expect(dfInput.value).toBe(calcAutoDf(25).toFixed(1));
    });

    it('does not overwrite t_df_manual when volatility changes in manual mode or log-normal mode', () => {
        const scenario = CS.getScenarios()[0]!;
        CS.updateScenarioInput(scenario.id, 'returnModel', 'log-t');
        CS.updateScenarioInput(scenario.id, 'tDfMode', 'manual');
        CS.updateScenarioInput(scenario.id, 'tDfManual', 6.5);
        renderComparisonTab();

        const container = document.getElementById('comparisonTableContainer')!;
        const volInput = container.querySelector<HTMLInputElement>(`input[data-id="${scenario.id}"][data-field="volatility"]`)!;
        const dfInput = container.querySelector<HTMLInputElement>(`input[data-id="${scenario.id}"][data-field="tDfManual"]`)!;
        volInput.value = '25';
        volInput.dispatchEvent(new Event('change', { bubbles: true }));
        expect(dfInput.value).toBe('6.5');
    });

    it('disables #commonSeedToggle and applies disabled visual classes to its label while running', () => {
        CS.setIsRunning(true);
        renderComparisonTab();
        const runningToggle = document.getElementById('commonSeedToggle') as HTMLInputElement;
        const runningLabel = runningToggle.closest('label')!;
        expect(runningToggle.disabled).toBe(true);
        expect(runningLabel.className).toContain('opacity-50');
        expect(runningLabel.className).toContain('cursor-not-allowed');
        expect(runningLabel.className).not.toContain('cursor-pointer');

        CS.setIsRunning(false);
        renderComparisonTab();
        const idleToggle = document.getElementById('commonSeedToggle') as HTMLInputElement;
        const idleLabel = idleToggle.closest('label')!;
        expect(idleToggle.disabled).toBe(false);
        expect(idleLabel.className).toContain('cursor-pointer');
        expect(idleLabel.className).not.toContain('cursor-not-allowed');
    });

    it('applies unified disabled visual classes to inline checkbox toggle labels, #commonPathsInput, #addScenarioBtn, and .drag-handle while running', () => {
        const inlineToggleFields = ['expenseChangeEnabled', 'cashBufferEnabled', 'guardrailEnabled'];

        CS.setIsRunning(true);
        renderComparisonTab();

        for (const field of inlineToggleFields) {
            const input = document.querySelector<HTMLInputElement>(`input.scenario-checkbox[data-field="${field}"]`)!;
            const label = input.closest('label')!;
            expect(input.disabled).toBe(true);
            expect(label.className).toContain('opacity-50');
            expect(label.className).toContain('cursor-not-allowed');
            expect(label.className).not.toContain('cursor-pointer');
        }

        const pathsInput = document.getElementById('commonPathsInput') as HTMLInputElement;
        const addBtn = document.getElementById('addScenarioBtn') as HTMLButtonElement;
        const dragHandle = document.querySelector<HTMLElement>('.drag-handle')!;
        expect(pathsInput.disabled).toBe(true);
        expect(pathsInput.className).toContain('disabled:opacity-50');
        expect(pathsInput.className).toContain('disabled:cursor-not-allowed');
        expect(addBtn.disabled).toBe(true);
        expect(addBtn.className).toContain('disabled:opacity-50');
        expect(addBtn.className).toContain('disabled:cursor-not-allowed');
        expect(dragHandle.className).toContain('opacity-50');
        expect(dragHandle.className).toContain('cursor-not-allowed');
        expect(dragHandle.className).not.toContain('cursor-grab');

        CS.setIsRunning(false);
        renderComparisonTab();

        for (const field of inlineToggleFields) {
            const input = document.querySelector<HTMLInputElement>(`input.scenario-checkbox[data-field="${field}"]`)!;
            const label = input.closest('label')!;
            expect(input.disabled).toBe(false);
            expect(label.className).toContain('cursor-pointer');
            expect(label.className).not.toContain('cursor-not-allowed');
        }

        const idleDragHandle = document.querySelector<HTMLElement>('.drag-handle')!;
        expect(idleDragHandle.className).toContain('cursor-grab');
        expect(idleDragHandle.className).not.toContain('cursor-not-allowed');
    });
});
