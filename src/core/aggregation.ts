// ====================================================================
// src/core/aggregation.ts
// ====================================================================

import { multiSelectTrue, quickselectSafe } from './percentile.js';
import type { AggregatedMetrics, AggregateProductionOptions } from '../types/simulation.js';

/**
 * Transposes a flat path-major Float32 buffer (`simPaths * dataLen`) into
 * a time-major array of `dataLen` Float32Arrays of length `simPaths`.
 */
export function transposeFlat(
    buffer: ArrayBufferLike,
    simPaths: number,
    dataLen: number
): Float32Array[] {
    const result: Float32Array[] = new Array(dataLen);
    const flatArray = new Float32Array(buffer);
    for (let t = 0; t < dataLen; t++) result[t] = new Float32Array(simPaths);
    for (let p = 0; p < simPaths; p++) {
        const base = p * dataLen;
        for (let t = 0; t < dataLen; t++) result[t][p] = flatArray[base + t];
    }
    return result;
}

// Sequential transposition method for memory efficiency.
// Calculate and release each of the three types of buffers (total assets, cash, drawdown) one at a time.
export function aggregateResultsProduction({
    totalsBuffer, cashesBuffer, ddsBuffer,
    maxDdPerPath, maxUwPerPath,
    belowInitPeriods,        // Longest consecutive period below initial total assets per path (months)
    consecutiveSellPeriods,  // Longest consecutive risk asset sell period while below initial total assets per path (months)
    simPaths, dataLen, percentiles, bankruptCount,
    targetAssetRatio,
    initialTotalAssets
}: AggregateProductionOptions): AggregatedMetrics {
    const totalPercentileData = percentiles.map(() => new Float32Array(dataLen));
    const cashPercentileData = percentiles.map(() => new Float32Array(dataLen));
    const ddPercentileData = percentiles.map(() => new Float32Array(dataLen));

    // Ensure non-decreasing ks for multiSelectTrue while preserving caller percentile order
    const sortedOrder = percentiles
        .map((p, idx) => ({ p, idx }))
        .sort((a, b) => a.p - b.p);
    const ks = new Int32Array(sortedOrder.length);
    for (let i = 0; i < sortedOrder.length; i++) {
        ks[i] = Math.floor((sortedOrder[i].p / 100) * (simPaths - 1));
    }

    const workBuffer = new Float32Array(simPaths);
    const resultBuf = new Float32Array(sortedOrder.length);

    if (ks.length > 0) {
        // Percentile calculation for total assets (totals)
        {
            const totalT = transposeFlat(totalsBuffer, simPaths, dataLen);
            for (let t = 0; t < dataLen; t++) {
                workBuffer.set(totalT[t]);
                multiSelectTrue(workBuffer, ks, resultBuf);
                for (let i = 0; i < ks.length; i++) totalPercentileData[sortedOrder[i].idx][t] = resultBuf[i];
            }
            // totalT is released when this scope exits
        }

        // Percentile calculation for cash buffer (cashes)
        {
            const cashT = transposeFlat(cashesBuffer, simPaths, dataLen);
            for (let t = 0; t < dataLen; t++) {
                workBuffer.set(cashT[t]);
                multiSelectTrue(workBuffer, ks, resultBuf);
                for (let i = 0; i < ks.length; i++) cashPercentileData[sortedOrder[i].idx][t] = resultBuf[i];
            }
        }

        // Percentile calculation for drawdown (dds)
        {
            const ddT = transposeFlat(ddsBuffer, simPaths, dataLen);
            for (let t = 0; t < dataLen; t++) {
                workBuffer.set(ddT[t]);
                multiSelectTrue(workBuffer, ks, resultBuf);
                for (let i = 0; i < ks.length; i++) ddPercentileData[sortedOrder[i].idx][t] = resultBuf[i];
            }
        }
    }

    // Create copies to protect from destructive in-place operations (quickselect).
    // Drawdowns are non-positive ([-1, 0]), so lower quantiles (0.05 / 0.10) represent worst cases;
    // underwater and loss-sell durations are non-negative (months), so upper quantile (0.90) is worst 10%.
    const ddCopy = Float32Array.from(maxDdPerPath);
    const uwCopy = Float32Array.from(maxUwPerPath);
    const worst5Idx = Math.floor(0.05 * (simPaths - 1));
    const worst10Idx = Math.floor(0.10 * (simPaths - 1));
    const medianIdx = Math.floor(0.50 * (simPaths - 1));
    const worst10UwIdx = Math.floor(0.90 * (simPaths - 1));

    const worst5MaxDd = quickselectSafe(ddCopy, worst5Idx, 0, ddCopy.length - 1);
    const worst10MaxDd = quickselectSafe(ddCopy, worst10Idx, 0, ddCopy.length - 1);
    const medianMaxUw = quickselectSafe(uwCopy, medianIdx, 0, uwCopy.length - 1);
    const worst10MaxUw = quickselectSafe(uwCopy, worst10UwIdx, 0, uwCopy.length - 1);

    let worst10ConsecutiveSell = 0;
    if (consecutiveSellPeriods && consecutiveSellPeriods.length > 0) {
        const sellCopy = Float32Array.from(consecutiveSellPeriods);
        const worst10SellIdx = Math.min(worst10UwIdx, sellCopy.length - 1);
        worst10ConsecutiveSell = quickselectSafe(sellCopy, worst10SellIdx, 0, sellCopy.length - 1);
    }

    // Calculation of target asset maintenance probability
    // targetThreshold = initialTotalAssets * (targetAssetRatio / 100)
    // Determine if the total assets in the final month (index dataLen-1) are at or above the threshold
    // Note: Do not change the successRate calculation formula (added as a separate indicator)
    const targetThreshold = initialTotalAssets * (targetAssetRatio / 100);
    let maintainCount = 0;
    const totalsArray = new Float32Array(totalsBuffer);
    const finalMonthTotals = new Float32Array(simPaths);
    for (let p = 0; p < simPaths; p++) {
        const finalAsset = totalsArray[p * dataLen + (dataLen - 1)];
        finalMonthTotals[p] = finalAsset;
        if (finalAsset >= targetThreshold) {
            maintainCount++;
        }
    }
    const targetAssetMaintainRate = (maintainCount / simPaths) * 100;

    const medianPIdx = percentiles.indexOf(50);
    const finalMedian = medianPIdx !== -1
        ? totalPercentileData[medianPIdx][dataLen - 1]
        : quickselectSafe(finalMonthTotals, medianIdx, 0, finalMonthTotals.length - 1);

    const toFloat32Array = (arr: Float32Array | ArrayLike<number> | undefined, len: number): Float32Array => {
        if (arr instanceof Float32Array) return arr;
        return arr ? Float32Array.from(arr) : new Float32Array(len);
    };

    return {
        percentiles,
        totalPercentileData,
        cashPercentileData,
        ddPercentileData,
        successRate: ((simPaths - bankruptCount) / simPaths * 100),
        finalMedian,
        worst10MaxDd, worst5MaxDd,
        medianMaxUw, worst10MaxUw,
        worst10ConsecutiveSell,
        maxDdPerPath: toFloat32Array(maxDdPerPath, simPaths),
        maxUwPerPath: toFloat32Array(maxUwPerPath, simPaths),
        belowInitPeriods: toFloat32Array(belowInitPeriods, simPaths),
        consecutiveSellPeriods: toFloat32Array(consecutiveSellPeriods, simPaths),
        params: { simPaths, totalMonths: dataLen - 1 },
        dataLen,
        targetAssetMaintainRate,
        targetAssetRatio
    };
}
