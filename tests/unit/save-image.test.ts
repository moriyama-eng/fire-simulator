// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { saveImage } from '../../src/app/actions.js';
import { setLastSimResult, setIsRunning, setIsResultDirty, setAssetChart } from '../../src/app/state.js';
import { setLanguage } from '../../src/i18n.js';
import type { AggregatedMetrics } from '../../src/types/simulation.js';

function setupCaptureDom(): void {
    document.body.innerHTML = `
        <button id="saveImageBtn">Save Image</button>
        <input id="initialRiskAssetNum" value="1.0" />
        <input id="initialCashBufferNum" value="1000" />
        <input id="monthlyExpenseNum" value="25.5" />
        <input type="checkbox" id="expenseChangeToggle" />
        <input id="expenseChangeYearNum" value="16" />
        <input id="postChangeMonthlyExpenseNum" value="20" />
        <input id="expectedReturnNum" value="10.0" />
        <input id="volatilityNum" value="18.0" />
        <input id="inflationRateNum" value="2.0" />
        <input id="simYearsNum" value="30" />
        <input id="simPathsNum" value="10000" />
        <input type="checkbox" id="cashBufferToggle" checked />
        <input type="checkbox" id="guardrailToggle" />
        <input id="targetAssetRatioNum" value="100" />
        <span id="uiExecTime">2026/12/14 12:00</span>
        <div id="chartCard">
            <div id="chartContainer">
                <canvas id="assetChartCanvas"></canvas>
            </div>
        </div>
        <div id="captureContainer">
            <span id="capExecTime"></span>
            <span id="capRiskAsset"></span>
            <span id="capCash"></span>
            <span id="capExpenseLabel"></span>
            <span id="capExpense" class="text-[26px]"></span>
            <span id="capModel"></span>
            <span id="capReturnVol"></span>
            <span id="capInf"></span>
            <span id="capYears"></span>
            <span id="capGuardrail"></span>
            <span id="capFooterUrl"></span>
            <span id="capSuccess"></span>
            <span id="capMedian"></span>
            <span id="capTargetMaintainRate"></span>
            <span id="capTargetRatio"></span>
            <span id="capWorst10Dd"></span>
            <span id="capMedianUw"></span>
            <span id="capWorst10Sell"></span>
            <img id="capChartImg" />
        </div>
    `;
    const canvas = document.getElementById('assetChartCanvas') as HTMLCanvasElement;
    canvas.toDataURL = vi.fn(() => 'data:image/png;base64,chart');
}

const dummyResult = {
    successRate: 95.2,
    finalMedian: 200_000_000,
    targetAssetMaintainRate: 88.5,
    worst10MaxDd: -0.425,
    worst5MaxDd: -0.55,
    medianMaxUw: 50.4,
    worst10MaxUw: 90.0,
    worst10ConsecutiveSell: 30.0,
    modelType: 'log-normal',
    usedDf: 4.0,
    usedSeed: 123456,
    dataLen: 361,
    totalPercentileData: [],
    cashPercentileData: [],
    maxDdPerPath: new Float32Array(0),
    maxUwPerPath: new Float32Array(0),
    belowInitPeriods: new Float32Array(0),
    consecutiveSellPeriods: new Float32Array(0),
} as unknown as AggregatedMetrics;

describe('saveImage()', () => {
    let html2canvasMock: ReturnType<typeof vi.fn>;
    let origAlert: typeof window.alert;

    beforeEach(() => {
        vi.useFakeTimers();
        setLanguage('ja');
        setupCaptureDom();
        setLastSimResult(dummyResult);
        setIsRunning(false);
        setIsResultDirty(false);
        setAssetChart(null);
        html2canvasMock = vi.fn().mockResolvedValue({
            toDataURL: () => 'data:image/png;base64,captured',
        });
        (window as unknown as { html2canvas?: unknown }).html2canvas = html2canvasMock;
        origAlert = window.alert;
        window.alert = vi.fn();
    });

    afterEach(() => {
        vi.useRealTimers();
        setLanguage('ja');
        setLastSimResult(null);
        setIsRunning(false);
        setIsResultDirty(false);
        delete (window as unknown as { html2canvas?: unknown }).html2canvas;
        window.alert = origAlert;
        vi.restoreAllMocks();
    });

    it('returns early without invoking html2canvas when isResultDirty is true', async () => {
        setIsResultDirty(true);
        await saveImage();
        expect(html2canvasMock).not.toHaveBeenCalled();
    });

    it('formats scheduled change ON (text-[22px], compact, $0 for tiny values) and restores OFF (text-[26px], JA 1-decimal)', async () => {
        const toggle = document.getElementById('expenseChangeToggle') as HTMLInputElement;
        const monthlyInput = document.getElementById('monthlyExpenseNum') as HTMLInputElement;
        const postInput = document.getElementById('postChangeMonthlyExpenseNum') as HTMLInputElement;
        const capExpense = document.getElementById('capExpense')!;
        const capExpenseLabel = document.getElementById('capExpenseLabel')!;

        // 1. Scheduled change ON in EN with tiny post value ($20 = 0.02K -> $0, never $0K)
        setLanguage('en');
        toggle.checked = true;
        monthlyInput.value = '3';
        postInput.value = '0.02';
        const pOn = saveImage();
        await vi.advanceTimersByTimeAsync(2500);
        await pOn;

        expect(html2canvasMock).toHaveBeenCalledTimes(1);
        expect(capExpenseLabel.textContent).toBe('Withdrawal:');
        expect(capExpense.classList.contains('text-[22px]')).toBe(true);
        expect(capExpense.classList.contains('text-[26px]')).toBe(false);
        expect(capExpense.textContent).toBe('$3K→$0(Yr16+)');
        expect(capExpense.textContent).not.toContain('$0K');

        // 2. Scheduled change OFF in JA with 25.5 man-yen -> preserves 1 decimal and restores text-[26px]
        setLanguage('ja');
        toggle.checked = false;
        monthlyInput.value = '25.5';
        const pOff = saveImage();
        await vi.advanceTimersByTimeAsync(2500);
        await pOff;

        expect(html2canvasMock).toHaveBeenCalledTimes(2);
        expect(capExpenseLabel.textContent).toBe('月間取崩し:');
        expect(capExpense.classList.contains('text-[26px]')).toBe(true);
        expect(capExpense.classList.contains('text-[22px]')).toBe(false);
        expect(capExpense.textContent).toBe('25.5万円');
    });
});
