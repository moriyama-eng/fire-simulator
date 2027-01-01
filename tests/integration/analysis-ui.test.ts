// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach, beforeAll } from 'vitest';
import { readFileSync } from 'fs';
import { renderAnalysisTab, setupAnalysisEventDelegation, _resetDelegationForTest } from '../../src/analysis-ui.js';
import { acquireLangSwitchLock, _resetLangSwitchLockForTest } from '../../src/app/ui-helpers.js';
import * as AS from '../../src/analysis-state.js';
import { setLanguage, t } from '../../src/i18n.js';
import { runSimulation } from '../../src/simulation-engine.js';
import { makeAnalysisResult, makeScenarioPoint, makeDummySimResult, makeBaseMetrics } from '../helpers/analysis-fixtures.js';
import { waitFor } from '../helpers/async-utils.js';
import type { BaseEffectiveParams, AnalysisResult } from '../../src/analysis-state.js';

vi.mock('../../src/simulation-engine.js');

const runSimulationMock = runSimulation as unknown as ReturnType<typeof vi.fn>;

const fixtureHtml = readFileSync('tests/fixtures/analysis-dom-snippet.html', 'utf-8');

const makeBaseEffectiveParams = (overrides: Partial<BaseEffectiveParams> = {}): BaseEffectiveParams => ({
  initialRiskAsset: 100000000,
  initialCashBuffer: 10000000,
  monthlyExpense: 300000,
  expectedReturn: 8.0,
  volatility: 18.0,
  inflationRate: 2.0,
  simYears: 30,
  simPaths: 10000,
  seed: 123456,
  modelType: 'log-normal',
  dfMode: 'auto',
  simDfNum: 4.0,
  simDfManual: false,
  inflationMode: 'fixed',
  infVol: 2.0,
  infAr: 0.5,
  cashBufferToggle: false,
  drawdownTrigger: -20,
  drawdownReplenish: -5,
  replenishPace: 5.0,
  guardrailToggle: false,
  guardrailTrigger: -20,
  guardrailRelease: -15,
  guardrailReduction: -20,
  useArInflation: false,
  targetAssetRatio: 100,
  ...overrides
});

// Mock DOM setup
const setupDOM = () => {
  document.body.innerHTML = `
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
    `;
  setupAnalysisEventDelegation();
};

beforeEach(() => {
  setLanguage('ja');
  _resetDelegationForTest();
  setupDOM();
  AS._resetStateForTest();
  vi.clearAllMocks();
});

describe('Initial rendering', () => {
  it('shows placeholder when base condition is not set', () => {
    renderAnalysisTab();
    expect(document.getElementById('card1Summary')?.textContent).toContain(t('analysis.noBaseContext'));
  });

  it('displays available factors in factor selector', () => {
    AS.setBaseContext({}, makeBaseEffectiveParams({ cashBufferToggle: true, guardrailToggle: true }));
    renderAnalysisTab();
    expect(document.querySelectorAll('#factorSelector .factor-select-card').length).toBeGreaterThan(0);
  });
});

describe('Base scenario card', () => {
  it('displays base scenario KPI when analysis result exists', () => {
    AS.setBaseContext({}, makeBaseEffectiveParams());
    const mockResult = {
      baseScenario: { metrics: { success_rate_pct: 93.234, final_median_jpy: 540000000, final_p10_jpy: 100000000, worst10_max_dd: -20, target_asset_maintain_rate: 80 } },
      perFactorResults: {}
    };
    AS.setAnalysisResult(mockResult as unknown as AnalysisResult);
    renderAnalysisTab();
    const summary = document.getElementById('card1Summary')?.textContent;
    expect(summary).toContain('93.2');
    expect(summary).toContain('5.4');
  });

  it('renders scheduled monthly withdrawal preserving JA 1-decimal and EN compact/$0 format in base scenario card', () => {
    AS.setBaseContext({}, makeBaseEffectiveParams({
      monthlyExpense: 255_000,
      expenseChangeToggle: true,
      expenseChangeYear: 16,
      postChangeMonthlyExpense: 0,
    }));
    renderAnalysisTab();
    const jaDetail = document.getElementById('card1Detail')?.textContent ?? '';
    expect(jaDetail).toContain('25.5万円 → 0万円');
    expect(jaDetail).toContain('16年目〜');

    setLanguage('en');
    AS.setBaseContext({}, makeBaseEffectiveParams({
      monthlyExpense: 250_000,
      expenseChangeToggle: true,
      expenseChangeYear: 16,
      postChangeMonthlyExpense: 0,
    }));
    renderAnalysisTab();
    const enDetail = document.getElementById('card1Detail')?.textContent ?? '';
    expect(enDetail).toContain('$2.5K → $0');
    expect(enDetail).not.toContain('$0K');
    setLanguage('ja');
  });

  it('uses summary.grSettings label (Guardrail in EN) instead of gr.title in base scenario card', () => {
    setLanguage('en');
    AS.setBaseContext({}, makeBaseEffectiveParams({ cashBufferToggle: false, guardrailToggle: false }));
    renderAnalysisTab();
    const enDetail = document.getElementById('card1Detail')?.textContent ?? '';
    expect(enDetail).toContain('Cash buffer: OFF | Guardrail: OFF');
    expect(enDetail).not.toContain('Spending Guardrail Settings');

    setLanguage('ja');
    AS.setBaseContext({}, makeBaseEffectiveParams({ cashBufferToggle: true, guardrailToggle: true }));
    renderAnalysisTab();
    const jaDetail = document.getElementById('card1Detail')?.textContent ?? '';
    expect(jaDetail).toContain('現金バッファ設定: ON | 支出ガードレール設定: ON');
  });

  it('renders AR-1 variable inflation with volatility when useArInflation is true and fixed format when false in JA and EN', () => {
    setLanguage('ja');
    AS.setBaseContext({}, makeBaseEffectiveParams({ useArInflation: true, inflationRate: 2.0, infVol: 1.5 }));
    renderAnalysisTab();
    expect(document.getElementById('card1Detail')?.textContent).toContain('AR-1変動 (2.0%, Vol:1.5%)');

    AS.setBaseContext({}, makeBaseEffectiveParams({ useArInflation: false, inflationRate: 2.0 }));
    renderAnalysisTab();
    expect(document.getElementById('card1Detail')?.textContent).toContain('固定 (2.0%)');

    setLanguage('en');
    AS.setBaseContext({}, makeBaseEffectiveParams({ useArInflation: true, inflationRate: 2.0, infVol: 1.5 }));
    renderAnalysisTab();
    expect(document.getElementById('card1Detail')?.textContent).toContain('AR-1 (2.0%, Vol:1.5%)');

    AS.setBaseContext({}, makeBaseEffectiveParams({ useArInflation: false, inflationRate: 2.0 }));
    renderAnalysisTab();
    expect(document.getElementById('card1Detail')?.textContent).toContain('Fixed (2.0%)');
    setLanguage('ja');
  });
});

describe('Factor selection UI', () => {
  it('toggles selection state when factor card is clicked', () => {
    AS.setBaseContext({}, makeBaseEffectiveParams({ cashBufferToggle: true, guardrailToggle: true }));
    renderAnalysisTab();
    const firstCard = document.querySelector('[data-action="toggle-factor"]') as HTMLElement | null;
    firstCard?.click();
    renderAnalysisTab();
    const selectedCards = document.querySelectorAll('.factor-select-card.selected');
    expect(selectedCards.length).toBe(1);
    expect(document.getElementById('selectedFactorCount')?.textContent).toContain('1');
  });

  it('hides result cards and disables run button when all factors are deselected', () => {
    AS.setBaseContext({}, makeBaseEffectiveParams({ cashBufferToggle: true, guardrailToggle: true }));
    AS.setSelectedFactors(['initial_risk_asset_jpy']);
    const factorPoints = [-2, -1, 1, 2].map(level => makeScenarioPoint(level));
    AS.setAnalysisResult(makeAnalysisResult({
      initial_risk_asset_jpy: factorPoints
    }) as unknown as AnalysisResult);
    renderAnalysisTab();
    expect(document.getElementById('cardTarget')?.classList.contains('hidden')).toBe(false);
    expect(document.getElementById('cardCompare')?.classList.contains('hidden')).toBe(false);
    expect((document.getElementById('runAnalysisBtn') as HTMLButtonElement)?.disabled).toBe(false);

    // Deselect the factor (0 selected)
    const card = document.querySelector('[data-factor-key="initial_risk_asset_jpy"]') as HTMLElement | null;
    card?.click();
    expect(document.getElementById('selectedFactorCount')?.textContent).toContain('0');
    expect((document.getElementById('runAnalysisBtn') as HTMLButtonElement)?.disabled).toBe(true);
    expect(document.getElementById('cardTarget')?.classList.contains('hidden')).toBe(true);
    expect(document.getElementById('cardCompare')?.classList.contains('hidden')).toBe(true);
  });
});

describe('Metric toggle after analysis run', () => {
  beforeAll(() => {
    if (window.HTMLElement) {
      window.HTMLElement.prototype.scrollIntoView = vi.fn();
    }
  });

  beforeEach(() => {
    vi.resetAllMocks();
    runSimulationMock.mockResolvedValue(makeDummySimResult());
    AS._resetStateForTest();
    _resetDelegationForTest();
    document.body.innerHTML = fixtureHtml;
    setupAnalysisEventDelegation();
    AS.setBaseContext(
      {
        source: 'LAST_MAIN_RUN',
        summary: {
          successRatePct: 93.23,
          finalMedianJpy: 538074816,
          worst10MaxDdPct: -0.8054955005645752,
        },
      },
      makeBaseEffectiveParams()
    );
  });

  it('full flow: select factor, run analysis, show compare table, toggle metric', async () => {
    AS.setSelectedFactors(['expected_return_pct']);
    renderAnalysisTab();
    expect((document.getElementById('runAnalysisBtn') as HTMLButtonElement)?.disabled).toBe(false);

    document.getElementById('runAnalysisBtn')?.click();

    await waitFor(() => {
      expect(document.getElementById('cardTarget')?.classList.contains('hidden')).toBe(false);
    });
    await waitFor(() => {
      expect(document.getElementById('cardCompare')?.classList.contains('hidden')).toBe(false);
    });
    expect(document.querySelectorAll('.compare-card').length).toBe(1);

    expect(document.getElementById('targetTableBody')).not.toBeNull();
    const select = document.getElementById('targetMetric') as HTMLSelectElement | null;
    if (select) {
      select.value = 'final_p10_jpy';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
    expect(document.getElementById('targetMetricLabel')?.textContent).toContain('最終総資産 10%タイル');
  });
});

describe('Target table high success rate and out of range', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    runSimulationMock.mockResolvedValue(makeDummySimResult());
    AS._resetStateForTest();
    _resetDelegationForTest();
    document.body.innerHTML = fixtureHtml;
    setupAnalysisEventDelegation();
    setLanguage('en');
    AS.setBaseContext({}, makeBaseEffectiveParams());
    AS.setSelectedFactors(['expected_return_pct']);
  });

  it('shows successRateHigh when success rate is already at least 95', () => {
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ success_rate_pct: 96 }) },
      perFactorResults: {
        expected_return_pct: [-2, -1, 1, 2].map(level => makeScenarioPoint(level)),
      },
    } as unknown as AnalysisResult);
    renderAnalysisTab();
    expect(document.getElementById('targetTableWrapper')?.textContent).toContain(t('analysis.successRateHigh'));
  });

  it('shows outOfRange when the target is outside the factor metric span', () => {
    const sameP10 = 39_342_408;
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ success_rate_pct: 80, final_p10_jpy: sameP10 }) },
      perFactorResults: {
        expected_return_pct: [-2, -1, 1, 2].map(level => makeScenarioPoint(level, { final_p10_jpy: sameP10 })),
      },
    } as unknown as AnalysisResult);
    const select = document.getElementById('targetMetric') as HTMLSelectElement | null;
    if (select) select.value = 'final_p10_jpy';
    renderAnalysisTab();
    expect(document.getElementById('targetTableWrapper')?.textContent).toContain(t('analysis.outOfRange'));
  });

  it('renders numeric-only #scenarioCount without duplicating prefix label', () => {
    AS.setSelectedFactors(['expected_return_pct']);
    renderAnalysisTab();
    expect(document.getElementById('scenarioCount')?.textContent).toBe('5');
  });

  it('guards against NaN bar widths when all scenarios have zero final_p10_jpy and zero worst10_max_dd', () => {
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ success_rate_pct: 50, final_p10_jpy: 0, worst10_max_dd: 0 }) },
      perFactorResults: {
        expected_return_pct: [-2, -1, 1, 2].map(level => makeScenarioPoint(level, { final_p10_jpy: 0, worst10_max_dd: 0 })),
      },
    } as unknown as AnalysisResult);
    renderAnalysisTab();
    const html = document.getElementById('compareCardsContainer')?.innerHTML || '';
    expect(html).not.toContain('NaN');
  });

  it('treats exact boundary metric match (targetValue === maxMetric) as in-range and picks minimal delta on flat/duplicate segments', () => {
    _resetLangSwitchLockForTest();
    // Base success rate 80% -> delta +5.0% -> targetValue = 85.0%
    // Levels +1 and +2 both clamped to 0.0% (base=-5.0%, step=5.0%) with flat metric 85.0%
    AS.setBaseContext({}, makeBaseEffectiveParams({ cashBufferToggle: true, drawdownTrigger: -5.0 }));
    AS.setSelectedFactors(['drawdown_trigger_pct']);
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ success_rate_pct: 80.0 }) },
      perFactorResults: {
        drawdown_trigger_pct: [
          { level: -2, metrics: makeBaseMetrics({ success_rate_pct: 70.0 }), modifiedValue: -15.0 },
          { level: -1, metrics: makeBaseMetrics({ success_rate_pct: 75.0 }), modifiedValue: -10.0 },
          { level: 1, metrics: makeBaseMetrics({ success_rate_pct: 85.0 }), modifiedValue: 0.0 },
          { level: 2, metrics: makeBaseMetrics({ success_rate_pct: 85.0 }), modifiedValue: 0.0 },
        ],
      },
    } as unknown as AnalysisResult);
    renderAnalysisTab();
    const tableText = document.getElementById('targetTableWrapper')?.textContent || '';
    expect(tableText).not.toContain(t('analysis.outOfRange'));
    expect(tableText).toContain('+5.0');
    expect(tableText).toContain('0.0');
  });

  it('prefers the factor level closest to baseVal on flat metric segments (denom === 0)', () => {
    // Base expectedReturn=8.0, success=80.0 -> target=85.0. Both level +1 (9.0) and +2 (10.0) hit 85.0.
    AS.setBaseContext({}, makeBaseEffectiveParams({ expectedReturn: 8.0 }));
    AS.setSelectedFactors(['expected_return_pct']);
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ success_rate_pct: 80.0 }) },
      perFactorResults: {
        expected_return_pct: [
          { level: -2, metrics: makeBaseMetrics({ success_rate_pct: 70.0 }), modifiedValue: 6.0 },
          { level: -1, metrics: makeBaseMetrics({ success_rate_pct: 75.0 }), modifiedValue: 7.0 },
          { level: 1, metrics: makeBaseMetrics({ success_rate_pct: 85.0 }), modifiedValue: 9.0 },
          { level: 2, metrics: makeBaseMetrics({ success_rate_pct: 85.0 }), modifiedValue: 10.0 },
        ],
      },
    } as unknown as AnalysisResult);
    renderAnalysisTab();
    const rowText = document.getElementById('targetTableBody')?.textContent || '';
    expect(rowText).toContain('+1.0');
    expect(rowText).toContain('9.0');
  });

  it('avoids sign inversion on lower-flat final_p10_jpy = 0 plateau and interpolates positive delta', () => {
    setLanguage('ja');
    // base=1.0 oku (p10=0), -2=0.6 (0), -1=0.8 (0), +1=1.2 (40M), +2=1.4 (80M), target=+20M -> 1.1 oku (+0.1)
    AS.setBaseContext({}, makeBaseEffectiveParams({ initialRiskAsset: 100_000_000 }));
    AS.setSelectedFactors(['initial_risk_asset_jpy']);
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ success_rate_pct: 70, final_p10_jpy: 0 }) },
      perFactorResults: {
        initial_risk_asset_jpy: [
          { level: -2, metrics: makeBaseMetrics({ final_p10_jpy: 0 }), modifiedValue: 0.6 },
          { level: -1, metrics: makeBaseMetrics({ final_p10_jpy: 0 }), modifiedValue: 0.8 },
          { level: 1, metrics: makeBaseMetrics({ final_p10_jpy: 40_000_000 }), modifiedValue: 1.2 },
          { level: 2, metrics: makeBaseMetrics({ final_p10_jpy: 80_000_000 }), modifiedValue: 1.4 },
        ],
      },
    } as unknown as AnalysisResult);
    renderAnalysisTab();
    const select = document.getElementById('targetMetric') as HTMLSelectElement;
    select.value = 'final_p10_jpy';
    select.dispatchEvent(new Event('change'));
    renderAnalysisTab();
    const cells = Array.from(document.querySelectorAll('#targetTableBody tr td')).map(td => td.textContent?.trim() || '');
    expect(cells[2]).toContain('+0.1');
    expect(cells[3]).toContain('1.1');
  });

  it('avoids sign inversion on lower-flat worst10_max_dd = -1.0 plateau', () => {
    setLanguage('ja');
    // base=1.0 (-1.0), -2=0.6 (-1.0), -1=0.8 (-1.0), +1=1.2 (-0.90), +2=1.4 (-0.80), target=-0.95 -> 1.1 (+0.1)
    AS.setBaseContext({}, makeBaseEffectiveParams({ initialRiskAsset: 100_000_000 }));
    AS.setSelectedFactors(['initial_risk_asset_jpy']);
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ worst10_max_dd: -1.0 }) },
      perFactorResults: {
        initial_risk_asset_jpy: [
          { level: -2, metrics: makeBaseMetrics({ worst10_max_dd: -1.0 }), modifiedValue: 0.6 },
          { level: -1, metrics: makeBaseMetrics({ worst10_max_dd: -1.0 }), modifiedValue: 0.8 },
          { level: 1, metrics: makeBaseMetrics({ worst10_max_dd: -0.90 }), modifiedValue: 1.2 },
          { level: 2, metrics: makeBaseMetrics({ worst10_max_dd: -0.80 }), modifiedValue: 1.4 },
        ],
      },
    } as unknown as AnalysisResult);
    renderAnalysisTab();
    const select = document.getElementById('targetMetric') as HTMLSelectElement;
    select.value = 'worst10_max_dd';
    select.dispatchEvent(new Event('change'));
    renderAnalysisTab();
    const cells = Array.from(document.querySelectorAll('#targetTableBody tr td')).map(td => td.textContent?.trim() || '');
    expect(cells[2]).toContain('+0.1');
    expect(cells[3]).toContain('1.1');
  });

  it('interpolates correctly when clamped side forms a flat plateau (drawdown_trigger_pct)', () => {
    // base=-5% (80%), +1/+2 clamped to 0% (80%), -1=-10% (90%), -2=-15% (95%), target=85% -> -7.5% (delta=-2.5%)
    AS.setBaseContext({}, makeBaseEffectiveParams({ cashBufferToggle: true, drawdownTrigger: -5.0 }));
    AS.setSelectedFactors(['drawdown_trigger_pct']);
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ success_rate_pct: 80.0 }) },
      perFactorResults: {
        drawdown_trigger_pct: [
          { level: -2, metrics: makeBaseMetrics({ success_rate_pct: 95.0 }), modifiedValue: -15.0 },
          { level: -1, metrics: makeBaseMetrics({ success_rate_pct: 90.0 }), modifiedValue: -10.0 },
          { level: 1, metrics: makeBaseMetrics({ success_rate_pct: 80.0 }), modifiedValue: 0.0 },
          { level: 2, metrics: makeBaseMetrics({ success_rate_pct: 80.0 }), modifiedValue: 0.0 },
        ],
      },
    } as unknown as AnalysisResult);
    renderAnalysisTab();
    const cells = Array.from(document.querySelectorAll('#targetTableBody tr td')).map(td => td.textContent?.trim() || '');
    expect(cells[2]).toContain('-2.5');
    expect(cells[3]).toContain('-7.5');
  });

  it('selects minimum change on asymmetric non-monotonic two-solution curves and deterministic ascending-first on equidistant ties', () => {
    // Asymmetric: base=20 (80%), target=85%
    // [-1: 15 (82%), -2: 10 (90%)] -> 13.125 (dist=6.875)
    // [0: 20 (80%), +1: 25 (86%)] -> 24.167 (dist=4.167) -> picks +4.2 / 24.2
    AS.setBaseContext({}, makeBaseEffectiveParams({ volatility: 20.0 }));
    AS.setSelectedFactors(['volatility_pct']);
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ success_rate_pct: 80.0 }) },
      perFactorResults: {
        volatility_pct: [
          { level: -2, metrics: makeBaseMetrics({ success_rate_pct: 90.0 }), modifiedValue: 10.0 },
          { level: -1, metrics: makeBaseMetrics({ success_rate_pct: 82.0 }), modifiedValue: 15.0 },
          { level: 1, metrics: makeBaseMetrics({ success_rate_pct: 86.0 }), modifiedValue: 25.0 },
          { level: 2, metrics: makeBaseMetrics({ success_rate_pct: 92.0 }), modifiedValue: 30.0 },
        ],
      },
    } as unknown as AnalysisResult);
    renderAnalysisTab();
    let cells = Array.from(document.querySelectorAll('#targetTableBody tr td')).map(td => td.textContent?.trim() || '');
    expect(cells[2]).toContain('+4.2');
    expect(cells[3]).toContain('24.2');

    // Equidistant tie: base=20 (80%), -1=15 (85%), +1=25 (85%), target=85% -> deterministic ascending-first (15.0 / -5.0)
    AS.setAnalysisResult({
      baseScenario: { metrics: makeBaseMetrics({ success_rate_pct: 80.0 }) },
      perFactorResults: {
        volatility_pct: [
          { level: -2, metrics: makeBaseMetrics({ success_rate_pct: 90.0 }), modifiedValue: 10.0 },
          { level: -1, metrics: makeBaseMetrics({ success_rate_pct: 85.0 }), modifiedValue: 15.0 },
          { level: 1, metrics: makeBaseMetrics({ success_rate_pct: 85.0 }), modifiedValue: 25.0 },
          { level: 2, metrics: makeBaseMetrics({ success_rate_pct: 90.0 }), modifiedValue: 30.0 },
        ],
      },
    } as unknown as AnalysisResult);
    renderAnalysisTab();
    cells = Array.from(document.querySelectorAll('#targetTableBody tr td')).map(td => td.textContent?.trim() || '');
    expect(cells[2]).toContain('-5.0');
    expect(cells[3]).toContain('15.0');
  });

  it('keeps .lang-btn disabled after executeAnalysis completes while another tab holds the lock', async () => {
    _resetLangSwitchLockForTest();
    const langBtn = document.createElement('button');
    langBtn.className = 'lang-btn';
    document.body.appendChild(langBtn);

    const releaseOtherTab = acquireLangSwitchLock();
    expect(langBtn.disabled).toBe(true);

    AS.setBaseContext({}, makeBaseEffectiveParams());
    AS.setSelectedFactors(['expected_return_pct']);
    renderAnalysisTab();
    setupAnalysisEventDelegation();

    const runBtn = document.getElementById('runAnalysisBtn') as HTMLButtonElement;
    runBtn.click();

    await waitFor(() => {
      expect(AS.getAnalysisResult()).not.toBeNull();
    });

    // Other tab is still running -> .lang-btn must remain disabled
    expect(langBtn.disabled).toBe(true);

    // Other tab finishes -> .lang-btn re-enables
    releaseOtherTab();
    expect(langBtn.disabled).toBe(false);
    _resetLangSwitchLockForTest();
  });

  afterEach(() => {
    _resetLangSwitchLockForTest();
  });
});
