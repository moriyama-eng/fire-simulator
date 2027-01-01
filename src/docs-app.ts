// src/docs-app.ts
// Single-page documentation viewer controller (Markdown token rendering, KaTeX math, TOC, and hash navigation).

import '../css/tailwind.css';
import { marked, type Token, type TokensList } from 'marked';
import { resolveDocLink, resolveDocImageSrc } from './docs-links.js';

export interface ManifestDoc {
  id: string;
  title: string;
}

export interface ManifestCategory {
  id: string;
  label: string;
  docs: ManifestDoc[];
}

export interface Manifest {
  categories: ManifestCategory[];
}

/** Removes C0/DEL/C1 control characters (preserving tabs, LF, and CR) from rendered text. */
export function stripControlChars(str: string): string {
  return str.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '');
}

/** Generates a unique lower-case URL-safe heading slug, appending `-1`, `-2`, ... on collisions. */
export function makeSlug(text: string, counts: Map<string, number>): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[\s\t\r\n]+/g, '-')
    .replace(/[^\p{L}\p{N}\-_]/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  const cleanBase = base || 'section';
  const count = counts.get(cleanBase) || 0;
  counts.set(cleanBase, count + 1);
  return count === 0 ? cleanBase : `${cleanBase}-${count}`;
}

/** Recursively extracts plain text from a `marked` token tree for heading text and slug generation. */
export function extractPlainText(token: Token): string {
  if ('text' in token && typeof token.text === 'string') {
    return token.text;
  }
  if ('tokens' in token && Array.isArray(token.tokens)) {
    return token.tokens.map(t => extractPlainText(t)).join('');
  }
  return '';
}

export interface RenderResult {
  container: HTMLElement;
  headings: Array<{ id: string; text: string; depth: number }>;
}

/**
 * Renders `marked` lexer tokens into a sanitized DOM subtree (dropping raw HTML tokens and
 * validating all links/images through `docs-links.ts`) and collects H2/H3 TOC headings.
 */
export function renderDocTokens(
  tokens: TokensList | Token[],
  category: string,
  pageUrl: string | URL = (typeof document !== 'undefined' ? document.baseURI : 'http://localhost/')
): RenderResult {
  const container = document.createElement('div');
  const slugCounts = new Map<string, number>();
  const headings: Array<{ id: string; text: string; depth: number }> = [];

  function appendChildren(tokenList: Token[], parent: Node): void {
    for (const token of tokenList) {
      renderToken(token, parent);
    }
  }

  function renderToken(token: Token, parent: Node): void {
    switch (token.type) {
      case 'html':
        // Drop raw HTML tokens (including those encountered while walking nested tokens)
        break;

      case 'heading': {
        const h = document.createElement(`h${token.depth}`);
        const plainText = stripControlChars(token.text || extractPlainText(token));
        const slug = makeSlug(plainText, slugCounts);
        h.id = slug;
        if (token.depth === 2 || token.depth === 3) {
          headings.push({ id: slug, text: plainText, depth: token.depth });
        }
        if (token.tokens && token.tokens.length > 0) {
          appendChildren(token.tokens, h);
        } else {
          h.textContent = plainText;
        }
        parent.appendChild(h);
        break;
      }

      case 'paragraph': {
        const p = document.createElement('p');
        if (token.tokens && token.tokens.length > 0) {
          appendChildren(token.tokens, p);
        } else {
          p.textContent = stripControlChars(token.text || '');
        }
        parent.appendChild(p);
        break;
      }

      case 'text': {
        if ('tokens' in token && token.tokens && token.tokens.length > 0) {
          appendChildren(token.tokens, parent);
        } else {
          const txt = stripControlChars(token.text || '');
          if (txt) {
            parent.appendChild(document.createTextNode(txt));
          }
        }
        break;
      }

      case 'link': {
        const linkRes = resolveDocLink(token.href, category, pageUrl);
        const a = document.createElement('a');

        if (linkRes.type === 'external') {
          a.href = linkRes.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        } else if (linkRes.type === 'spa') {
          a.href = linkRes.url;
          a.addEventListener('click', (e) => {
            e.preventDefault();
            history.pushState(null, '', linkRes.url);
            const targetUrl = new URL(linkRes.url, document.baseURI);
            const docParam = targetUrl.searchParams.get('doc');
            if (docParam && typeof window !== 'undefined' && (window as unknown as { __loadDoc?: (id: string) => void }).__loadDoc) {
              (window as unknown as { __loadDoc: (id: string) => void }).__loadDoc(docParam);
            }
          });
        } else if (linkRes.type === 'hash' || linkRes.type === 'asset') {
          a.href = linkRes.url;
        } else {
          // Dangerous: omit href, set aria-disabled
          a.setAttribute('aria-disabled', 'true');
        }

        if (token.tokens && token.tokens.length > 0) {
          appendChildren(token.tokens, a);
        } else {
          a.textContent = stripControlChars(token.text || '');
        }
        parent.appendChild(a);
        break;
      }

      case 'image': {
        const src = resolveDocImageSrc(token.href, category, pageUrl);
        if (!src) {
          // Omit img element entirely
          break;
        }
        const img = document.createElement('img');
        img.src = src;
        img.alt = stripControlChars(token.text || '');
        parent.appendChild(img);
        break;
      }

      case 'code': {
        const pre = document.createElement('pre');
        const code = document.createElement('code');
        if (token.lang) {
          code.className = `language-${stripControlChars(token.lang)}`;
        }
        code.textContent = stripControlChars(token.text || '');
        pre.appendChild(code);
        parent.appendChild(pre);
        break;
      }

      case 'codespan': {
        const code = document.createElement('code');
        code.textContent = stripControlChars(token.text || '');
        parent.appendChild(code);
        break;
      }

      case 'strong': {
        const strong = document.createElement('strong');
        if (token.tokens && token.tokens.length > 0) {
          appendChildren(token.tokens, strong);
        } else {
          strong.textContent = stripControlChars(token.text || '');
        }
        parent.appendChild(strong);
        break;
      }

      case 'em': {
        const em = document.createElement('em');
        if (token.tokens && token.tokens.length > 0) {
          appendChildren(token.tokens, em);
        } else {
          em.textContent = stripControlChars(token.text || '');
        }
        parent.appendChild(em);
        break;
      }

      case 'del': {
        const del = document.createElement('del');
        if (token.tokens && token.tokens.length > 0) {
          appendChildren(token.tokens, del);
        } else {
          del.textContent = stripControlChars(token.text || '');
        }
        parent.appendChild(del);
        break;
      }

      case 'blockquote': {
        const bq = document.createElement('blockquote');
        if (token.tokens && token.tokens.length > 0) {
          appendChildren(token.tokens, bq);
        } else {
          bq.textContent = stripControlChars(token.text || '');
        }
        parent.appendChild(bq);
        break;
      }

      case 'list': {
        const list = document.createElement(token.ordered ? 'ol' : 'ul');
        if (token.ordered && typeof token.start === 'number' && token.start !== 1) {
          (list as HTMLOListElement).start = token.start;
        }
        if (token.items && token.items.length > 0) {
          appendChildren(token.items, list);
        }
        parent.appendChild(list);
        break;
      }

      case 'list_item': {
        const li = document.createElement('li');
        if (token.tokens && token.tokens.length > 0) {
          appendChildren(token.tokens, li);
        } else {
          li.textContent = stripControlChars(token.text || '');
        }
        parent.appendChild(li);
        break;
      }

      case 'table': {
        const colCount = token.header?.length || token.rows?.[0]?.length || 0;
        const shell = document.createElement('div');
        shell.className = 'docs-scroll-shell docs-table-shell';
        shell.setAttribute('data-cols', String(colCount));
        shell.setAttribute('data-col-tier', getTableColTier(colCount));

        const hint = document.createElement('div');
        hint.className = 'docs-scroll-hint';
        hint.setAttribute('aria-hidden', 'true');
        hint.textContent = 'Scroll horizontally \u2192';

        const viewport = document.createElement('div');
        viewport.className = 'docs-scroll-viewport';

        const scroller = document.createElement('div');
        scroller.className = 'docs-table-scroll';

        const table = document.createElement('table');
        if (token.header && token.header.length > 0) {
          const thead = document.createElement('thead');
          const headerRow = document.createElement('tr');
          for (const cell of token.header) {
            const th = document.createElement('th');
            if (cell.tokens && cell.tokens.length > 0) {
              appendChildren(cell.tokens, th);
            } else {
              th.textContent = stripControlChars(cell.text || '');
            }
            headerRow.appendChild(th);
          }
          thead.appendChild(headerRow);
          table.appendChild(thead);
        }
        if (token.rows && token.rows.length > 0) {
          const tbody = document.createElement('tbody');
          for (const row of token.rows) {
            const tr = document.createElement('tr');
            for (const cell of row) {
              const td = document.createElement('td');
              if (cell.tokens && cell.tokens.length > 0) {
                appendChildren(cell.tokens, td);
              } else {
                td.textContent = stripControlChars(cell.text || '');
              }
              tr.appendChild(td);
            }
            tbody.appendChild(tr);
          }
          table.appendChild(tbody);
        }
        scroller.appendChild(table);
        viewport.appendChild(scroller);
        shell.appendChild(hint);
        shell.appendChild(viewport);
        parent.appendChild(shell);
        break;
      }

      case 'hr': {
        parent.appendChild(document.createElement('hr'));
        break;
      }

      case 'br': {
        parent.appendChild(document.createElement('br'));
        break;
      }

      case 'escape': {
        const txt = stripControlChars(token.text || '');
        if (txt) {
          parent.appendChild(document.createTextNode(txt));
        }
        break;
      }

      case 'space':
      case 'def':
      default:
        break;
    }
  }

  appendChildren(tokens, container);
  return { container, headings };
}

/** Returns `true` if `(catId, docId)` is explicitly listed in the public docs manifest. */
export function isAllowedDoc(catId: string, docId: string, manifest: Manifest): boolean {
  return manifest.categories.some(
    cat => cat.id === catId && cat.docs.some(d => d.id === docId)
  );
}

/** Marks the active sidebar navigation link matching `docPath` with `.active` and `aria-current="page"`. */
export function setActiveNavLink(docPath: string): void {
  const allLinks = document.querySelectorAll<HTMLAnchorElement>('.nav-link');
  allLinks.forEach(link => {
    link.classList.remove('active');
    link.removeAttribute('aria-current');
  });

  const activeLink = document.querySelector<HTMLAnchorElement>(`.nav-link[data-doc="${docPath}"]`);
  if (activeLink) {
    activeLink.classList.add('active');
    activeLink.setAttribute('aria-current', 'page');
  }
}

/**
 * Resolves a URL hash (including digit-prefixed heading IDs and URI-encoded IDs)
 * via document.getElementById and scrolls to the target element if found.
 * Safe in non-DOM (Node) environments and resilient to malformed percent-encoding.
 */
export function scrollToHashTarget(hash: string): boolean {
  if (typeof document === 'undefined' || !hash.startsWith('#') || hash.length <= 1) {
    return false;
  }
  try {
    const id = decodeURIComponent(hash.slice(1));
    if (!id) return false;
    const el = document.getElementById(id);
    if (!el) return false;
    if (typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    return true;
  } catch {
    return false;
  }
}

/** Returns the responsive minimum-width tier for a Markdown table based on column count. */
export function getTableColTier(colCount: number): 'sm' | 'md' | 'lg' | 'xl' {
  if (colCount <= 2) return 'sm';
  if (colCount === 3) return 'md';
  if (colCount <= 5) return 'lg';
  return 'xl';
}

/**
 * Syncs scroll affordance attributes (`data-scrollable`, `data-scroll-left`, `data-scroll-right`)
 * and keyboard/ARIA region attributes only on `.docs-scroll-shell` containers whose content
 * actually overflows horizontally. Binds a single passive `scroll` listener per scroller.
 */
export function updateScrollableIndicators(root: HTMLElement): void {
  const shells = root.querySelectorAll<HTMLElement>('.docs-scroll-shell');
  shells.forEach(shell => {
    const scroller = shell.querySelector<HTMLElement>('.docs-table-scroll, .katex-display');
    if (!scroller) return;

    const isTable = shell.classList.contains('docs-table-shell');
    const syncEdges = (): void => {
      const maxScroll = scroller.scrollWidth - scroller.clientWidth;
      const isScrollable = maxScroll > 1;
      if (isScrollable) {
        shell.setAttribute('data-scrollable', 'true');
        if (scroller.scrollLeft > 1) {
          shell.setAttribute('data-scroll-left', 'true');
        } else {
          shell.removeAttribute('data-scroll-left');
        }
        if (scroller.scrollLeft < maxScroll - 1) {
          shell.setAttribute('data-scroll-right', 'true');
        } else {
          shell.removeAttribute('data-scroll-right');
        }
        scroller.setAttribute('tabindex', '0');
        scroller.setAttribute('role', 'region');
        scroller.setAttribute('aria-label', isTable ? 'Scrollable table' : 'Scrollable formula');
      } else {
        shell.removeAttribute('data-scrollable');
        shell.removeAttribute('data-scroll-left');
        shell.removeAttribute('data-scroll-right');
        scroller.removeAttribute('tabindex');
        scroller.removeAttribute('role');
        scroller.removeAttribute('aria-label');
      }
    };

    syncEdges();

    if (scroller.dataset.scrollBound !== '1') {
      scroller.dataset.scrollBound = '1';
      scroller.addEventListener('scroll', syncEdges, { passive: true });
    }
  });
}

/**
 * Renders KaTeX math expressions inside `container` using `$$`, `\[`, and `\(` delimiters
 * (excluding single `$` to prevent collisions with USD currency literals), wraps `.katex-display`
 * blocks in an HTML5-valid `<span>` non-scrolling shell for edge fades and scroll hints, and
 * marks math nodes and their immediate parent containers as non-translatable.
 */
export function renderMath(container: HTMLElement): void {
  const win = typeof window !== 'undefined' ? (window as unknown as { renderMathInElement?: (el: HTMLElement, opts: unknown) => void }) : undefined;
  if (!win || typeof win.renderMathInElement !== 'function') return;
  try {
    win.renderMathInElement(container, {
      delimiters: [
        { left: '$$', right: '$$', display: true },
        { left: '\\[', right: '\\]', display: true },
        { left: '\\(', right: '\\)', display: false }
      ],
      throwOnError: false
    });
  } catch {
    // Graceful degradation: raw text is already populated in container before mounting
  }

  // Wrap display math blocks in HTML5-valid <span> shells before applying translate="no"
  container.querySelectorAll<HTMLElement>('.katex-display').forEach(displayEl => {
    if (displayEl.closest('.docs-math-shell')) return;
    const parent = displayEl.parentNode;
    if (!parent) return;

    const shell = document.createElement('span');
    shell.className = 'docs-scroll-shell docs-math-shell';

    const hint = document.createElement('span');
    hint.className = 'docs-scroll-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'Scroll formula \u2192';

    const viewport = document.createElement('span');
    viewport.className = 'docs-scroll-viewport';

    parent.insertBefore(shell, displayEl);
    viewport.appendChild(displayEl);
    shell.appendChild(hint);
    shell.appendChild(viewport);
  });

  // Mark math elements and their immediate parent containers as non-translatable (protects KaTeX DOM from browser translation mutation)
  container.querySelectorAll('.katex, .katex-display').forEach(el => {
    el.setAttribute('translate', 'no');
    el.classList.add('notranslate');
    if (el.parentElement) {
      el.parentElement.setAttribute('translate', 'no');
      el.parentElement.classList.add('notranslate');
    }
  });
}

// Browser app lifecycle
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  let manifest: Manifest | null = null;

  const sidebar = document.getElementById('docs-sidebar');
  const navList = document.getElementById('nav-list');
  const tocSection = document.getElementById('toc-section');
  const loadingEl = document.getElementById('docs-loading');
  const contentEl = document.getElementById('docs-content');
  const notFoundEl = document.getElementById('not-found-card');
  const menuToggle = document.getElementById('menu-toggle');
  const overlay = document.getElementById('sidebar-overlay');

  function closeSidebar(): void {
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
  }

  if (menuToggle && sidebar && overlay) {
    menuToggle.addEventListener('click', () => {
      const isOpen = sidebar.classList.toggle('open');
      overlay.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });
    overlay.addEventListener('click', closeSidebar);
  }

  function getDocParam(): string | null {
    try {
      const sp = new URLSearchParams(window.location.search);
      return sp.get('doc');
    } catch {
      return null;
    }
  }

  function showNotFound(): void {
    if (loadingEl) loadingEl.style.display = 'none';
    if (contentEl) contentEl.style.display = 'none';
    if (notFoundEl) notFoundEl.style.display = 'block';
    document.title = 'Page Not Found — FIRE Monte Carlo Simulator Docs';
  }

  let loadRequestId = 0;
  let activeFetchController: AbortController | null = null;

  async function loadDoc(docPath: string): Promise<void> {
    if (!contentEl || !loadingEl || !notFoundEl) return;

    const reqId = ++loadRequestId;
    if (activeFetchController) {
      activeFetchController.abort();
    }
    const controller = new AbortController();
    activeFetchController = controller;

    contentEl.style.display = 'none';
    notFoundEl.style.display = 'none';
    loadingEl.style.display = 'flex';
    contentEl.replaceChildren();
    if (tocSection) tocSection.replaceChildren();

    const parts = docPath.split('/');
    if (parts.length !== 2) {
      showNotFound();
      return;
    }
    const [category, name] = parts;

    if (!manifest || !isAllowedDoc(category, name, manifest)) {
      showNotFound();
      return;
    }

    setActiveNavLink(docPath);

    let md = '';
    try {
      const docUrl = new URL(`docs/${category}/${name}.md`, document.baseURI).href;
      const res = await fetch(docUrl, { signal: controller.signal });
      if (reqId !== loadRequestId) return;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      md = await res.text();
      if (reqId !== loadRequestId) return;
    } catch {
      if (reqId !== loadRequestId) return;
      showNotFound();
      return;
    }

    const tokens = marked.lexer(md);
    const { container, headings } = renderDocTokens(tokens, category, document.baseURI);

    renderMath(container);

    contentEl.replaceChildren(container);
    loadingEl.style.display = 'none';
    contentEl.style.display = 'block';

    updateScrollableIndicators(contentEl);
    if (typeof window.requestAnimationFrame === 'function') {
      window.requestAnimationFrame(() => {
        if (reqId === loadRequestId) {
          updateScrollableIndicators(contentEl);
        }
      });
    }
    const fontSet = (document as Document & { fonts?: { ready?: Promise<unknown> } }).fonts;
    if (fontSet && fontSet.ready) {
      fontSet.ready.then(() => {
        if (reqId === loadRequestId) {
          updateScrollableIndicators(contentEl);
        }
      }).catch(() => {});
    }

    if (tocSection && headings.length > 0) {
      const label = document.createElement('div');
      label.className = 'toc-label';
      label.textContent = 'On this page';
      tocSection.appendChild(label);

      for (const h of headings) {
        const a = document.createElement('a');
        a.className = h.depth === 3 ? 'toc-link toc-h3' : 'toc-link';
        a.href = `#${h.id}`;
        a.textContent = h.text;
        tocSection.appendChild(a);
      }
    }

    const h1 = contentEl.querySelector('h1');
    document.title = (h1 ? `${h1.textContent} — ` : '') + 'FIRE Monte Carlo Simulator Docs';

    const hash = window.location.hash;
    if (hash) {
      setTimeout(() => {
        if (reqId !== loadRequestId) return;
        scrollToHashTarget(hash);
      }, 80);
    } else {
      window.scrollTo({ top: 0 });
    }
  }

  (window as unknown as { __loadDoc: (id: string) => void }).__loadDoc = (id: string) => {
    loadDoc(id);
  };

  function buildNav(man: Manifest): void {
    if (!navList) return;
    navList.replaceChildren();

    for (const cat of man.categories) {
      const catDiv = document.createElement('div');
      catDiv.className = 'nav-category';

      const catLabel = document.createElement('div');
      catLabel.className = 'nav-category-label';
      catLabel.textContent = cat.label;
      catDiv.appendChild(catLabel);

      for (const doc of cat.docs) {
        const docId = `${cat.id}/${doc.id}`;
        const a = document.createElement('a');
        a.className = 'nav-link';
        a.setAttribute('data-doc', docId);
        a.href = `docs.html?doc=${docId}`;
        a.textContent = doc.title;

        a.addEventListener('click', (e) => {
          e.preventDefault();
          history.pushState(null, '', a.href);
          loadDoc(docId);
          closeSidebar();
        });

        catDiv.appendChild(a);
      }

      navList.appendChild(catDiv);
    }
  }

  async function init(): Promise<void> {
    try {
      const manifestUrl = new URL('docs/manifest.json', document.baseURI).href;
      const res = await fetch(manifestUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      manifest = await res.json();
    } catch {
      if (loadingEl) {
        loadingEl.replaceChildren();
        const errSpan = document.createElement('span');
        errSpan.style.color = '#f87171';
        errSpan.textContent = 'Failed to load documentation manifest.';
        loadingEl.appendChild(errSpan);
      }
      return;
    }

    if (!manifest || !manifest.categories || manifest.categories.length === 0) {
      showNotFound();
      return;
    }

    buildNav(manifest);

    let docParam = getDocParam();
    const docParamRegex = /^[a-z0-9-]+\/[a-z0-9-]+$/;

    if (!docParam || !docParamRegex.test(docParam) || !isAllowedDoc(docParam.split('/')[0], docParam.split('/')[1], manifest)) {
      const firstCat = manifest.categories[0];
      const firstDoc = firstCat.docs[0];
      docParam = `${firstCat.id}/${firstDoc.id}`;
      const hash = window.location.hash || '';
      history.replaceState(null, '', `docs.html?doc=${docParam}${hash}`);
    }

    await loadDoc(docParam);
  }

  window.addEventListener('popstate', () => {
    const docParam = getDocParam();
    if (docParam && manifest && docParam.includes('/')) {
      const [cat, id] = docParam.split('/');
      if (isAllowedDoc(cat, id, manifest)) {
        loadDoc(docParam);
        return;
      }
    }
    if (manifest && manifest.categories[0]?.docs[0]) {
      const fallback = `${manifest.categories[0].id}/${manifest.categories[0].docs[0].id}`;
      loadDoc(fallback);
    }
  });

  window.addEventListener('resize', () => {
    if (contentEl && contentEl.style.display !== 'none') {
      updateScrollableIndicators(contentEl);
    }
  }, { passive: true });

  init();
}
