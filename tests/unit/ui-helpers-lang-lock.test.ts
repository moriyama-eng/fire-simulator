// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
    acquireLangSwitchLock,
    setLangButtonsDisabled,
    _resetLangSwitchLockForTest,
} from '../../src/app/ui-helpers.js';

describe('acquireLangSwitchLock (reference-counted language switcher guard)', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <button class="lang-btn" data-lang="ja">日本語</button>
            <button class="lang-btn" data-lang="en">English</button>
        `;
        _resetLangSwitchLockForTest();
    });

    afterEach(() => {
        _resetLangSwitchLockForTest();
        vi.unstubAllGlobals();
    });

    const getLangButtons = (): HTMLButtonElement[] =>
        Array.from(document.querySelectorAll<HTMLButtonElement>('.lang-btn'));

    it('keeps .lang-btn disabled while concurrent locks remain and re-enables only after the last release', () => {
        const releaseA = acquireLangSwitchLock();
        const releaseB = acquireLangSwitchLock();

        expect(getLangButtons().every(btn => btn.disabled)).toBe(true);

        // First simulation finishes while second is still running
        releaseA();
        expect(getLangButtons().every(btn => btn.disabled)).toBe(true);

        // Second simulation finishes -> buttons re-enable
        releaseB();
        expect(getLangButtons().every(btn => !btn.disabled)).toBe(true);
    });

    it('treats duplicate release() calls as idempotent no-ops and does not unlock other holders', () => {
        const releaseA = acquireLangSwitchLock();
        const releaseB = acquireLangSwitchLock();

        releaseA();
        releaseA(); // duplicate release must not decrement count for B
        releaseA();
        expect(getLangButtons().every(btn => btn.disabled)).toBe(true);

        releaseB();
        expect(getLangButtons().every(btn => !btn.disabled)).toBe(true);
    });

    it('_resetLangSwitchLockForTest clears leaked lock count and re-enables buttons', () => {
        acquireLangSwitchLock();
        acquireLangSwitchLock();
        expect(getLangButtons().every(btn => btn.disabled)).toBe(true);

        _resetLangSwitchLockForTest();
        expect(getLangButtons().every(btn => !btn.disabled)).toBe(true);

        // Subsequent single lock/release cycle works cleanly from 0
        const release = acquireLangSwitchLock();
        expect(getLangButtons().every(btn => btn.disabled)).toBe(true);
        release();
        expect(getLangButtons().every(btn => !btn.disabled)).toBe(true);
    });

    it('operates safely in non-DOM (Node) environments when document is undefined', () => {
        vi.stubGlobal('document', undefined);
        try {
            expect(() => setLangButtonsDisabled(true)).not.toThrow();
            const releaseA = acquireLangSwitchLock();
            const releaseB = acquireLangSwitchLock();
            expect(() => releaseA()).not.toThrow();
            expect(() => releaseA()).not.toThrow();
            expect(() => releaseB()).not.toThrow();
            expect(() => _resetLangSwitchLockForTest()).not.toThrow();
        } finally {
            vi.unstubAllGlobals();
        }
    });
});
