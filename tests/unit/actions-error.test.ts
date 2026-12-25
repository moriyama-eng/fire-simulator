import { describe, it, expect, beforeEach } from 'vitest';
import { formatSimulationAlertMessage } from '../../src/app/actions.js';
import { setLanguage, t } from '../../src/i18n.js';

describe('formatSimulationAlertMessage', () => {
    beforeEach(() => {
        setLanguage('ja');
    });

    it('avoids duplicate error prefix when error.simFailed is thrown in JA and EN', () => {
        expect(formatSimulationAlertMessage(new Error('error.simFailed'))).toBe(
            'シミュレーション中にエラーが発生しました。'
        );

        setLanguage('en');
        expect(formatSimulationAlertMessage(new Error('error.simFailed'))).toBe(
            'Simulation error occurred.'
        );
    });

    it('includes localized prefix and reason detail for distinct errors and i18n error keys', () => {
        const rangeErr = new RangeError('simPaths must be positive');
        expect(formatSimulationAlertMessage(rangeErr)).toBe(
            `${t('error.simulationFailed')}: simPaths must be positive`
        );

        expect(formatSimulationAlertMessage(new Error('error.noBase'))).toBe(
            `${t('error.simulationFailed')}: ${t('error.noBase')}`
        );

        setLanguage('en');
        expect(formatSimulationAlertMessage(rangeErr)).toBe(
            'Simulation failed: simPaths must be positive'
        );
    });

    it('deduplicates when reason equals or starts with the localized failure prefix', () => {
        const jaPrefix = t('error.simulationFailed');
        expect(formatSimulationAlertMessage(new Error(jaPrefix))).toBe(jaPrefix);
        expect(formatSimulationAlertMessage(new Error(`${jaPrefix}: worker crashed`))).toBe(
            `${jaPrefix}: worker crashed`
        );

        setLanguage('en');
        const enPrefix = t('error.simulationFailed');
        expect(formatSimulationAlertMessage(new Error(enPrefix))).toBe(enPrefix);
        expect(formatSimulationAlertMessage(new Error(`${enPrefix}: worker crashed`))).toBe(
            `${enPrefix}: worker crashed`
        );
    });

    it('handles non-Error values (string, empty string, null, undefined) safely', () => {
        expect(formatSimulationAlertMessage('raw failure')).toBe(
            `${t('error.simulationFailed')}: raw failure`
        );
        expect(formatSimulationAlertMessage('')).toBe(t('error.simulationFailed'));
        expect(formatSimulationAlertMessage(null)).toBe(
            `${t('error.simulationFailed')}: null`
        );
        expect(formatSimulationAlertMessage(undefined)).toBe(
            `${t('error.simulationFailed')}: undefined`
        );
    });
});
