// tests/integration/cli.test.ts
// T3 (CLI integration), T4 (Float32Array conversion), T5 (list-factors),
// T9 (round-trip reproducibility) integration tests

import { describe, it, expect, beforeAll, afterEach, afterAll } from 'vitest';
import { execFileSync, execSync } from 'node:child_process';
import { readFileSync, writeFileSync, existsSync, rmSync, mkdirSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FACTORS } from '../../src/core/factors.js';
import { HEADLESS_DEFAULTS } from '../../src/core/headless-params.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT = resolve(__dirname, '../..');

// Sample test parameters JSON content
const SAMPLE_PARAMS = {
  simPaths: 5000,
  seedNum: 42,
  initialRiskAsset: 100_000_000,
  monthlyExpense: 300_000,
  simYears: 10, // Shortened for test speed
};

// Temporary directories
const TMP_DIR = join(ROOT, 'output', 'test-cli-tmp');
const CUSTOM_OUT_DIR = join(ROOT, 'output', 'custom-dir');
let tmpParamsPath: string | null = null;
let createdFiles: string[] = [];

// Helper to set up temporary parameters file before test
function setupTmpParams(overrides: Record<string, unknown> = {}): string {
  mkdirSync(TMP_DIR, { recursive: true });
  tmpParamsPath = join(TMP_DIR, `params-${Date.now()}.json`);
  writeFileSync(tmpParamsPath, JSON.stringify({ ...SAMPLE_PARAMS, ...overrides }), 'utf-8');
  return tmpParamsPath;
}

// Ensure dist/cli.js is built before running CLI integration tests
beforeAll(() => {
  if (!existsSync(join(ROOT, 'dist', 'cli.js'))) {
    execSync('npm run build:cli', { cwd: ROOT, stdio: 'pipe' });
  }
});

// Cleanup created test artifacts after each test
afterEach(() => {
  for (const f of createdFiles) {
    try {
      rmSync(f, { recursive: true, force: true });
    } catch (_) {}
  }
  createdFiles = [];
  if (tmpParamsPath) {
    try {
      rmSync(tmpParamsPath, { force: true });
    } catch (_) {}
    tmpParamsPath = null;
  }
});

afterAll(() => {
  // Clean up temporary directories under output/
  try {
    rmSync(join(ROOT, 'output', 'fire-sim'), { recursive: true, force: true });
  } catch (_) {}
  try {
    rmSync(join(ROOT, 'output', 'custom-dir'), { recursive: true, force: true });
  } catch (_) {}
  try {
    rmSync(TMP_DIR, { recursive: true, force: true });
  } catch (_) {}
});

/**
 * Execute node dist/cli.js via execFileSync and return stdout string.
 * Throws error on non-zero exit code.
 */
function runCli(args: string[], options: Record<string, unknown> = {}): string {
  return execFileSync('node', ['dist/cli.js', ...args], {
    cwd: ROOT,
    encoding: 'utf-8',
    timeout: 60000,
    ...options,
  });
}

// ===== T5: list-factors =====
describe('T5: list-factors', () => {
  it.each([
    ['--list-factors'],
    ['list-factors'],
  ])('%s outputs JSON matching FACTORS length and paramKey', (alias: string) => {
    const stdout = runCli([alias]);
    const parsed = JSON.parse(stdout) as { factors: typeof FACTORS };
    expect(Array.isArray(parsed.factors)).toBe(true);
    expect(parsed.factors.length).toBe(FACTORS.length);
    FACTORS.forEach((f, i) => {
      expect(parsed.factors[i].paramKey).toBe(f.paramKey);
    });
  });
});

// ===== T3: CLI run subcommand =====
describe('T3: CLI run subcommand', () => {
  it('contains all required scalar summary keys', () => {
    const paramsFile = setupTmpParams();
    const stdout = runCli(['run', paramsFile]);
    const parsed = JSON.parse(stdout) as Record<string, unknown>;

    expect(parsed).toHaveProperty('successRate');
    expect(parsed).toHaveProperty('finalMedian');
    expect(parsed).toHaveProperty('worst10MaxDd');
    expect(parsed).toHaveProperty('worst5MaxDd');
    expect(parsed).toHaveProperty('medianMaxUw');
    expect(parsed).toHaveProperty('worst10MaxUw');
    expect(parsed).toHaveProperty('worst10ConsecutiveSell');
    expect(parsed).toHaveProperty('targetAssetMaintainRate');
    expect(parsed).toHaveProperty('usedSeed');
    expect(parsed).toHaveProperty('modelType');
    expect(parsed).toHaveProperty('usedDf');
    expect(parsed).toHaveProperty('currency');
    expect(parsed).toHaveProperty('outputFile');
    expect(parsed).toHaveProperty('params');
    expect(parsed).toHaveProperty('dataLen');
  });

  it('outputFile is a string pointing under output/fire-sim/', () => {
    const paramsFile = setupTmpParams();
    const stdout = runCli(['run', paramsFile]);
    const parsed = JSON.parse(stdout) as { outputFile: string };
    expect(typeof parsed.outputFile).toBe('string');
    expect(parsed.outputFile).toContain('fire-sim');
    expect(existsSync(parsed.outputFile)).toBe(true);
    createdFiles.push(parsed.outputFile);
  });

  it('outputs to custom directory specified by --out (auto-creates directory)', () => {
    const paramsFile = setupTmpParams();
    const customOut = join(CUSTOM_OUT_DIR, 'test-output.json');
    const stdout = runCli(['run', paramsFile, '--out', customOut]);
    const parsed = JSON.parse(stdout) as { outputFile: string };
    expect(parsed.outputFile).toBe(resolve(customOut));
    expect(existsSync(parsed.outputFile)).toBe(true);
    createdFiles.push(parsed.outputFile);
  });

  it('--no-file: skips file write and sets outputFile=null', () => {
    const paramsFile = setupTmpParams();
    const stdout = runCli(['run', paramsFile, '--no-file']);
    const parsed = JSON.parse(stdout) as { outputFile: string | null };
    expect(parsed.outputFile).toBeNull();
  });

  it('runs with targetAssetRatio: 0 and preserves targetAssetRatio 0 in output', () => {
    const paramsFile = setupTmpParams({ targetAssetRatio: 0 });
    const stdout = runCli(['run', paramsFile, '--no-file']);
    const parsed = JSON.parse(stdout) as { params: { targetAssetRatio: number }; targetAssetMaintainRate: number };
    expect(parsed.params.targetAssetRatio).toBe(0);
    expect(typeof parsed.targetAssetMaintainRate).toBe('number');
    expect(Number.isFinite(parsed.targetAssetMaintainRate)).toBe(true);
  });

  it('exits with code 1 when given a non-existent file', () => {
    expect(() => {
      runCli(['run', 'nonexistent-file.json']);
    }).toThrow();
  });

  it('exits with code 1 when given invalid JSON', () => {
    const badParamsPath = join(TMP_DIR, 'bad.json');
    mkdirSync(TMP_DIR, { recursive: true });
    writeFileSync(badParamsPath, '{ invalid json }', 'utf-8');
    expect(() => {
      runCli(['run', badParamsPath]);
    }).toThrow();
    rmSync(badParamsPath, { force: true });
  });

  it.each([
    ['summary --no-file', ['--no-file'], 'stdout'],
    ['stdout', ['--stdout'], 'stdout'],
    ['written file', [], 'file'],
  ])('provenance params, percentiles, and meta (%s)', (_label: string, extraArgs: string[], source: string) => {
    const paramsFile = setupTmpParams();
    const stdout = runCli(['run', paramsFile, ...extraArgs]);
    const summary = JSON.parse(stdout) as {
      outputFile?: string;
      params: Record<string, unknown>;
      percentiles: number[];
      meta: { toolVersion: string; generatedAt: string };
    };
    let payload = summary;
    if (source === 'file') {
      expect(typeof summary.outputFile).toBe('string');
      if (summary.outputFile) {
        createdFiles.push(summary.outputFile);
        payload = JSON.parse(readFileSync(summary.outputFile, 'utf-8')) as typeof summary;
      }
    }
    const defaultKeys = Object.keys(HEADLESS_DEFAULTS);
    for (const key of defaultKeys) {
      expect(payload.params).toHaveProperty(key);
    }
    expect(Array.isArray(payload.percentiles)).toBe(true);
    expect(payload.percentiles.length).toBeGreaterThan(0);
    expect(payload).toHaveProperty('meta');
    expect(typeof payload.meta.toolVersion).toBe('string');
    expect(payload.meta.toolVersion).toMatch(/^\d+\.\d+\.\d+$/);
    const iso8601UtcRegex = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;
    expect(payload.meta.generatedAt).toMatch(iso8601UtcRegex);
    expect(Number.isNaN(Date.parse(payload.meta.generatedAt))).toBe(false);
  });
});

// ===== T4: Float32Array conversion =====
describe('T4: Float32Array conversion with --stdout', () => {
  it('totalPercentileData[0] is a plain array', () => {
    const paramsFile = setupTmpParams();
    const stdout = runCli(['run', paramsFile, '--stdout']);
    const parsed = JSON.parse(stdout) as { totalPercentileData: unknown[] };
    expect(Array.isArray(parsed.totalPercentileData)).toBe(true);
    expect(Array.isArray(parsed.totalPercentileData[0])).toBe(true);
  });

  it('skips file write when --stdout is specified (outputFile is undefined)', () => {
    const paramsFile = setupTmpParams();
    const stdout = runCli(['run', paramsFile, '--stdout']);
    const parsed = JSON.parse(stdout) as { outputFile?: unknown };
    expect(parsed.outputFile).toBeUndefined();
  });
});

// ===== CLI Option auxiliary tests =====
describe('CLI Options', () => {
  it('--version outputs version string', () => {
    const stdout = runCli(['--version']);
    expect(stdout.trim()).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('--help outputs help text', () => {
    const stdout = runCli(['--help']);
    expect(stdout).toContain('fire-sim');
    expect(stdout).toContain('run');
    expect(stdout).toContain('-h');
    expect(stdout).toContain('-v');
    expect(stdout).toContain('--compact');
  });

  it('--compact outputs single line JSON without indentation', () => {
    const paramsFile = setupTmpParams();
    const stdout = runCli(['run', paramsFile, '--no-file', '--compact']);
    const lines = stdout.trim().split('\n');
    expect(lines.length).toBe(1);
  });

  it('supports implicit default run subcommand when file path is first positional arg', () => {
    const paramsFile = setupTmpParams();
    const stdout = runCli([paramsFile, '--no-file']);
    const parsed = JSON.parse(stdout) as { successRate: number };
    expect(typeof parsed.successRate).toBe('number');
  });

  it('exits with code 1 when --out is missing a value or followed by a flag', () => {
    const paramsFile = setupTmpParams();
    expect(() => runCli(['run', paramsFile, '--out'])).toThrow();
    expect(() => runCli(['run', paramsFile, '--out', '--compact'])).toThrow();
  });

  it('exits with code 1 when JSON root is an array', () => {
    expect(() =>
      execFileSync(process.execPath, [join(ROOT, 'dist', 'cli.js'), 'run', '--no-file'], {
        cwd: ROOT,
        input: '[1, 2, 3]',
        encoding: 'utf-8',
        stdio: ['pipe', 'pipe', 'pipe'],
      })
    ).toThrow();
  });
});

// ===== T9: round-trip reproducibility =====
describe('T9: round-trip reproducibility', () => {
  it('re-running with output params+percentiles produces identical results', () => {
    // First run with non-default percentiles
    const firstParams = {
      ...SAMPLE_PARAMS,
      percentiles: [5, 25, 50, 75, 95],
    };
    const firstParamsFile = join(TMP_DIR, `round-trip-first-${Date.now()}.json`);
    mkdirSync(TMP_DIR, { recursive: true });
    writeFileSync(firstParamsFile, JSON.stringify(firstParams), 'utf-8');

    const firstStdout = runCli(['run', firstParamsFile, '--stdout']);
    const firstResult = JSON.parse(firstStdout) as {
      usedSeed: number;
      successRate: number;
      finalMedian: number;
      worst10MaxDd: number;
      worst5MaxDd: number;
      medianMaxUw: number;
      worst10MaxUw: number;
      percentiles: number[];
      params: Record<string, unknown>;
    };

    // Construct second input by spreading params to top-level and attaching percentiles
    const secondParams = {
      ...firstResult.params,
      percentiles: firstResult.percentiles,
    };
    const secondParamsFile = join(TMP_DIR, `round-trip-second-${Date.now()}.json`);
    writeFileSync(secondParamsFile, JSON.stringify(secondParams), 'utf-8');

    const secondStdout = runCli(['run', secondParamsFile, '--stdout']);
    const secondResult = JSON.parse(secondStdout) as {
      usedSeed: number;
      successRate: number;
      finalMedian: number;
      worst10MaxDd: number;
      worst5MaxDd: number;
      medianMaxUw: number;
      worst10MaxUw: number;
      percentiles: number[];
      params: Record<string, unknown>;
    };

    // usedSeed must be identical
    expect(secondResult.usedSeed).toBe(firstResult.usedSeed);

    // Key scalar metrics must be identical
    expect(secondResult.successRate).toBe(firstResult.successRate);
    expect(secondResult.finalMedian).toBe(firstResult.finalMedian);
    expect(secondResult.worst10MaxDd).toBe(firstResult.worst10MaxDd);
    expect(secondResult.worst5MaxDd).toBe(firstResult.worst5MaxDd);
    expect(secondResult.medianMaxUw).toBe(firstResult.medianMaxUw);
    expect(secondResult.worst10MaxUw).toBe(firstResult.worst10MaxUw);

    // percentiles must be identical
    expect(secondResult.percentiles).toEqual(firstResult.percentiles);

    // Verify non-default percentiles were actually used (not default [10,30,50,70,90])
    expect(firstResult.percentiles).toEqual([5, 25, 50, 75, 95]);

    // All params keys must be identical
    const defaultKeys = Object.keys(HEADLESS_DEFAULTS);
    for (const key of defaultKeys) {
      expect(secondResult.params[key]).toEqual(firstResult.params[key]);
    }

    // Cleanup
    try {
      rmSync(firstParamsFile, { force: true });
    } catch (_) {}
    try {
      rmSync(secondParamsFile, { force: true });
    } catch (_) {}
  });

  it('re-running with scheduled withdrawal change (expenseChangeToggle: true) produces identical results', () => {
    const firstParams = {
      ...SAMPLE_PARAMS,
      expenseChangeToggle: true,
      expenseChangeYear: 5,
      postChangeMonthlyExpense: 150000,
      percentiles: [10, 50, 90],
    };
    const firstParamsFile = join(TMP_DIR, `round-trip-expchg-first-${Date.now()}.json`);
    mkdirSync(TMP_DIR, { recursive: true });
    writeFileSync(firstParamsFile, JSON.stringify(firstParams), 'utf-8');

    const firstResult = JSON.parse(runCli(['run', firstParamsFile, '--stdout'])) as {
      usedSeed: number;
      successRate: number;
      finalMedian: number;
      worst10MaxDd: number;
      params: Record<string, unknown>;
      percentiles: number[];
    };

    expect(firstResult.params.expenseChangeToggle).toBe(true);
    expect(firstResult.params.expenseChangeYear).toBe(5);
    expect(firstResult.params.postChangeMonthlyExpense).toBe(150000);

    const secondParamsFile = join(TMP_DIR, `round-trip-expchg-second-${Date.now()}.json`);
    writeFileSync(
      secondParamsFile,
      JSON.stringify({ ...firstResult.params, percentiles: firstResult.percentiles }),
      'utf-8'
    );
    const secondResult = JSON.parse(runCli(['run', secondParamsFile, '--stdout'])) as typeof firstResult;

    expect(secondResult.usedSeed).toBe(firstResult.usedSeed);
    expect(secondResult.successRate).toBe(firstResult.successRate);
    expect(secondResult.finalMedian).toBe(firstResult.finalMedian);
    expect(secondResult.worst10MaxDd).toBe(firstResult.worst10MaxDd);
    expect(secondResult.params.expenseChangeToggle).toBe(true);
    expect(secondResult.params.expenseChangeYear).toBe(5);
    expect(secondResult.params.postChangeMonthlyExpense).toBe(150000);

    try { rmSync(firstParamsFile, { force: true }); } catch (_) {}
    try { rmSync(secondParamsFile, { force: true }); } catch (_) {}
  });
});
