// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { initTooltips } from '../../src/app/ui-helpers.js';

function mockTooltipGeometry(
    trigger: HTMLElement,
    tooltip: HTMLElement,
    opts: { triggerTop: number; triggerBottom: number; triggerLeft: number; triggerWidth: number; tipHeight: number; tipWidth: number; viewportHeight: number; viewportWidth?: number }
): void {
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: opts.viewportHeight });
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: opts.viewportWidth ?? 1280 });
    trigger.getBoundingClientRect = () =>
        ({
            top: opts.triggerTop,
            bottom: opts.triggerBottom,
            left: opts.triggerLeft,
            right: opts.triggerLeft + opts.triggerWidth,
            width: opts.triggerWidth,
            height: opts.triggerBottom - opts.triggerTop,
            x: opts.triggerLeft,
            y: opts.triggerTop,
            toJSON: () => ({}),
        }) as DOMRect;
    Object.defineProperty(tooltip, 'offsetHeight', { configurable: true, value: opts.tipHeight });
    Object.defineProperty(tooltip, 'offsetWidth', { configurable: true, value: opts.tipWidth });
}

describe('initTooltips vertical flip and viewport clamping', () => {
    beforeEach(() => {
        document.body.innerHTML = `
            <div class="tooltip-container" tabindex="0">
                <span>i</span>
                <div class="tooltip-text">Tooltip body</div>
            </div>
        `;
        initTooltips();
    });

    it('positions tooltip above trigger when sufficient space exists above', () => {
        const trigger = document.querySelector('.tooltip-container') as HTMLElement;
        const tooltip = document.querySelector('#tooltip-container .tooltip-text') as HTMLElement;
        mockTooltipGeometry(trigger, tooltip, {
            triggerTop: 300,
            triggerBottom: 320,
            triggerLeft: 400,
            triggerWidth: 24,
            tipHeight: 100,
            tipWidth: 220,
            viewportHeight: 800,
        });

        trigger.dispatchEvent(new MouseEvent('mouseenter'));
        // 300 - 100 - 16 = 184px
        expect(tooltip.style.top).toBe('184px');
    });

    it('flips tooltip below trigger when top placement would clip above viewport', () => {
        const trigger = document.querySelector('.tooltip-container') as HTMLElement;
        const tooltip = document.querySelector('#tooltip-container .tooltip-text') as HTMLElement;
        mockTooltipGeometry(trigger, tooltip, {
            triggerTop: 60,
            triggerBottom: 80,
            triggerLeft: 400,
            triggerWidth: 24,
            tipHeight: 120,
            tipWidth: 220,
            viewportHeight: 800,
        });

        trigger.dispatchEvent(new MouseEvent('mouseenter'));
        // 60 - 120 - 16 = -76 (< 16) -> flips below: 80 + 16 = 96px
        expect(tooltip.style.top).toBe('96px');
    });

    it('clamps tooltip within viewport bottom margin on short viewports', () => {
        const trigger = document.querySelector('.tooltip-container') as HTMLElement;
        const tooltip = document.querySelector('#tooltip-container .tooltip-text') as HTMLElement;
        mockTooltipGeometry(trigger, tooltip, {
            triggerTop: 50,
            triggerBottom: 220,
            triggerLeft: 400,
            triggerWidth: 24,
            tipHeight: 140,
            tipWidth: 220,
            viewportHeight: 300,
        });

        trigger.dispatchEvent(new MouseEvent('mouseenter'));
        // Flip target 236 > maxTop (300 - 140 - 16 = 144) -> clamped to 144px
        expect(tooltip.style.top).toBe('144px');
    });
});
