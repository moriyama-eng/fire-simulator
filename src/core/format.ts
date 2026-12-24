// ====================================================================
// src/core/format.ts
// ====================================================================

/**
 * Sanitizes a comma-separated percentile string into up to 5 deduplicated, ascending
 * integer values in `[1, 99]`. Falls back to `"10, 30, 50, 70, 90"` when no valid entry remains.
 */
export function formatPercentileInput(rawInput: string): string {
    const parsed = rawInput.split(',').map(s => Number(s.trim()))
        .filter(n => Number.isInteger(n) && n >= 1 && n <= 99);
    const unique = [...new Set(parsed)].sort((a, b) => a - b).slice(0, 5);
    const result = unique.length > 0 ? unique : [10, 30, 50, 70, 90];
    return result.join(', ');
}

/**
 * Parses a comma-separated percentile string via `formatPercentileInput` into a sorted `number[]`.
 */
export function parsePercentiles(rawInput: string): number[] {
    const formatted = formatPercentileInput(rawInput);
    return formatted.split(',').map(s => Number(s.trim())).filter(n => Number.isFinite(n));
}
