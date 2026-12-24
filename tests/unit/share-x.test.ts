import { describe, it, expect, beforeEach } from 'vitest';
import { buildXShareText } from '../../src/app/actions.js';
import { setLanguage, t } from '../../src/i18n.js';

const X_MAX_WEIGHT = 280;
const X_TARGET_MAX_WEIGHT = 260; // >= 20-weight safety margin below X 280 limit
const X_URL_WEIGHT = 23;
const SAMPLE_SHARE_URL =
    'https://moriyama-eng.github.io/fire-simulator/?ra=1&cb=1000&ex=30&ret=10&vol=18&inf=2&y=30&seed=123456&auto=1';

/**
 * Calculates X (Twitter) weighted character length:
 * - Each https:// URL counts as a fixed 23 weights regardless of actual length.
 * - Basic ASCII / newlines (U+0000..U+00FF) count as 1 weight.
 * - Full-width CJK characters, symbols, and emojis (> U+00FF) count as 2 weights per code point.
 */
function countXWeightedLength(text: string): number {
    let urlCount = 0;
    const withoutUrls = text.replace(/https?:\/\/\S+/g, () => {
        urlCount += 1;
        return '';
    });
    let weight = urlCount * X_URL_WEIGHT;
    for (const ch of withoutUrls) {
        const cp = ch.codePointAt(0) ?? 0;
        weight += cp <= 0x00ff ? 1 : 2;
    }
    return weight;
}

describe('X share text formatting and weighted character limits', () => {
    beforeEach(() => {
        setLanguage('ja');
    });

    it('formats Japanese default scenario within 260 weights (>= 20 margin) and without double percent', () => {
        setLanguage('ja');
        const text = buildXShareText(
            {
                initialRiskAsset: 100_000_000,
                initialCashBuffer: 10_000_000,
                cashBufferToggle: true,
                monthlyExpense: 300_000,
                expectedReturn: 10.0,
                volatility: 18.0,
                inflationRate: 2.0,
                simYears: 30,
            },
            {
                successRate: 95.2,
                worst10MaxDd: -0.425,
                medianMaxUw: 50.4,
                worst10ConsecutiveSell: 30.0,
            },
            SAMPLE_SHARE_URL
        );

        expect(text).toContain('【FIREシミュレーション結果】');
        expect(text).toContain('1.0億円+現金1,000万円 | 月30万円 | 30年');
        expect(text).toContain('年率10.0% | ボラ18.0% | 物価2.0%');
        expect(text).toContain('最大下落(確率10%):-42.5%');
        expect(text).toContain('最長停滞(確率50%):4.2年');
        expect(text).toContain('元本割れ売却(確率10%):2.5年');
        expect(text).not.toContain('%%');
        expect(text).toContain('\n\n');
        const weight = countXWeightedLength(text);
        expect(weight).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);
        expect(X_MAX_WEIGHT - weight).toBeGreaterThanOrEqual(20);
    });

    it('outputs (現金なし) (JA) and (No Cash) (EN) when cashBufferToggle is false, ignoring hidden initialCashBuffer', () => {
        const baseParams = {
            initialRiskAsset: 100_000_000,
            initialCashBuffer: 10_000_000,
            cashBufferToggle: false,
            monthlyExpense: 300_000,
            expectedReturn: 10.0,
            volatility: 18.0,
            inflationRate: 2.0,
            simYears: 30,
        };
        const baseResult = {
            successRate: 88.4,
            worst10MaxDd: -0.52,
            medianMaxUw: 60,
            worst10ConsecutiveSell: 36,
        };

        setLanguage('ja');
        const jaText = buildXShareText(baseParams, baseResult, SAMPLE_SHARE_URL);
        expect(jaText).toContain('1.0億円(現金なし)');
        expect(jaText).not.toContain('1,000万円');
        expect(countXWeightedLength(jaText)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);

        setLanguage('en');
        const enText = buildXShareText(baseParams, baseResult, SAMPLE_SHARE_URL);
        expect(enText).toContain('[FIRE Simulation Result]');
        expect(enText).toContain('$1M (No Cash) | $3K/mo | 30 years');
        expect(enText).toContain('Ret 10.0% | Vol 18.0% | Inf 2.0%');
        expect(enText).toContain('Max DD (10% Prob): -52.0%');
        expect(enText).toContain('Underwater (50% Prob): 5.0 years');
        expect(enText).toContain('Loss-Sell (10% Prob): 3.0 years');
        expect(enText).not.toContain('P10');
        expect(enText).not.toContain('Prob.');
        expect(enText).not.toContain('$100K');
        expect(enText).not.toContain('%%');
        expect(countXWeightedLength(enText)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);
    });

    it('keeps UI-max worst-case scenarios within 260 weights (>= 20 margin) in both JA and EN', () => {
        const maxParams = {
            initialRiskAsset: 1_000_000_000,
            initialCashBuffer: 100_000_000,
            cashBufferToggle: true,
            monthlyExpense: 5_000_000,
            expectedReturn: 50.0,
            volatility: 80.0,
            inflationRate: 15.0,
            simYears: 60,
        };
        const worstResult = {
            successRate: 100.0,
            worst10MaxDd: -1.0,
            medianMaxUw: 720,
            worst10ConsecutiveSell: 720,
        };

        for (const lang of ['ja', 'en'] as const) {
            setLanguage(lang);
            const text = buildXShareText(maxParams, worstResult, SAMPLE_SHARE_URL);
            const weight = countXWeightedLength(text);
            expect(text).not.toContain('%%');
            expect(weight).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);
            expect(X_MAX_WEIGHT - weight).toBeGreaterThanOrEqual(20);
        }
    });

    it('keeps synthetic worst-case max-digit strings within 260 weights (>= 20 margin) in JA and EN', () => {
        setLanguage('ja');
        const jaSynthetic = t('share.x.template', [
            '10.0億円',
            '+現金10,000万円',
            '500万円',
            '60年',
            '50.0',
            '80.0',
            '15.0',
            '100.0',
            '-100.0',
            '60.0年',
            '60.0年',
            SAMPLE_SHARE_URL,
        ]);
        expect(countXWeightedLength(jaSynthetic)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);

        setLanguage('en');
        const enSynthetic = t('share.x.template', [
            '$10.0M',
            ' + Cash $1,000K',
            '$50K',
            '60 years',
            '50.0',
            '80.0',
            '15.0',
            '100.0',
            '-100.0',
            '60.0 years',
            '60.0 years',
            SAMPLE_SHARE_URL,
        ]);
        expect(countXWeightedLength(enSynthetic)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);
    });

    it('formats scheduled withdrawal change ON within 260 weights for JA and EN including max-digit and 0.5K worst cases', () => {
        const scheduledParams = {
            initialRiskAsset: 100_000_000,
            initialCashBuffer: 10_000_000,
            cashBufferToggle: true,
            monthlyExpense: 700_000,
            expenseChangeToggle: true,
            expenseChangeYear: 16,
            postChangeMonthlyExpense: 500_000,
            expectedReturn: 10.0,
            volatility: 18.0,
            inflationRate: 2.0,
            simYears: 30,
        };
        const result = {
            successRate: 95.2,
            worst10MaxDd: -0.425,
            medianMaxUw: 50.4,
            worst10ConsecutiveSell: 30.0,
        };

        setLanguage('ja');
        const jaText = buildXShareText(scheduledParams, result, SAMPLE_SHARE_URL);
        expect(jaText).toContain('月70→50万(16年目~)');
        expect(countXWeightedLength(jaText)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);

        setLanguage('en');
        const enText = buildXShareText(scheduledParams, result, SAMPLE_SHARE_URL);
        expect(enText).toContain('[FIRE Sim]');
        expect(enText).toContain('$7K→$5K/mo(Yr16+) | 30y');
        expect(countXWeightedLength(enText)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);

        // Max-digit worst cases (0.5K step in EN, 500 man in JA, Year 60)
        const worstParams = {
            initialRiskAsset: 990_000_000,
            initialCashBuffer: 99_500_000,
            cashBufferToggle: true,
            monthlyExpense: 4_950_000,
            expenseChangeToggle: true,
            expenseChangeYear: 60,
            postChangeMonthlyExpense: 4_950_000,
            expectedReturn: 50.0,
            volatility: 80.0,
            inflationRate: 15.0,
            simYears: 60,
        };
        const worstResult = {
            successRate: 100.0,
            worst10MaxDd: -1.0,
            medianMaxUw: 720,
            worst10ConsecutiveSell: 720,
        };

        setLanguage('ja');
        const jaWorst = buildXShareText(
            { ...worstParams, initialRiskAsset: 1_000_000_000, initialCashBuffer: 100_000_000, monthlyExpense: 5_000_000, postChangeMonthlyExpense: 5_000_000 },
            worstResult,
            SAMPLE_SHARE_URL
        );
        expect(jaWorst).toContain('月500→500万(60年目~)');
        expect(countXWeightedLength(jaWorst)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);

        // JA decimal worst case (499.5 -> 499.5 man, Year 60)
        const jaDecimalWorst = buildXShareText(
            { ...worstParams, initialRiskAsset: 1_000_000_000, initialCashBuffer: 100_000_000, monthlyExpense: 4_995_000, postChangeMonthlyExpense: 4_995_000 },
            worstResult,
            SAMPLE_SHARE_URL
        );
        expect(jaDecimalWorst).toContain('月499.5→499.5万(60年目~)');
        expect(countXWeightedLength(jaDecimalWorst)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);

        setLanguage('en');
        const enWorst = buildXShareText(worstParams, worstResult, SAMPLE_SHARE_URL);
        expect(enWorst).toContain('$49.5K→$49.5K/mo(Yr60+) | 60y');
        expect(countXWeightedLength(enWorst)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);

        // Synthetic max-digit strings
        const enSynthScheduled = t('share.x.template.scheduled', [
            '$10.0M', ' + Cash $1,000K', '$49.5K→$49.5K/mo(Yr60+)', '60y',
            '50.0', '80.0', '15.0', '100.0', '-100.0', '60.0 years', '60.0 years', SAMPLE_SHARE_URL,
        ]);
        expect(countXWeightedLength(enSynthScheduled)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);
    });

    it('preserves JA 1-decimal and formats EN $0 / tiny amounts without $0K in both OFF and ON modes within 260 weights', () => {
        const result = {
            successRate: 95.2,
            worst10MaxDd: -0.425,
            medianMaxUw: 50.4,
            worst10ConsecutiveSell: 30.0,
        };
        const base = {
            initialRiskAsset: 1_000_000_000,
            initialCashBuffer: 100_000_000,
            cashBufferToggle: true,
            monthlyExpense: 4_995_000, // 4,995,000 JPY (499.5 man-yen)
            expectedReturn: 50.0,
            volatility: 80.0,
            inflationRate: 15.0,
            simYears: 60,
        };

        // OFF mode JA decimal max-digit
        setLanguage('ja');
        const jaOffDecimal = buildXShareText(base, result, SAMPLE_SHARE_URL);
        expect(jaOffDecimal).toContain('月499.5万円');
        expect(countXWeightedLength(jaOffDecimal)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);

        // OFF mode EN decimal & tiny value ($20 = 2000 JPY -> $0, never $0K)
        setLanguage('en');
        const enOffDecimal = buildXShareText({ ...base, monthlyExpense: 4_950_000 }, result, SAMPLE_SHARE_URL);
        expect(enOffDecimal).toContain('$49.5K/mo');
        expect(countXWeightedLength(enOffDecimal)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);

        const enOffTiny = buildXShareText({ ...base, monthlyExpense: 2_000 }, result, SAMPLE_SHARE_URL);
        expect(enOffTiny).toContain('$0/mo');
        expect(enOffTiny).not.toContain('$0K');

        // ON mode EN tiny value ($20 -> $0, never $0K)
        const enOnTiny = buildXShareText(
            { ...base, monthlyExpense: 300_000, expenseChangeToggle: true, expenseChangeYear: 16, postChangeMonthlyExpense: 2_000 },
            result,
            SAMPLE_SHARE_URL
        );
        expect(enOnTiny).toContain('$3K→$0/mo(Yr16+)');
        expect(enOnTiny).not.toContain('$0K');
        expect(countXWeightedLength(enOnTiny)).toBeLessThanOrEqual(X_TARGET_MAX_WEIGHT);
    });
});
