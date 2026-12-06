// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
    renderEmptySummaryCard,
    updateSummaryCard,
    getPsychMetricColorClass,
    formatMonthsAsYears,
} from '../../src/app/summary.js';
import { setIsResultDirty } from '../../src/app/state.js';
import { setLanguage } from '../../src/i18n.js';

function makeSummaryParams() {
    return {
        initialRiskAsset: 100_000_000,
        initialCashBuffer: 10_000_000,
        monthlyExpense: 300_000,
        expectedReturn: 10,
        volatility: 18,
        inflationRate: 2,
        infVol: 2,
        simYears: 30,
        simPaths: 10000,
        cashBufferToggle: false,
        guardrailToggle: false,
        useArInflation: false,
        targetAssetRatio: 100,
        drawdownTrigger: -20,
        drawdownReplenish: -5,
        replenishPace: 5,
        guardrailTrigger: -20,
        guardrailRelease: -15,
        guardrailReduction: -20,
    };
}

function makeSummaryResult(overrides: Record<string, unknown> = {}) {
    return {
        successRate: 93.2,
        finalMedian: 538_074_816,
        targetAssetMaintainRate: 88.5,
        modelType: 'log-normal',
        usedDf: 4.2,
        usedSeed: 123456,
        ...overrides,
    };
}

describe('summary cards', () => {
    beforeEach(() => {
        setLanguage('en');
        setIsResultDirty(false);
    });

    it('writes a not-executed empty card with psychological KPI placeholders and does not throw when missing', () => {
        document.body.innerHTML = '<div id="summaryCardContainer"></div>';
        renderEmptySummaryCard(false);
        const container = document.getElementById('summaryCardContainer')!;
        expect(container.innerHTML).toContain('data-i18n="summary.notExecuted"');
        expect(container.querySelectorAll('[data-psych-kpi]').length).toBe(3);
        container.querySelectorAll('[data-psych-kpi]').forEach(card => {
            expect(card.textContent).toContain('-');
        });
        document.body.innerHTML = '';
        expect(() => renderEmptySummaryCard(false)).not.toThrow();
    });

    it('writes the success rate and handles partial fixtures without psychological KPIs', () => {
        document.body.innerHTML = '<div id="summaryCardContainer"></div>';
        updateSummaryCard(makeSummaryResult(), makeSummaryParams());
        const text = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(text).toContain('93.2');
        expect(document.querySelectorAll('[data-psych-kpi]').length).toBe(3);
    });

    it('renders psychological load KPIs with correct formatting and threshold colors in JA and EN', () => {
        document.body.innerHTML = '<div id="summaryCardContainer"></div>';
        setLanguage('ja');
        updateSummaryCard(
            makeSummaryResult({
                worst10MaxDd: -0.425,
                medianMaxUw: 50.4,
                worst10ConsecutiveSell: 0,
            }),
            makeSummaryParams()
        );
        const maxDdCard = document.querySelector('[data-psych-kpi="maxDd"]')!;
        const uwCard = document.querySelector('[data-psych-kpi="medianUw"]')!;
        const sellCard = document.querySelector('[data-psych-kpi="lossSell"]')!;

        expect(maxDdCard.textContent).toContain('-42.5%');
        expect(maxDdCard.innerHTML).toContain('text-amber-400');
        expect(uwCard.textContent).toContain('4.2年');
        expect(uwCard.innerHTML).toContain('text-amber-400');
        expect(sellCard.textContent).toContain('0.0年');
        expect(sellCard.innerHTML).toContain('text-emerald-400');

        setLanguage('en');
        expect(formatMonthsAsYears(30)).toBe('2.5 yrs');
    });

    it('computes psychological KPI threshold color classes accurately at all boundaries', () => {
        expect(getPsychMetricColorClass('maxDd', -0.299)).toBe('text-emerald-400');
        expect(getPsychMetricColorClass('maxDd', -0.30)).toBe('text-amber-400');
        expect(getPsychMetricColorClass('maxDd', -0.499)).toBe('text-amber-400');
        expect(getPsychMetricColorClass('maxDd', -0.50)).toBe('text-rose-400');

        expect(getPsychMetricColorClass('medianUw', 35.9)).toBe('text-emerald-400');
        expect(getPsychMetricColorClass('medianUw', 36)).toBe('text-amber-400');
        expect(getPsychMetricColorClass('medianUw', 71.9)).toBe('text-amber-400');
        expect(getPsychMetricColorClass('medianUw', 72)).toBe('text-rose-400');

        expect(getPsychMetricColorClass('lossSell', 0)).toBe('text-emerald-400');
        expect(getPsychMetricColorClass('lossSell', 11.9)).toBe('text-emerald-400');
        expect(getPsychMetricColorClass('lossSell', 12)).toBe('text-amber-400');
        expect(getPsychMetricColorClass('lossSell', 35.9)).toBe('text-amber-400');
        expect(getPsychMetricColorClass('lossSell', 36)).toBe('text-rose-400');
    });

    it('orders DOM sections as basic-kpis -> psych-kpis -> params and dims results when dirty', () => {
        document.body.innerHTML = '<div id="summaryCardContainer"></div>';
        setIsResultDirty(true);
        updateSummaryCard(
            makeSummaryResult({
                worst10MaxDd: -0.55,
                medianMaxUw: 72,
                worst10ConsecutiveSell: 36,
            }),
            makeSummaryParams()
        );
        const sections = Array.from(document.querySelectorAll('[data-summary-section]')).map(
            el => el.getAttribute('data-summary-section')
        );
        expect(sections).toEqual(['results', 'basic-kpis', 'psych-kpis', 'params']);

        const resultsEl = document.querySelector('[data-summary-section="results"]')!;
        expect(resultsEl.className).toContain('opacity-75');
    });

    it('scrolls smoothly to target CCDF chart card on click and blocks scroll on tooltip click', () => {
        document.body.innerHTML = `
            <div id="summaryCardContainer"></div>
            <div class="glass-card" id="ddCard"><canvas id="ddHistCanvas"></canvas></div>
            <div class="glass-card" id="uwCard"><canvas id="uwHistCanvas"></canvas></div>
            <div class="glass-card" id="sellCard"><canvas id="sellChartCanvas"></canvas></div>
        `;
        const ddScroll = vi.fn();
        const uwScroll = vi.fn();
        const sellScroll = vi.fn();
        (document.getElementById('ddCard') as HTMLElement).scrollIntoView = ddScroll;
        (document.getElementById('uwCard') as HTMLElement).scrollIntoView = uwScroll;
        (document.getElementById('sellCard') as HTMLElement).scrollIntoView = sellScroll;

        updateSummaryCard(
            makeSummaryResult({
                worst10MaxDd: -0.35,
                medianMaxUw: 40,
                worst10ConsecutiveSell: 18,
            }),
            makeSummaryParams()
        );

        const maxDdCard = document.querySelector('[data-psych-kpi="maxDd"]') as HTMLElement;
        const tooltipTrigger = maxDdCard.querySelector('[data-tooltip-stop="true"]') as HTMLElement;

        // Clicking tooltip must NOT trigger card scroll
        tooltipTrigger.click();
        expect(ddScroll).not.toHaveBeenCalled();

        // Clicking card triggers smooth scroll
        maxDdCard.click();
        expect(ddScroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });

        (document.querySelector('[data-psych-kpi="medianUw"]') as HTMLElement).click();
        expect(uwScroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });

        (document.querySelector('[data-psych-kpi="lossSell"]') as HTMLElement).click();
        expect(sellScroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
    });
});
