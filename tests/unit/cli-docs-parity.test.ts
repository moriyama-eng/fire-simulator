import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { HEADLESS_DEFAULTS, normalizeHeadlessParams } from '../../src/core/headless-params.js';

const CLI_USAGE_PATH = path.resolve(process.cwd(), 'docs/guide/cli-usage.md');
const MONETARY_KEYS = [
  'initialRiskAsset',
  'initialCashBuffer',
  'monthlyExpense',
  'postChangeMonthlyExpense',
] as const;

/**
 * Extracts the first ```json fenced block immediately following a heading or label anchor.
 * Anchoring by heading/label prevents brittle index-based coupling if new code blocks are added.
 */
function extractJsonBlockAfterAnchor(markdown: string, anchorPattern: RegExp): Record<string, unknown> {
  const anchorMatch = anchorPattern.exec(markdown);
  expect(anchorMatch, `Anchor ${anchorPattern} not found in docs/guide/cli-usage.md`).not.toBeNull();
  const afterAnchor = markdown.slice(anchorMatch!.index + anchorMatch![0].length);
  const blockMatch = /```json\s*\r?\n([\s\S]*?)\r?\n```/.exec(afterAnchor);
  expect(blockMatch, `JSON block after anchor ${anchorPattern} not found in docs/guide/cli-usage.md`).not.toBeNull();
  return JSON.parse(blockMatch![1]) as Record<string, unknown>;
}

describe('cli-docs-parity: docs/guide/cli-usage.md JSON examples stay aligned with HEADLESS_DEFAULTS', () => {
  const markdown = fs.readFileSync(CLI_USAGE_PATH, 'utf-8');

  it('stdout scalar summary params snapshot matches all HEADLESS_DEFAULTS keys and default values', () => {
    const summaryExample = extractJsonBlockAfterAnchor(markdown, /\*\*stdout \(scalar summary\)\*\*:/);
    const paramsSnapshot = summaryExample.params as Record<string, unknown> | undefined;
    expect(paramsSnapshot).toBeDefined();

    const expectedKeys = Object.keys(HEADLESS_DEFAULTS).sort();
    const actualKeys = Object.keys(paramsSnapshot!).sort();
    expect(actualKeys).toEqual(expectedKeys);

    for (const key of expectedKeys) {
      expect(paramsSnapshot![key], `Mismatch on params.${key}`).toEqual(
        HEADLESS_DEFAULTS[key as keyof typeof HEADLESS_DEFAULTS],
      );
    }
  });

  it('Input Example (JPY) matches HEADLESS_DEFAULTS monetary values and normalizes without clamping', () => {
    const jpyExample = extractJsonBlockAfterAnchor(markdown, /### Input Example \(JPY\)/);

    for (const key of MONETARY_KEYS) {
      if (key in jpyExample) {
        expect(jpyExample[key], `JPY example ${key} should match HEADLESS_DEFAULTS`).toBe(HEADLESS_DEFAULTS[key]);
      }
    }

    const normalized = normalizeHeadlessParams(jpyExample);
    for (const [key, value] of Object.entries(jpyExample)) {
      expect(normalized[key as keyof typeof normalized], `JPY example key ${key} was altered by normalizeHeadlessParams`).toEqual(value);
    }
  });

  it('Input Example (USD) follows the $1 = 100 JPY documentation example convention (UI default alignment, not CLI runtime conversion)', () => {
    // Note: CLI runtime executes in raw base units with NO automatic $1 = 100 JPY conversion.
    // This test verifies only the documentation example convention that USD default examples
    // mirror the browser UI default scale (HEADLESS_DEFAULTS[key] / 100) for explicitly listed monetary keys.
    const usdExample = extractJsonBlockAfterAnchor(markdown, /### Input Example \(USD[^\n]*\)/);

    expect(usdExample.currency).toBe('USD');

    // Only assert / 100 on monetary keys explicitly present in the USD example JSON
    // (omitted keys such as initialCashBuffer are intentionally filled by HEADLESS_DEFAULTS at runtime).
    for (const key of MONETARY_KEYS) {
      if (key in usdExample) {
        const defaultVal = HEADLESS_DEFAULTS[key];
        expect(typeof defaultVal).toBe('number');
        expect(
          usdExample[key],
          `USD example ${key} should mirror HEADLESS_DEFAULTS.${key} / 100`,
        ).toBe((defaultVal as number) / 100);
      }
    }

    // Mechanically enforce the cli-usage.md note: USD examples with expenseChangeToggle: true
    // must explicitly specify postChangeMonthlyExpense in USD base units.
    if (usdExample.expenseChangeToggle === true) {
      expect(usdExample).toHaveProperty('postChangeMonthlyExpense');
    }

    // Every explicitly provided key must survive normalizeHeadlessParams without unintended clamping.
    const normalized = normalizeHeadlessParams(usdExample);
    for (const [key, value] of Object.entries(usdExample)) {
      expect(normalized[key as keyof typeof normalized], `USD example key ${key} was altered by normalizeHeadlessParams`).toEqual(value);
    }
  });
});
