// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { marked } from 'marked';
import { renderDocTokens, setActiveNavLink, makeSlug, renderMath, scrollToHashTarget, getTableColTier, updateScrollableIndicators } from '../../src/docs-app.js';

describe('docs-render DOM tree builder', () => {
  it('drops raw html tokens, script tags, and iframes completely', () => {
    const dirtyMd = `
# Title

<script>window.pwned = true;</script>
<iframe src="https://evil.com"></iframe>
<p style="color:red">Normal text with <b>bold</b> html tag</p>

[Normal Link](https://example.com)
`;
    const tokens = marked.lexer(dirtyMd);
    const { container } = renderDocTokens(tokens, 'guide', 'http://localhost:5173/docs.html');

    expect(container.querySelectorAll('script').length).toBe(0);
    expect(container.querySelectorAll('iframe').length).toBe(0);
    expect(container.textContent).not.toContain('window.pwned');
    expect(container.textContent).not.toContain('https://evil.com');
  });

  it('omits dangerous links href and marks them aria-disabled', () => {
    const md = `[Attack](javascript:alert(1))`;
    const tokens = marked.lexer(md);
    const { container } = renderDocTokens(tokens, 'guide', 'http://localhost:5173/docs.html');

    const a = container.querySelector('a');
    expect(a).not.toBeNull();
    expect(a?.hasAttribute('href')).toBe(false);
    expect(a?.getAttribute('aria-disabled')).toBe('true');
  });

  it('omits invalid or dangerous images entirely', () => {
    const md = `
![Evil Image](/absolute/path.png)
![Internal](../internal/secret.png)
![Valid](../assets/readme/fire-simulator-overview.png)
`;
    const tokens = marked.lexer(md);
    const { container } = renderDocTokens(tokens, 'guide', 'http://localhost:5173/docs.html');

    const imgs = container.querySelectorAll('img');
    expect(imgs.length).toBe(1);
    expect(imgs[0].getAttribute('src')).toBe('/docs/assets/readme/fire-simulator-overview.png');
  });

  it('generates deterministic heading slugs and disambiguates collisions', () => {
    const counts = new Map<string, number>();
    expect(makeSlug('Prerequisites', counts)).toBe('prerequisites');
    expect(makeSlug('Prerequisites', counts)).toBe('prerequisites-1');
    expect(makeSlug('Prerequisites', counts)).toBe('prerequisites-2');
    expect(makeSlug('日本語 セクション', counts)).toBe('日本語-セクション');
  });

  describe('setActiveNavLink', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <div id="nav-list">
          <a class="nav-link active" data-doc="guide/overview" aria-current="page">Overview</a>
          <a class="nav-link" data-doc="guide/getting-started">Getting Started</a>
          <a class="nav-link" data-doc="reference/headless-api">Headless API</a>
        </div>
      `;
    });

    it('clears active and aria-current from old links and assigns to target link', () => {
      setActiveNavLink('guide/getting-started');

      const oldLink = document.querySelector('[data-doc="guide/overview"]');
      const newLink = document.querySelector('[data-doc="guide/getting-started"]');
      const otherLink = document.querySelector('[data-doc="reference/headless-api"]');

      expect(oldLink?.classList.contains('active')).toBe(false);
      expect(oldLink?.hasAttribute('aria-current')).toBe(false);

      expect(newLink?.classList.contains('active')).toBe(true);
      expect(newLink?.getAttribute('aria-current')).toBe('page');

      expect(otherLink?.classList.contains('active')).toBe(false);
      expect(otherLink?.hasAttribute('aria-current')).toBe(false);
    });
  });

  describe('renderMath LaTeX expressions', () => {
    it('renders LaTeX expressions ($$...$$ and \\(...\\)) using renderMathInElement', () => {
      const container = document.createElement('div');
      container.innerHTML = `
        <p>Inline math: \\(E = mc^2\\)</p>
        <p>Display math: $$\\int_0^\\infty e^{-x} dx = 1$$</p>
      `;

      let passedOptions: unknown = null;
      const mockRender = (el: HTMLElement, opts: unknown) => {
        passedOptions = opts;
        // Simulate KaTeX DOM modification
        const p1 = el.querySelector('p');
        if (p1) {
          const span = document.createElement('span');
          span.className = 'katex';
          span.textContent = 'E = mc^2';
          p1.replaceChildren(span);
        }
        const p2 = el.querySelectorAll('p')[1];
        if (p2) {
          const span = document.createElement('span');
          span.className = 'katex-display';
          span.textContent = 'integral';
          p2.replaceChildren(span);
        }
      };

      (window as unknown as { renderMathInElement?: typeof mockRender }).renderMathInElement = mockRender;

      renderMath(container);

      expect(passedOptions).toEqual({
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '\\(', right: '\\)', display: false }
        ],
        throwOnError: false
      });

      const katexEls = container.querySelectorAll('.katex, .katex-display');
      expect(katexEls.length).toBe(2);
      katexEls.forEach(el => {
        expect(el.getAttribute('translate')).toBe('no');
        expect(el.classList.contains('notranslate')).toBe(true);
        expect(el.parentElement?.getAttribute('translate')).toBe('no');
        expect(el.parentElement?.classList.contains('notranslate')).toBe(true);
      });

      delete (window as unknown as { renderMathInElement?: typeof mockRender }).renderMathInElement;
    });

    it('gracefully degrades when renderMathInElement is not available', () => {
      const container = document.createElement('div');
      container.innerHTML = `<p>\\(x + y\\)</p>`;

      expect(() => renderMath(container)).not.toThrow();
      expect(container.innerHTML).toBe('<p>\\(x + y\\)</p>');
    });

    it('gracefully catches and does not throw when renderMathInElement throws an exception', () => {
      const container = document.createElement('div');
      container.innerHTML = `<p>$$invalid \\math$$</p>`;

      (window as unknown as { renderMathInElement?: () => void }).renderMathInElement = () => {
        throw new Error('KaTeX rendering error');
      };

      expect(() => renderMath(container)).not.toThrow();
      expect(container.innerHTML).toBe('<p>$$invalid \\math$$</p>');

      delete (window as unknown as { renderMathInElement?: unknown }).renderMathInElement;
    });

    it('preserves inline KaTeX delimiters after marked.lexer on mathematical-model.md and reproducibility.md', async () => {
      const { readFileSync } = await import('node:fs');
      const { resolve } = await import('node:path');
      const { marked } = await import('marked');

      for (const relPath of ['docs/explanation/mathematical-model.md', 'docs/explanation/reproducibility.md']) {
        const md = readFileSync(resolve(process.cwd(), relPath), 'utf-8');
        const tokens = marked.lexer(md);
        const { container } = renderDocTokens(tokens, 'explanation', 'http://localhost/');
        const text = container.textContent || '';
        expect(text).toContain('\\(');
        expect(text).toContain('\\)');
      }
    });

    it('cancels stale loadDoc requests in docs-app.ts when a newer navigation occurs', async () => {
      const { readFileSync } = await import('node:fs');
      const { resolve } = await import('node:path');
      const src = readFileSync(resolve(process.cwd(), 'src/docs-app.ts'), 'utf-8');
      expect(src).toContain('activeFetchController.abort()');
      expect(src).toContain('if (reqId !== loadRequestId) return;');
    });

    it('skips stale 80ms hash scroll timer when a newer loadDoc navigation supersedes it', async () => {
      document.body.innerHTML = `
        <div id="nav-list"></div>
        <div id="toc-section"></div>
        <div id="docs-loading"></div>
        <article id="docs-content" style="display:none;"></article>
        <div id="not-found-card" style="display:none;"></div>
      `;

      const manifest = {
        categories: [
          {
            id: 'guide',
            label: 'Guide',
            docs: [
              { id: 'overview', title: 'Overview' },
              { id: 'getting-started', title: 'Getting Started' },
            ],
          },
        ],
      };

      const fetchMock = vi.fn(async (url: string) => {
        if (url.endsWith('docs/manifest.json')) {
          return { ok: true, json: async () => manifest };
        }
        if (url.endsWith('docs/guide/overview.md')) {
          return { ok: true, text: async () => '# Overview\n\n## First Section\n\nBody' };
        }
        if (url.endsWith('docs/guide/getting-started.md')) {
          // Include the same heading slug (#first-section) so the test genuinely fails if the generation guard is removed
          return { ok: true, text: async () => '# Getting Started\n\n## First Section\n\n## Second Section\n\nBody' };
        }
        return { ok: false, status: 404, text: async () => '' };
      });

      const scrollToSpy = vi.fn();
      const scrollIntoViewSpy = vi.fn();
      const origScrollIntoView = Element.prototype.scrollIntoView;

      vi.useFakeTimers();
      vi.stubGlobal('fetch', fetchMock);
      vi.stubGlobal('scrollTo', scrollToSpy);
      Element.prototype.scrollIntoView = scrollIntoViewSpy;

      try {
        history.replaceState(null, '', '/docs.html?doc=guide/overview');
        vi.resetModules();
        await import('../../src/docs-app.js');

        // Flush init() microtasks so manifest is loaded and initial doc finishes
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();

        const loadDocFn = (window as unknown as { __loadDoc?: (id: string) => void }).__loadDoc;
        expect(typeof loadDocFn).toBe('function');

        // 1st navigation with hash -> schedules 80ms timer for #first-section
        history.replaceState(null, '', '/docs.html?doc=guide/overview#first-section');
        loadDocFn!('guide/overview');
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();

        // Advance only 40ms (< 80ms), then trigger 2nd navigation without hash
        vi.advanceTimersByTime(40);
        history.replaceState(null, '', '/docs.html?doc=guide/getting-started');
        loadDocFn!('guide/getting-started');
        await Promise.resolve();
        await Promise.resolve();
        await Promise.resolve();

        // Advance past the 80ms timer of the superseded 1st navigation
        vi.advanceTimersByTime(100);
        expect(scrollIntoViewSpy).not.toHaveBeenCalled();
      } finally {
        Element.prototype.scrollIntoView = origScrollIntoView;
        vi.useRealTimers();
        vi.unstubAllGlobals();
        history.replaceState(null, '', '/');
        delete (window as unknown as { __loadDoc?: unknown }).__loadDoc;
      }
    });
  });

  describe('scrollToHashTarget', () => {
    beforeEach(() => {
      document.body.innerHTML = '';
    });

    it('scrolls to digit-prefixed heading IDs without throwing SyntaxError', () => {
      const h2 = document.createElement('h2');
      h2.id = '1-asset-update-log-normal-model';
      const scrollSpy = vi.fn();
      h2.scrollIntoView = scrollSpy;
      document.body.appendChild(h2);

      expect(scrollToHashTarget('#1-asset-update-log-normal-model')).toBe(true);
      expect(scrollSpy).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' });
    });

    it('resolves URI-encoded non-ASCII heading IDs', () => {
      const h2 = document.createElement('h2');
      h2.id = '1-資産推移モデル';
      const scrollSpy = vi.fn();
      h2.scrollIntoView = scrollSpy;
      document.body.appendChild(h2);

      const encodedHash = `#${encodeURIComponent('1-資産推移モデル')}`;
      expect(scrollToHashTarget(encodedHash)).toBe(true);
      expect(scrollSpy).toHaveBeenCalledTimes(1);
    });

    it('returns false safely for malformed percent-encoding, empty hash, missing target, or non-DOM env', () => {
      expect(scrollToHashTarget('#%E0%A4%A')).toBe(false);
      expect(scrollToHashTarget('#')).toBe(false);
      expect(scrollToHashTarget('')).toBe(false);
      expect(scrollToHashTarget('#nonexistent-id')).toBe(false);

      vi.stubGlobal('document', undefined);
      try {
        expect(scrollToHashTarget('#1-asset-update-log-normal-model')).toBe(false);
      } finally {
        vi.unstubAllGlobals();
      }
    });
  });

  describe('mobile scroll shells and dynamic scroll affordances', () => {
    it('wraps rendered tables in .docs-table-shell with accurate data-cols and data-col-tier attributes', () => {
      const md = `
| Key | Meaning |
|---|---|
| A | Alpha |

| Param | Type | Notes |
|---|---|---|
| x | number | Sample note |

| C1 | C2 | C3 | C4 | C5 | C6 |
|---|---|---|---|---|---|
| 1 | 2 | 3 | 4 | 5 | 6 |
`;
      const tokens = marked.lexer(md);
      const { container } = renderDocTokens(tokens, 'reference', 'http://localhost:5173/docs.html');
      const shells = Array.from(container.querySelectorAll<HTMLElement>('.docs-table-shell'));

      expect(shells.length).toBe(3);
      expect(shells[0].getAttribute('data-cols')).toBe('2');
      expect(shells[0].getAttribute('data-col-tier')).toBe('sm');
      expect(shells[1].getAttribute('data-cols')).toBe('3');
      expect(shells[1].getAttribute('data-col-tier')).toBe('md');
      expect(shells[2].getAttribute('data-cols')).toBe('6');
      expect(shells[2].getAttribute('data-col-tier')).toBe('xl');

      expect(getTableColTier(4)).toBe('lg');
      expect(getTableColTier(5)).toBe('lg');

      for (const shell of shells) {
        expect(shell.querySelector('.docs-scroll-hint')?.getAttribute('aria-hidden')).toBe('true');
        expect(shell.querySelector('.docs-scroll-viewport > .docs-table-scroll > table')).not.toBeNull();
      }
    });

    it('wraps .katex-display blocks inside HTML5-valid <span> shells while preserving translate="no" on math and immediate parent', () => {
      const container = document.createElement('div');
      container.innerHTML = `<p>$$\\sum_{i=1}^n x_i$$</p>`;

      const mockRender = (el: HTMLElement) => {
        const p = el.querySelector('p')!;
        const span = document.createElement('span');
        span.className = 'katex-display';
        span.textContent = 'sum';
        p.replaceChildren(span);
      };
      (window as unknown as { renderMathInElement?: typeof mockRender }).renderMathInElement = mockRender;

      try {
        renderMath(container);

        const shell = container.querySelector('p > span.docs-scroll-shell.docs-math-shell');
        expect(shell).not.toBeNull();
        expect(shell?.tagName).toBe('SPAN');
        expect(shell?.querySelector(':scope > span.docs-scroll-hint')).not.toBeNull();
        const viewport = shell?.querySelector(':scope > span.docs-scroll-viewport');
        expect(viewport).not.toBeNull();
        expect(viewport?.getAttribute('translate')).toBe('no');
        expect(viewport?.classList.contains('notranslate')).toBe(true);
        const displayEl = viewport?.querySelector(':scope > .katex-display');
        expect(displayEl).not.toBeNull();
        expect(displayEl?.getAttribute('translate')).toBe('no');
      } finally {
        delete (window as unknown as { renderMathInElement?: typeof mockRender }).renderMathInElement;
      }
    });

    it('dynamically toggles data-scrollable, edge flags, and keyboard/ARIA attributes only when overflowing', () => {
      const root = document.createElement('div');
      root.innerHTML = `
        <div class="docs-scroll-shell docs-table-shell">
          <div class="docs-scroll-hint" aria-hidden="true">Scroll horizontally →</div>
          <div class="docs-scroll-viewport">
            <div class="docs-table-scroll"><table></table></div>
          </div>
        </div>
        <span class="docs-scroll-shell docs-math-shell">
          <span class="docs-scroll-hint" aria-hidden="true">Scroll formula →</span>
          <span class="docs-scroll-viewport">
            <span class="katex-display"></span>
          </span>
        </span>
      `;
      const tableShell = root.querySelector<HTMLElement>('.docs-table-shell')!;
      const tableScroller = root.querySelector<HTMLElement>('.docs-table-scroll')!;
      const mathShell = root.querySelector<HTMLElement>('.docs-math-shell')!;
      const mathScroller = root.querySelector<HTMLElement>('.katex-display')!;

      let tableScrollWidth = 600;
      let tableClientWidth = 335;
      let tableScrollLeft = 0;
      Object.defineProperty(tableScroller, 'scrollWidth', { get: () => tableScrollWidth, configurable: true });
      Object.defineProperty(tableScroller, 'clientWidth', { get: () => tableClientWidth, configurable: true });
      Object.defineProperty(tableScroller, 'scrollLeft', {
        get: () => tableScrollLeft,
        set: (v: number) => { tableScrollLeft = v; },
        configurable: true,
      });

      Object.defineProperty(mathScroller, 'scrollWidth', { value: 300, configurable: true });
      Object.defineProperty(mathScroller, 'clientWidth', { value: 335, configurable: true });

      updateScrollableIndicators(root);

      // Overflowing table gets scrollable + right fade + keyboard/ARIA region
      expect(tableShell.getAttribute('data-scrollable')).toBe('true');
      expect(tableShell.getAttribute('data-scroll-right')).toBe('true');
      expect(tableShell.hasAttribute('data-scroll-left')).toBe(false);
      expect(tableScroller.getAttribute('tabindex')).toBe('0');
      expect(tableScroller.getAttribute('role')).toBe('region');
      expect(tableScroller.getAttribute('aria-label')).toBe('Scrollable table');

      // Non-overflowing formula gets no scroll attributes or tab stop
      expect(mathShell.hasAttribute('data-scrollable')).toBe(false);
      expect(mathScroller.hasAttribute('tabindex')).toBe(false);
      expect(mathScroller.hasAttribute('role')).toBe(false);

      // Scrolling to middle enables both fades; scrolling to right end clears right fade
      tableScrollLeft = 100;
      tableScroller.dispatchEvent(new Event('scroll'));
      expect(tableShell.getAttribute('data-scroll-left')).toBe('true');
      expect(tableShell.getAttribute('data-scroll-right')).toBe('true');

      tableScrollLeft = 265;
      tableScroller.dispatchEvent(new Event('scroll'));
      expect(tableShell.getAttribute('data-scroll-left')).toBe('true');
      expect(tableShell.hasAttribute('data-scroll-right')).toBe(false);

      // Resizing wide clears all scrollable & ARIA attributes
      tableScrollWidth = 335;
      updateScrollableIndicators(root);
      expect(tableShell.hasAttribute('data-scrollable')).toBe(false);
      expect(tableShell.hasAttribute('data-scroll-left')).toBe(false);
      expect(tableScroller.hasAttribute('tabindex')).toBe(false);
      expect(tableScroller.hasAttribute('role')).toBe(false);
      expect(tableScroller.hasAttribute('aria-label')).toBe(false);
    });
  });
});
