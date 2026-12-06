// @vitest-environment jsdom
// tests/integration/belowinit-charts.test.ts
// Integration tests for the metric charts (belowInitChart, sellChart)

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { runSimulation } from '../../src/simulation-engine.js';
import { renderBelowInitCdfChart, renderConsecutiveSellCdfChart } from '../../src/app/charts.js';
import { waitFor } from '../helpers/async-utils.js';
import { readFileSync } from 'fs';
import type { AggregatedMetrics } from '../../src/types/simulation.js';

// Mock url.ts to prevent isRunning from unintentionally becoming true due to automatic execution on load
vi.mock('../../src/core/url.js', async () => {
    const actual = await vi.importActual<typeof import('../../src/core/url.js')>('../../src/core/url.js');
    return {
        ...actual,
        applyQueryParams: vi.fn()
    };
});

// Mock analysis-ui.ts / comparison-ui.ts to prevent Unhandled Rejection
// caused by asynchronous execution after the test environment is destroyed during language switching
vi.mock('../../src/analysis-ui.js', () => ({
    renderAnalysisTab: vi.fn(),
    setupAnalysisEventDelegation: vi.fn(),
    _resetDelegationForTest: vi.fn()
}));
vi.mock('../../src/comparison-ui.js', () => ({
    renderComparisonTab: vi.fn(),
    initComparisonTab: vi.fn(),
    openCompareTab: vi.fn()
}));

vi.mock('../../src/simulation-engine.js');

const runSimulationMock = runSimulation as unknown as ReturnType<typeof vi.fn>;

// Generate dummy simulation results containing the below-initial and consecutive sell metrics
function makeDummyResultWithNewMetrics(overrides: Partial<AggregatedMetrics> = {}): AggregatedMetrics {
    const simPaths = 1000;
    const dataLen = 361; // 30 years * 12 months + 1
    const pcts = [10, 30, 50, 70, 90];
    const buildPD = () => pcts.map(() => new Float32Array(dataLen).fill(100_000_000));

    return {
        percentiles: pcts,
        totalPercentileData: buildPD(),
        cashPercentileData: buildPD(),
        ddPercentileData: buildPD(),
        successRate: 93.23,
        finalMedian: 538074816,
        worst10MaxDd: -0.8,
        worst5MaxDd: -1,
        medianMaxUw: 102,
        worst10MaxUw: 310,
        worst10ConsecutiveSell: 36,
        maxDdPerPath: new Float32Array(simPaths),
        maxUwPerPath: new Float32Array(simPaths),
        // Below-initial and consecutive sell metrics data
        belowInitPeriods: new Float32Array(simPaths).fill(60),    // Dummy value (60 months for all paths)
        consecutiveSellPeriods: new Float32Array(simPaths).fill(36), // Dummy value (36 months for all paths)
        params: { simPaths, totalMonths: dataLen - 1 },
        dataLen,
        usedSeed: 123456,
        modelType: 'log-t',
        usedDf: 4.2,
        targetAssetMaintainRate: 93.23,
        targetAssetRatio: 1.0,
        ...overrides
    };
}

// Build the DOM only once during setup of the test execution environment (JSDOM).
const domSnippet = readFileSync('tests/fixtures/dom-snippet.html', 'utf-8');
document.body.innerHTML = `
    <div id="simulationTab">
        ${domSnippet}
        <!-- Gray-out target panels required for app.ts initialization -->
        <div id="tDistParams"></div>
        <div id="guardrailParams"></div>
        <div id="cashBufferParams"></div>
        <div id="seedInputWrapper"></div>
        <div id="arModelParams"></div>
        <!-- Metrics chart titles -->
        <h2 id="belowInitTitle" data-i18n="chart.belowInit.title">初期総資産割れ 継続期間 発生確率</h2>
        <h2 id="sellTitle" data-i18n="chart.sell.title">初期総資産割れ時 リスク資産連続売却期間 発生確率</h2>
        <canvas id="belowInitChartCanvas"></canvas>
        <canvas id="sellChartCanvas"></canvas>
        <input type="checkbox" id="logScaleToggle">
    </div>
    <!-- Define all elements rendered asynchronously in analysis-ui (fundamental workaround for Unhandled Rejection) -->
    <div id="analysisTab">
        <div id="card1Summary"></div>
        <div id="card1Detail" class="hidden"></div>
        <button id="card1EditBtn" data-action="edit-base"></button>
        <div id="analysisError" class="hidden"></div>
        <div id="factorSelector"></div>
        <div id="selectedFactorCount"></div>
        <div id="scenarioCount"></div>
        <button id="runAnalysisBtn"></button>
        <span id="estTime"></span>
        <div id="targetTableWrapper"></div>
        <select id="targetMetric"><option value="success_rate_pct"></option></select>
        <div id="targetMetricLabel"></div>
        <div id="currentMetricValue"></div>
        <div id="targetTableBody"></div>
        <div id="cardTarget" class="hidden"></div>
        <div id="cardCompare" class="hidden"></div>
        <div id="compareCardsContainer"></div>
        <button id="simTabBtn"></button>
    </div>
    <div id="tooltip-container"></div>
`;

// Import app.ts only once with DOM constructed
await import('../../src/app.js');

// After load is complete, explicitly dispatch DOMContentLoaded to trigger
// event registration and initialization in the DOMContentLoaded listener in app.ts
document.dispatchEvent(new Event('DOMContentLoaded'));

describe('Below-Initial charts integration', () => {
    beforeEach(() => {
        vi.resetAllMocks();
        runSimulationMock.mockResolvedValue(makeDummyResultWithNewMetrics());
    });

    it('updates chart titles on language switch', async () => {
        const setLanguageGlobal = (lang: string) => {
            if (typeof window !== 'undefined' && window.__setLanguage) {
                window.__setLanguage(lang);
            }
        };

        // Set Japanese as the initial language
        setLanguageGlobal('ja');
        const titleBelowInit = document.getElementById('belowInitTitle');
        const titleSell = document.getElementById('sellTitle');

        expect(titleBelowInit?.textContent).toBe('初期総資産割れ 継続期間 発生確率');
        expect(titleSell?.textContent).toBe('初期総資産割れ時 リスク資産連続売却期間 発生確率');

        // Switch to English
        setLanguageGlobal('en');
        await waitFor(() => {
            expect(titleBelowInit?.textContent).toBe('Duration Below Initial Assets Probability');
            expect(titleSell?.textContent).toBe('Consecutive Risk-Asset Sales While Below Initial Assets Probability');
        });

        // Switch back to Japanese
        setLanguageGlobal('ja');
        await waitFor(() => {
            expect(titleBelowInit?.textContent).toBe('初期総資産割れ 継続期間 発生確率');
            expect(titleSell?.textContent).toBe('初期総資産割れ時 リスク資産連続売却期間 発生確率');
        });
    });

    it('renders below-init and consecutive-sell CDF charts with Chart constructor', () => {
        const chartCtor = vi.fn(function (this: Record<string, unknown>) {
            this.destroy = vi.fn();
            this.update = vi.fn();
            this.resize = vi.fn();
        });
        const belowCanvas = document.getElementById('belowInitChartCanvas') as HTMLCanvasElement;
        const sellCanvas = document.getElementById('sellChartCanvas') as HTMLCanvasElement;
        const fakeCtx = {} as CanvasRenderingContext2D;
        const belowSpy = vi.spyOn(belowCanvas, 'getContext').mockReturnValue(fakeCtx);
        const sellSpy = vi.spyOn(sellCanvas, 'getContext').mockReturnValue(fakeCtx);
        const prevChart = globalThis.Chart;
        globalThis.Chart = chartCtor as unknown as typeof globalThis.Chart;
        try {
            const dummy = makeDummyResultWithNewMetrics();
            renderBelowInitCdfChart(dummy);
            renderConsecutiveSellCdfChart(dummy);
            expect(chartCtor).toHaveBeenCalledTimes(2);
        } finally {
            globalThis.Chart = prevChart;
            belowSpy.mockRestore();
            sellSpy.mockRestore();
        }
    });
});
