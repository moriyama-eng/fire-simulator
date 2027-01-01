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
        expect(formatMonthsAsYears(30)).toBe('2.5 years');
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
        expect(resultsEl.className).toContain('opacity-60');
    });

    it('scrolls smoothly to target CCDF chart card on jump button click and keeps tooltip isolated without nested interactive elements', () => {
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
        const maxDdJumpBtn = maxDdCard.querySelector('button[data-scroll-target="ddHistCanvas"]') as HTMLButtonElement;
        const tooltipTrigger = maxDdCard.querySelector('[data-tooltip-stop="true"]') as HTMLElement;

        // Non-nested A11y structure: jump button must NOT contain tooltip trigger, and card wrapper must NOT be role="button"
        expect(maxDdCard.getAttribute('role')).toBeNull();
        expect(maxDdJumpBtn).not.toBeNull();
        expect(maxDdJumpBtn.contains(tooltipTrigger)).toBe(false);
        expect(tooltipTrigger.contains(maxDdJumpBtn)).toBe(false);
        expect(maxDdJumpBtn.getAttribute('aria-label')).toBeTruthy();

        // Clicking tooltip must NOT trigger card scroll
        tooltipTrigger.click();
        expect(ddScroll).not.toHaveBeenCalled();

        // Clicking jump button triggers smooth scroll
        maxDdJumpBtn.click();
        expect(ddScroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });

        (document.querySelector('[data-psych-kpi="medianUw"] button[data-scroll-target="uwHistCanvas"]') as HTMLButtonElement).click();
        expect(uwScroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });

        (document.querySelector('[data-psych-kpi="lossSell"] button[data-scroll-target="sellChartCanvas"]') as HTMLButtonElement).click();
        expect(sellScroll).toHaveBeenCalledWith({ behavior: 'smooth', block: 'center' });
    });

    it('uses unified probability labels and chart-linked tooltips without percentile jargon or color legend in JA and EN', () => {
        document.body.innerHTML = '<div id="summaryCardContainer"></div>';

        setLanguage('ja');
        updateSummaryCard(makeSummaryResult({ worst10MaxDd: -0.4, medianMaxUw: 36, worst10ConsecutiveSell: 24 }), makeSummaryParams());
        const jaCardText = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(jaCardText).toContain('最大下落率（発生確率10%）');
        expect(jaCardText).toContain('最長停滞期間（発生確率50%）');
        expect(jaCardText).toContain('元本割れ連続売却（発生確率10%）');
        expect(jaCardText).toContain('クリック／タップで該当グラフへ移動');
        expect(jaCardText).not.toContain('下位10%');
        expect(jaCardText).not.toContain('↓');

        const jaTooltips = Array.from(document.querySelectorAll('#tooltip-container .tooltip-text'))
            .map(el => el.textContent ?? '')
            .join('\n');
        expect(jaTooltips).toContain('最大ドローダウン 発生確率');
        expect(jaTooltips).toContain('最長停滞期間 発生確率');
        expect(jaTooltips).toContain('初期総資産割れ時 リスク資産連続売却期間 発生確率');
        expect(jaTooltips).toContain('残り期間を加算します');
        expect(jaTooltips).not.toContain('%タイル');

        setLanguage('en');
        updateSummaryCard(makeSummaryResult({ worst10MaxDd: -0.4, medianMaxUw: 36, worst10ConsecutiveSell: 24 }), makeSummaryParams());
        const enCardText = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(enCardText).toContain('Max Drawdown (10% Prob)');
        expect(enCardText).toContain('Max Underwater (50% Prob)');
        expect(enCardText).toContain('Loss-Sell Streak (10% Prob)');
        expect(enCardText).toContain('Click or tap a card to jump to its chart');
        expect(enCardText).not.toContain('P10');
        expect(enCardText).not.toContain('Prob.');
        expect(enCardText).not.toContain('↓');

        const enTooltips = Array.from(document.querySelectorAll('#tooltip-container .tooltip-text'))
            .map(el => el.textContent ?? '')
            .join('\n');
        expect(enTooltips).toContain('Max Drawdown Probability');
        expect(enTooltips).toContain('Longest Underwater Period Probability');
        expect(enTooltips).toContain('Consecutive Risk-Asset Sales While Below Initial Assets Probability');
        expect(enTooltips).toContain('until the end of the simulation');
        expect(enTooltips).not.toContain('percentile');
    });

    it('renders accessible info tooltips on basic KPIs in empty state and scopes data-i18n updates to summaryCardContainer', () => {
        document.body.innerHTML = `
            <div id="outsideSentinel" data-i18n="summary.title">KEEP_ME</div>
            <div id="summaryCardContainer"></div>
        `;
        setLanguage('ja');
        renderEmptySummaryCard();

        // Outside [data-i18n] element must NOT be overwritten
        expect(document.getElementById('outsideSentinel')?.textContent).toBe('KEEP_ME');

        // Empty state basic KPIs (Success Rate + Target Asset Maintenance Rate) and 3 psych KPIs all have aria-labeled tooltips
        const tooltipTriggers = document.querySelectorAll('#summaryCardContainer .tooltip-container[aria-label]');
        expect(tooltipTriggers.length).toBe(5);

        // Executed state must also keep outside element untouched
        updateSummaryCard(makeSummaryResult(), makeSummaryParams());
        expect(document.getElementById('outsideSentinel')?.textContent).toBe('KEEP_ME');
    });

    it('renders scheduled withdrawal change in JA and EN with 0.5K decimal preservation and no literal placeholders', () => {
        document.body.innerHTML = '<div id="summaryCardContainer"></div>';

        setLanguage('ja');
        updateSummaryCard(
            makeSummaryResult(),
            {
                ...makeSummaryParams(),
                monthlyExpense: 700_000,
                expenseChangeToggle: true,
                expenseChangeYear: 16,
                postChangeMonthlyExpense: 500_000,
            }
        );
        const jaText = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(jaText).toContain('月間取崩し額（途中変更）');
        expect(jaText).toContain('70万円 → 50万円');
        expect(jaText).toContain('16年目〜（実質額基準）');
        expect(jaText).not.toContain('{0}');

        setLanguage('en');
        updateSummaryCard(
            makeSummaryResult(),
            {
                ...makeSummaryParams(),
                monthlyExpense: 300_000,
                expenseChangeToggle: true,
                expenseChangeYear: 16,
                postChangeMonthlyExpense: 250_000, // $2.5K
            }
        );
        const enText = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(enText).toContain('Monthly withdrawal (Scheduled)');
        expect(enText).toContain('$3K → $2.5K');
        expect(enText).toContain('From Yr 16 (real terms)');
        expect(enText).not.toContain('{0}');

        // Zero post-change expense in EN renders as $0 (never $0K or $0 K)
        updateSummaryCard(
            makeSummaryResult(),
            {
                ...makeSummaryParams(),
                monthlyExpense: 300_000,
                expenseChangeToggle: true,
                expenseChangeYear: 16,
                postChangeMonthlyExpense: 0,
            }
        );
        const enZeroText = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(enZeroText).toContain('$3K → $0');
        expect(enZeroText).not.toContain('$0 K');
        expect(enZeroText).not.toContain('$0K');
    });

    it('formats finalMedian, initialRiskAsset, and initialCashBuffer via formatCurrency() with 1-decimal JA oku and unspaced EN units', () => {
        document.body.innerHTML = '<div id="summaryCardContainer"></div>';

        setLanguage('ja');
        updateSummaryCard(
            makeSummaryResult({ finalMedian: 200_000_000 }),
            {
                ...makeSummaryParams(),
                initialRiskAsset: 100_000_000,
                initialCashBuffer: 10_000_000,
                cashBufferToggle: true,
            }
        );
        const jaText = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(jaText).toContain('2.0億円');
        expect(jaText).toContain('1.0億円');
        expect(jaText).toContain('1,000万円');

        setLanguage('en');
        updateSummaryCard(
            makeSummaryResult({ finalMedian: 538_074_816 }),
            {
                ...makeSummaryParams(),
                initialRiskAsset: 50_000_000, // $500K (auto unit promotion, not $0.5 M)
                initialCashBuffer: 10_000_000, // $100K
                monthlyExpense: 300_000, // $3K
                cashBufferToggle: true,
            }
        );
        const enText = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(enText).toContain('$5.4M');
        expect(enText).toContain('$500K');
        expect(enText).toContain('$100K');
        expect(enText).toContain('$3K');
        expect(enText).not.toContain('$5.4 M');
        expect(enText).not.toContain('$0.5 M');
        expect(enText).not.toContain('$100 K');
        expect(enText).not.toContain('$3 K');
    });

    it('renders zero monetary values in EN summary card as $0 (never $0 M or $0 K) and 0万円 in JA when CB is ON', () => {
        document.body.innerHTML = '<div id="summaryCardContainer"></div>';

        setLanguage('en');
        updateSummaryCard(
            makeSummaryResult({ finalMedian: 0 }),
            {
                ...makeSummaryParams(),
                initialRiskAsset: 0,
                initialCashBuffer: 0,
                cashBufferToggle: true,
            }
        );
        const enText = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(enText).toContain('$0');
        expect(enText).not.toContain('$0 M');
        expect(enText).not.toContain('$0 K');
        expect(enText).not.toContain('$0M');
        expect(enText).not.toContain('$0K');

        setLanguage('ja');
        updateSummaryCard(
            makeSummaryResult({ finalMedian: 0 }),
            {
                ...makeSummaryParams(),
                initialRiskAsset: 0,
                initialCashBuffer: 0,
                cashBufferToggle: true,
            }
        );
        const jaText = document.getElementById('summaryCardContainer')?.textContent ?? '';
        expect(jaText).toContain('0.0億円');
        expect(jaText).toContain('0万円');
    });
});
