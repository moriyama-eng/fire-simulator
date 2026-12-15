// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'fs';
import { runSimulation } from '../../src/simulation-engine.js';
import { setLastSimResult, setIsRunning } from '../../src/app/state.js';
import { runMain } from '../../src/app/actions.js';
import { getLanguage, setLanguage } from '../../src/i18n.js';
import * as AS from '../../src/analysis-state.js';
import * as CS from '../../src/comparison-state.js';
import { markResultClean } from '../../src/core/state.js';
import type { AggregatedMetrics } from '../../src/types/simulation.js';

vi.mock('../../src/core/url.js', async () => {
    const actual = await vi.importActual<typeof import('../../src/core/url.js')>('../../src/core/url.js');
    return {
        ...actual,
        applyQueryParams: vi.fn(),
    };
});

vi.mock('../../src/analysis-ui.js', () => ({
    renderAnalysisTab: vi.fn(),
    setupAnalysisEventDelegation: vi.fn(),
    _resetDelegationForTest: vi.fn(),
}));

vi.mock('../../src/comparison-ui.js', () => ({
    renderComparisonTab: vi.fn(),
    initComparisonTab: vi.fn(),
    openCompareTab: vi.fn(),
}));

vi.mock('../../src/simulation-engine.js');

vi.mock('../../src/app/charts.js', () => ({
    renderAssetChart: vi.fn(),
    onScaleToggle: vi.fn(),
    applyDownsideFocus: vi.fn(),
    renderCashChart: vi.fn(),
    renderDdCdfChart: vi.fn(),
    renderUwCdfChart: vi.fn(),
    renderBelowInitCdfChart: vi.fn(),
    renderConsecutiveSellCdfChart: vi.fn(),
}));

const domSnippet = readFileSync('tests/fixtures/dom-snippet.html', 'utf-8');
document.body.innerHTML = `
    <div class="lang-switcher">
        <button type="button" class="lang-btn" data-lang="ja">日本語</button>
        <button type="button" class="lang-btn" data-lang="en">English</button>
    </div>
    <div id="simulationTab">
        ${domSnippet}
        <input type="number" id="postChangeMonthlyExpenseNum" min="0" max="500" step="5" value="20">
        <div id="tDistParams"></div>
        <div id="guardrailParams"></div>
        <div id="cashBufferParams"></div>
        <div id="seedInputWrapper"></div>
        <div id="arModelParams"></div>
        <input type="checkbox" id="logScaleToggle">
        <input type="checkbox" id="downsideFocusAsset">
        <input type="checkbox" id="downsideFocusCash">
    </div>
    <div id="analysisTab">
        <div id="card1Summary"></div>
        <button id="simTabBtn"></button>
    </div>
`;

await import('../../src/app.js');
document.dispatchEvent(new Event('DOMContentLoaded'));

const runSimulationMock = runSimulation as unknown as ReturnType<typeof vi.fn>;

function plantResult(): void {
    runSimulationMock.mockResolvedValue({});
    setLastSimResult({
        successRate: 90,
        finalMedian: 100_000_000,
        targetAssetMaintainRate: 80,
        modelType: 'log-normal',
        usedDf: 4,
        usedSeed: 1,
    } as unknown as AggregatedMetrics);
    markResultClean();
}

describe('init dirty wiring', () => {
    it('does not mark dirty when display-control toggles change', () => {
        plantResult();
        const shareBtn = document.getElementById('shareXBtn') as HTMLButtonElement | null;
        expect(shareBtn?.disabled).toBe(false);
        for (const id of ['logScaleToggle', 'downsideFocusAsset', 'downsideFocusCash']) {
            document.getElementById(id)?.dispatchEvent(new Event('change', { bubbles: true }));
            expect(shareBtn?.disabled).toBe(false);
        }
    });

    it('marks simulation-tab input change dirty when a result already exists', () => {
        plantResult();
        const shareBtn = document.getElementById('shareXBtn') as HTMLButtonElement | null;
        expect(shareBtn?.disabled).toBe(false);

        const input = document.getElementById('expectedReturnNum');
        input?.dispatchEvent(new Event('change', { bubbles: true }));
        expect(shareBtn?.disabled).toBe(true);
    });

    it('prevents 10x / 0.1x currency input corruption on repeated clicks of the active language button', async () => {
        const jaBtn = document.querySelector<HTMLButtonElement>('.lang-btn[data-lang="ja"]')!;
        const enBtn = document.querySelector<HTMLButtonElement>('.lang-btn[data-lang="en"]')!;
        const cash = document.getElementById('initialCashBufferNum') as HTMLInputElement;
        const expense = document.getElementById('monthlyExpenseNum') as HTMLInputElement;
        const postExp = document.getElementById('postChangeMonthlyExpenseNum') as HTMLInputElement;
        cash.setAttribute('min', '0');
        cash.setAttribute('max', '10000');
        cash.setAttribute('step', '500');
        expense.setAttribute('min', '0');
        expense.setAttribute('max', '500');
        expense.setAttribute('step', '5');

        const settleAsync = async (): Promise<void> => {
            await Promise.resolve();
            await new Promise(r => setTimeout(r, 30));
        };

        // Ensure JA starting state
        jaBtn.click();
        await settleAsync();
        expect(cash.value.replace(/,/g, '')).toBe('1000');
        expect(expense.value).toBe('30');
        expect(postExp.value).toBe('20');

        // Repeated clicks on active JA button must NOT 10x values or bounds
        jaBtn.click();
        jaBtn.click();
        await settleAsync();
        expect(cash.value.replace(/,/g, '')).toBe('1000');
        expect(expense.value).toBe('30');
        expect(postExp.value).toBe('20');
        expect(expense.getAttribute('max')).toBe('500');
        expect(expense.getAttribute('step')).toBe('5');

        // Switch to EN once -> divides by 10 (wait deterministically for dynamic import in languageChanged listener)
        enBtn.click();
        await vi.waitFor(() => {
            expect(cash.value.replace(/,/g, '')).toBe('100');
            expect(expense.value).toBe('3');
            expect(postExp.value).toBe('2');
            expect(expense.getAttribute('max')).toBe('50');
            expect(expense.getAttribute('step')).toBe('0.5');
        });

        // Repeated clicks on active EN button must NOT 0.1x values or bounds
        enBtn.click();
        enBtn.click();
        await settleAsync();
        expect(cash.value.replace(/,/g, '')).toBe('100');
        expect(expense.value).toBe('3');
        expect(postExp.value).toBe('2');
        expect(expense.getAttribute('max')).toBe('50');
        expect(expense.getAttribute('step')).toBe('0.5');

        // Restore JA for subsequent tests
        jaBtn.click();
        await vi.waitFor(() => {
            expect(cash.value.replace(/,/g, '')).toBe('1000');
            expect(expense.value).toBe('30');
            expect(postExp.value).toBe('20');
        });
    });

    it('blocks language switching while main, analysis, or comparison simulation is running and recovers cleanly afterwards', async () => {
        const jaBtn = document.querySelector<HTMLButtonElement>('.lang-btn[data-lang="ja"]')!;
        const enBtn = document.querySelector<HTMLButtonElement>('.lang-btn[data-lang="en"]')!;
        const cash = document.getElementById('initialCashBufferNum') as HTMLInputElement;
        const expense = document.getElementById('monthlyExpenseNum') as HTMLInputElement;
        const postExp = document.getElementById('postChangeMonthlyExpenseNum') as HTMLInputElement;

        // Reset to clean JA baseline
        setIsRunning(false);
        AS.setRunning(false);
        CS.setIsRunning(false);
        setLanguage('ja');
        cash.value = '1000';
        cash.dataset.currencyLang = 'ja';
        expense.value = '30';
        expense.dataset.currencyLang = 'ja';
        postExp.value = '20';
        postExp.dataset.currencyLang = 'ja';

        // 1. Main simulation running -> click EN must be completely ignored (no split-brain)
        setIsRunning(true);
        enBtn.click();
        expect(getLanguage()).toBe('ja');
        expect(document.documentElement.lang).toBe('ja');
        expect(localStorage.getItem('lang')).toBe('ja');
        expect(cash.value.replace(/,/g, '')).toBe('1000');
        expect(cash.dataset.currencyLang).toBe('ja');
        expect(expense.value).toBe('30');
        setIsRunning(false);

        // 2. Analysis running -> click EN blocked
        AS.setRunning(true);
        enBtn.click();
        expect(getLanguage()).toBe('ja');
        expect(cash.dataset.currencyLang).toBe('ja');
        AS.setRunning(false);

        // 3. Comparison running -> click EN blocked
        CS.setIsRunning(true);
        enBtn.click();
        expect(getLanguage()).toBe('ja');
        expect(cash.dataset.currencyLang).toBe('ja');
        CS.setIsRunning(false);

        // 4. After all simulations finish, clicking EN switches cleanly and converts currency
        enBtn.click();
        expect(getLanguage()).toBe('en');
        expect(document.documentElement.lang).toBe('en');
        expect(cash.value.replace(/,/g, '')).toBe('100');
        expect(cash.dataset.currencyLang).toBe('en');
        expect(expense.value).toBe('3');
        expect(postExp.value).toBe('2');

        // 5. Restore JA cleanly
        jaBtn.click();
        expect(getLanguage()).toBe('ja');
        expect(cash.value.replace(/,/g, '')).toBe('1000');
    });

    it('disables .lang-btn while runMain is executing and re-enables in finally', async () => {
        const langBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('.lang-btn'));
        let resolveSim!: (val: unknown) => void;
        runSimulationMock.mockImplementationOnce(() => new Promise(r => { resolveSim = r; }));

        const origRaf = window.requestAnimationFrame;
        vi.useFakeTimers();
        window.requestAnimationFrame = (cb: FrameRequestCallback) => {
            cb(0);
            return 0;
        };
        try {
            const runPromise = runMain();
            expect(langBtns.every(b => b.disabled)).toBe(true);
            await Promise.resolve();
            resolveSim({
                successRate: 90,
                finalMedian: 100_000_000,
                targetAssetMaintainRate: 80,
                modelType: 'log-normal',
                usedDf: 4,
                usedSeed: 1,
            });
            await runPromise;
            expect(langBtns.every(b => !b.disabled)).toBe(true);
            // Drain the 100ms post-run auto-scroll timer deterministically inside the test
            vi.advanceTimersByTime(150);
        } finally {
            vi.useRealTimers();
            window.requestAnimationFrame = origRaf;
        }
    });
});
