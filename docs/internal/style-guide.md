# Style Guide

This is a minimal writing guide for documentation in this repository.
A more comprehensive guide may be added in a future release as needed.

## Core Principles

- **Short sentences.** Aim for one idea per sentence.
- **Active voice.** Write "The simulator runs 10,000 paths" not "10,000 paths are run by the simulator."
- **Plain vocabulary.** Prefer common words. Avoid jargon unless defined on first use.
- **Define terms on first use.** Introduce abbreviations in full before using them (e.g., "Cash Buffer (CB)").
- **Imperative mood for instructions.** Start steps with a verb: "Click Run", not "You should click Run."

## Formatting

- Use ATX headings (`#`, `##`, `###`). One `#` per document.
- Use fenced code blocks with a language tag: ` ```typescript ` or ` ```bash `.
- Use tables for structured comparisons.
- Use `> **Note**:` and `> **Important**:` blockquotes sparingly (compatible with `docs.html` `marked` rendering; avoid GitHub-only `[!NOTE]` alert syntax in `docs/` files).

## Language

All repository documentation, source code, comments, JSDoc, commit messages, and PR bodies are written in English.
Exceptions: `README-ja.md` (Japanese README), `CHANGELOG-ja.md` (Japanese changelog), the `TRANSLATIONS.ja` values in `src/i18n.ts` (Japanese UI strings), and `index.html` (`<html lang="ja">` initial Japanese fallback text and `<meta name="description">`).

## CSS Architecture & Build Pipeline

- **Tailwind CLI (v3.4.17)**: Pre-compiles CSS statically (`npm run build:css`). Tailwind Play CDN (`cdn.tailwindcss.com`) is strictly prohibited.
- **Source Files**: `css/tailwind.src.css` (Tailwind directives) and `tailwind.config.cjs` (content scanner: `./index.html`, `./src/**/*.{ts,js}`).
- **Generated Bundle**: `css/tailwind.css` (minified bundle, committed to repository).
- **Custom App Styles**: `css/style.css` (custom CSS rules, `@font-face` definitions, animations, and non-utility CSS).
- **Cascade Order in `index.html`**: `<link rel="stylesheet" href="css/tailwind.css?v=3.2.6">` followed by `<link rel="stylesheet" href="css/style.css?v=3.2.6">`.
- **Styling in `docs.html`**: `docs.html` markup does not use Tailwind utility classes and defines its Inter `@font-face` rules and custom docs viewer styles inside an inline `<style>` block; its entry script (`src/docs-app.ts`) imports the full pre-built `../css/tailwind.css` bundle, which in `docs.html` acts primarily as Tailwind Preflight/base resets alongside the viewer.

## Code References

When referencing source code, use the format `filename:functionName` or `filename L<n>–L<n>` (line range).
Prefer referencing stable identifiers (function names, variable names) over line numbers where possible.
