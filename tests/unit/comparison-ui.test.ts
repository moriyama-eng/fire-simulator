// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import {
    convertJPYToDisplayValue,
    convertDisplayValueToJPY,
    getLocalizedInputBounds,
} from '../../src/comparison-ui.js';

describe('comparison-ui helpers', () => {
    describe('convertJPYToDisplayValue', () => {
        it('Returns value as-is when no unit', () => {
            expect(convertJPYToDisplayValue(85.5, '%')).toBe(85.5);
            expect(convertJPYToDisplayValue(5, 'unit.multiplier')).toBe(5);
            expect(convertJPYToDisplayValue(10000, undefined)).toBe(10000);
        });
        it('Returns 0 for undefined/null', () => {
            expect(convertJPYToDisplayValue(undefined, 'unit.oku')).toBe(0);
            expect(convertJPYToDisplayValue(null, 'unit.man')).toBe(0);
        });
        it('Handles numeric strings correctly', () => {
            expect(convertJPYToDisplayValue('100000000', 'unit.oku')).toBe(1.0);
            expect(convertJPYToDisplayValue('invalid', 'unit.oku')).toBe(0);
        });
    });

    describe('convertDisplayValueToJPY', () => {
        it('Returns value as-is when no unit', () => {
            expect(convertDisplayValueToJPY(85.5, '%')).toBe(85.5);
            expect(convertDisplayValueToJPY(5, 'unit.multiplier')).toBe(5);
        });
        it('Returns 0 for invalid values', () => {
            expect(convertDisplayValueToJPY('invalid', 'unit.oku')).toBe(0);
            expect(convertDisplayValueToJPY(NaN, 'unit.man')).toBe(0);
        });
    });

    describe('Inverse conversion consistency (100 yen = $1 fixed rate)', () => {
        const testCases = [
            { jpy: 100000000, unitKey: 'unit.oku', expectedDisplay: 1.0 },
            { jpy: 150000000, unitKey: 'unit.oku', expectedDisplay: 1.5 },
            { jpy: 10000000, unitKey: 'unit.man', expectedDisplay: 100 },
            { jpy: 300000, unitKey: 'unit.man', expectedDisplay: 3 },
        ];
        for (const tc of testCases) {
            it(`JPY ${tc.jpy} -> display value -> JPY matches (${tc.unitKey})`, () => {
                const display = convertJPYToDisplayValue(tc.jpy, tc.unitKey);
                expect(display).toBeCloseTo(tc.expectedDisplay, 6);
                const backToJpy = convertDisplayValueToJPY(display, tc.unitKey);
                expect(backToJpy).toBe(tc.jpy);
            });
        }
        it('Non-currency parameters are not converted', () => {
            const value = 85.5;
            const display = convertJPYToDisplayValue(value, '%');
            expect(display).toBe(value);
            const back = convertDisplayValueToJPY(display, '%');
            expect(back).toBe(value);
        });
    });

    describe('getLocalizedInputBounds', () => {
        const mockRowDefs: Record<string, { key: string; labelKey?: string; step?: number; min?: number; max?: number }> = {
            initial_risk_asset: { key: 'initial_risk_asset', labelKey: '', step: 0.1, min: 0, max: 10 },
            initial_cash_buffer: { key: 'initial_cash_buffer', labelKey: '', step: 500, min: 0, max: 10000 },
            monthly_expense: { key: 'monthly_expense', labelKey: '', step: 5, min: 0, max: 500 },
            target_asset_ratio: { key: 'target_asset_ratio', labelKey: '', step: 1, min: 0, max: 500 },
            other_param: { key: 'other', labelKey: '', step: 1, min: -100, max: 0 },
        };
        it('Returns original value in Japanese mode', () => {
            expect(getLocalizedInputBounds(mockRowDefs.initial_cash_buffer!, false)).toEqual({ step: 500, min: 0, max: 10000 });
        });
        it('initial_risk_asset is converted correctly in English mode', () => {
            expect(getLocalizedInputBounds(mockRowDefs.initial_risk_asset!, true)).toEqual({ step: 0.1, min: 0, max: 10 });
        });
        it('initial_cash_buffer is converted correctly in English mode', () => {
            expect(getLocalizedInputBounds(mockRowDefs.initial_cash_buffer!, true)).toEqual({ step: 50, min: 0, max: 1000 });
        });
        it('monthly_expense is converted correctly in English mode', () => {
            expect(getLocalizedInputBounds(mockRowDefs.monthly_expense!, true)).toEqual({ step: 0.5, min: 0, max: 50 });
        });
        it('post_change_monthly_expense is converted correctly in English mode', () => {
            expect(getLocalizedInputBounds({ key: 'post_change_monthly_expense', step: 5, min: 0, max: 500 }, true)).toEqual({ step: 0.5, min: 0, max: 50 });
            expect(getLocalizedInputBounds({ key: 'post_change_monthly_expense', step: 5, min: 0, max: 500 }, false)).toEqual({ step: 5, min: 0, max: 500 });
        });
        it('Non-currency parameter (target_asset_ratio) is not converted even in English mode', () => {
            expect(getLocalizedInputBounds(mockRowDefs.target_asset_ratio!, true)).toEqual({ step: 1, min: 0, max: 500 });
        });
        it('Non-currency parameters are not converted even in English mode', () => {
            expect(getLocalizedInputBounds(mockRowDefs.other_param!, true)).toEqual({ step: 1, min: -100, max: 0 });
        });
    });
});
