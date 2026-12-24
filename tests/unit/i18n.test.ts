// @vitest-environment jsdom
import { describe, it, expect, vi, beforeAll, beforeEach, afterEach } from 'vitest';
import {
  TRANSLATIONS, t, formatCurrency, formatMonthlyManNumber,
  formatMonthlyUsdK, formatMonthlyWithdrawal, formatPercent, formatYears, setLanguage,
} from '../../src/i18n.js';

beforeAll(() => {
  setLanguage('ja');
});

beforeEach(() => {
  setLanguage('ja');
});

describe('i18n module', () => {
  it('should translate keys correctly', () => {
    expect(t('header.title')).toMatch(/^FIRE モンテカルロ・シミュレータ/);
  });

  it('should replace placeholders', () => {
    expect(t('summary.cb.triggerValue', [20])).toBe('ドローダウン 20%以下に悪化');
  });

  it('should format currency correctly', () => {
    expect(formatCurrency(100000000, '億円')).toBe('1.0億円');
    expect(formatCurrency(10000, '万円')).toBe('1万円');
  });

  it('should format currency correctly in English mode', () => {
    setLanguage('en');
    expect(formatCurrency(0, '円')).toBe('$0');
    expect(formatCurrency(49, '円')).toBe('$0');
    expect(formatCurrency(50, '円')).toBe('$1');
    expect(formatCurrency(1234, '円')).toBe('$12');
    expect(formatCurrency(123456, '円')).toBe('$1.2K');
    expect(formatCurrency(12345678, '円')).toBe('$123.5K');
    expect(formatCurrency(1234567890, '円')).toBe('$12.3M');
    expect(formatCurrency(-123456, '円')).toBe('-$1.2K');
    // Rounding boundary rollovers ($999.6 -> $1K, $999,950 -> $1M, $999,950,000 -> $1B)
    expect(formatCurrency(99_960, '円')).toBe('$1K');
    expect(formatCurrency(99_995_000, '円')).toBe('$1M');
    expect(formatCurrency(99_995_000_000, '円')).toBe('$1B');
  });

  it('should format percentages correctly', () => {
    expect(formatPercent(0.05)).toBe('5.0%');
  });

  it('should format years correctly', () => {
    expect(formatYears(30)).toBe('30年');
  });

  it('formats monthly withdrawal consistently across JA/EN, handles $0/tiny values, and guards non-finite inputs', () => {
    setLanguage('ja');
    expect(formatMonthlyManNumber(300_000)).toBe('30');
    expect(formatMonthlyManNumber(255_000)).toBe('25.5');
    expect(formatMonthlyManNumber(-0)).toBe('0');
    expect(formatMonthlyManNumber(NaN)).toBe('－');
    expect(formatMonthlyWithdrawal(255_000)).toBe('25.5万円');
    expect(formatMonthlyWithdrawal(Infinity)).toBe('－');

    setLanguage('en');
    expect(formatMonthlyUsdK(0)).toBe('$0');
    expect(formatMonthlyUsdK(2_000)).toBe('$0'); // $20 rounds to 0.0K -> $0 (never $0K)
    expect(formatMonthlyUsdK(2_000, true)).toBe('$0');
    expect(formatMonthlyUsdK(250_000)).toBe('$2.5K');
    expect(formatMonthlyUsdK(250_000, true)).toBe('$2.5 K');
    expect(formatMonthlyUsdK(NaN)).toBe('N/A');
    expect(formatMonthlyWithdrawal(0, { spacedEn: true })).toBe('$0');
    expect(formatMonthlyWithdrawal(250_000)).toBe('$2.5K');
    expect(formatMonthlyWithdrawal(250_000, { spacedEn: true })).toBe('$2.5 K');
    expect(formatMonthlyWithdrawal(NaN)).toBe('N/A');
  });

  it('dispatches languageChanged only when the language actually changes', () => {
    const listener = vi.fn();
    document.addEventListener('languageChanged', listener);
    try {
      setLanguage('ja'); // already 'ja'
      expect(listener).not.toHaveBeenCalled();

      setLanguage('en');
      expect(listener).toHaveBeenCalledTimes(1);

      setLanguage('en'); // already 'en'
      expect(listener).toHaveBeenCalledTimes(1);

      setLanguage('ja');
      expect(listener).toHaveBeenCalledTimes(2);
    } finally {
      document.removeEventListener('languageChanged', listener);
    }
  });

  describe('Translation key consistency', () => {
    it('should have no missing keys in English translation', () => {
      const jaKeys = Object.keys(TRANSLATIONS.ja);
      const enKeys = Object.keys(TRANSLATIONS.en);
      const missing = jaKeys.filter(key => !enKeys.includes(key));
      expect(missing).toEqual([]);
    });

    it('should have no extra keys in English translation', () => {
      const jaKeys = Object.keys(TRANSLATIONS.ja);
      const enKeys = Object.keys(TRANSLATIONS.en);
      const extra = enKeys.filter(key => !jaKeys.includes(key));
      expect(extra).toEqual([]);
    });

    it('should have non-empty string values for all English translations', () => {
      const emptyKeys = Object.entries(TRANSLATIONS.en)
        .filter(([_key, value]) => typeof value !== 'string' || value.trim() === '')
        .map(([key]) => key);
      expect(emptyKeys).toEqual([]);
    });

    it('should describe risk-asset withdrawals accurately in asset.riskAsset.tooltip (EN)', () => {
      const tip = TRANSLATIONS.en['asset.riskAsset.tooltip'];
      expect(tip).not.toContain('falls below the drawdown threshold');
      expect(tip).toContain('remains above (milder than) the drawdown threshold');
    });

    it('should describe replenishment start condition in cb.ddReplenish.tooltip (EN)', () => {
      const tip = TRANSLATIONS.en['cb.ddReplenish.tooltip'];
      expect(tip).toContain('reach a new high');
      expect(tip).toContain('replenishment mode begins');
    });
  });

  describe('Version interpolation and fallback', () => {
    let originalHeadHTML = '';

    beforeEach(() => {
      originalHeadHTML = document.head.innerHTML;
    });

    afterEach(() => {
      document.head.innerHTML = originalHeadHTML;
      vi.resetModules();
    });

    it('should use fallback literal when meta tag is absent and match package.json version', async () => {
      const { readFileSync } = await import('fs');
      const { resolve } = await import('path');
      const pkg = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8'));

      // Ensure no meta tag is present in document.head
      const existingMeta = document.querySelector('meta[name="app-version"]');
      if (existingMeta) existingMeta.remove();

      // Reset module cache and dynamically import fresh i18n module
      vi.resetModules();
      const i18n = await import('../../src/i18n.js');

      const footerUrl = i18n.t('capture.footerUrl');
      expect(footerUrl).toBe(`https://moriyama-eng.github.io/fire-simulator/ | v${pkg.version}`);
      expect(footerUrl).toContain(`v${pkg.version}`);
      expect(footerUrl).not.toContain('{VERSION}');
    });

    it('should prioritize meta[name="app-version"] when present in DOM', async () => {
      // Set up a custom meta tag in document.head
      let meta = document.querySelector('meta[name="app-version"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'app-version');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', '9.9.9-test');

      // Reset module cache and dynamically import fresh i18n module
      vi.resetModules();
      const i18n = await import('../../src/i18n.js');

      const footerUrl = i18n.t('capture.footerUrl');
      expect(footerUrl).toContain('v9.9.9-test');
      expect(footerUrl).not.toContain('{VERSION}');
    });

    it('excludes removed unused i18n keys from both JA and EN dictionaries', () => {
      const removedKeys = [
        'analysis.scenarioCount',
        'analysis.estTime',
        'chart.tooltip.dead',
        'chart.tooltip.ddWorse',
        'chart.tooltip.uwLonger',
        'comparison.median_max_uw',
      ];
      for (const key of removedKeys) {
        expect(TRANSLATIONS.ja).not.toHaveProperty(key);
        expect(TRANSLATIONS.en).not.toHaveProperty(key);
      }
    });
  });
});
