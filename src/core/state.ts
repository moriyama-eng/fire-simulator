// ====================================================================
// src/core/state.ts
// Dirty state management and button control
// Note: The warning badge on the summary card is handled by the markInputChanged wrapper in app/actions.ts.
//       Therefore, this module provides only basic flag operations and button control.
// ====================================================================

function getTooltipDirty(): string {
    if (typeof globalThis !== 'undefined' && typeof (globalThis as unknown as { __t?: (k: string) => string }).__t === 'function') {
        return (globalThis as unknown as { __t: (k: string) => string }).__t('button.tooltipDirty');
    }
    const lang = (typeof globalThis !== 'undefined' && globalThis.__currentLang) ? globalThis.__currentLang : 'ja';
    return lang === 'en'
        ? 'Input changed. Run simulation again.'
        : '\u5165\u529b\u6761\u4ef6\u304c\u5909\u66f4\u3055\u308c\u307e\u3057\u305f\u3002\u518d\u5ea6\u30b7\u30df\u30e5\u30ec\u30fc\u30b7\u30e7\u30f3\u3092\u5b9f\u884c\u3057\u3066\u304f\u3060\u3055\u3044\u3002';
}

let isResultDirty = false;

/** Returns whether inputs have been modified since the last completed simulation. */
export function getIsResultDirty(): boolean {
    return isResultDirty;
}

/** Updates the internal dirty flag without modifying DOM buttons. */
export function setDirty(value: boolean): void {
    isResultDirty = value;
}

/** Marks current results as stale and disables all four result-dependent action buttons. */
export function markInputChanged(): void {
    setDirty(true);
    setButtonsEnabledForResult(false);
}

/** Marks current results as fresh and enables all four result-dependent action buttons. */
export function markResultClean(): void {
    setDirty(false);
    setButtonsEnabledForResult(true);
}

/** Enables or disables the four result-dependent UI buttons (`shareXBtn`, `saveImageBtn`, `openCompareTabBtn`, `copySimUrlBtn`). */
export function setButtonsEnabledForResult(enabled: boolean): void {
    if (typeof document === 'undefined') return;
    const btnIds = ['shareXBtn', 'saveImageBtn', 'openCompareTabBtn', 'copySimUrlBtn'];
    btnIds.forEach(id => {
        const btn = document.getElementById(id) as HTMLButtonElement | null;
        if (!btn) return;
        btn.disabled = !enabled;
        btn.title = enabled ? '' : getTooltipDirty();
    });
}
