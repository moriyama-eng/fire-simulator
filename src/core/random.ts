// ====================================================================
// src/core/random.ts
// ====================================================================

/**
 * Creates a deterministic 32-bit SplitMix32 state generator yielding unsigned 32-bit integers (`uint32`).
 */
export function splitmix32(seed: number): () => number {
    let s = seed | 0;
    return function (): number {
        s = (s + 0x9e3779b9) | 0;
        let t = s ^ (s >>> 16);
        t = Math.imul(t, 0x21f0aaad);
        t = t ^ (t >>> 15);
        t = Math.imul(t, 0x735a2d97);
        return (t = (t ^ (t >>> 15)) >>> 0);
    };
}

/**
 * Creates a deterministic xoshiro128** uniform PRNG initialized via SplitMix32.
 * Returns floats uniformly distributed in `[0, 1)`.
 */
export function xoshiro128ss(seed: number): () => number {
    const sm = splitmix32(seed);
    let s0 = sm(), s1 = sm(), s2 = sm(), s3 = sm();
    const rotl = (x: number, k: number): number => (x << k) | (x >>> (32 - k));
    return function (): number {
        const result = (Math.imul(rotl(Math.imul(s1, 5), 7), 9) >>> 0) / 4294967296.0;
        const t = s1 << 9;
        s2 ^= s0;
        s3 ^= s1;
        s1 ^= s2;
        s0 ^= s3;
        s2 ^= t;
        s3 = rotl(s3, 11);
        return result;
    };
}

/**
 * Creates a standard normal N(0, 1) generator using the Box-Muller transform with 1-sample caching.
 */
export function createNormalGenerator(uniformRng: () => number): () => number {
    let hasCached = false;
    let cached = 0.0;
    return function (): number {
        if (hasCached) {
            hasCached = false;
            return cached;
        }
        let u = 0, v = 0;
        while (u === 0) u = uniformRng();
        while (v === 0) v = uniformRng();
        const r = Math.sqrt(-2.0 * Math.log(u));
        const theta = 2.0 * Math.PI * v;
        cached = r * Math.sin(theta);
        hasCached = true;
        return r * Math.cos(theta);
    };
}

/**
 * Creates a Gamma(alpha, 1) generator using the Marsaglia-Tsang method
 * (`d = a - 1/3`, squeeze constant `0.0331`, with shape boost for `0 < alpha < 1`).
 */
export function createGammaGenerator(
    uniformRng: () => number,
    normalGen: () => number
): (alpha: number) => number {
    return function gammaRand(alpha: number): number {
        if (alpha <= 0.0) return 0.0;
        let a = alpha;
        if (alpha < 1.0) a = alpha + 1.0;
        const d = a - 1.0 / 3.0;
        const c = 1.0 / Math.sqrt(9.0 * d);
        let v: number, x: number;
        while (true) {
            x = normalGen();
            v = 1.0 + c * x;
            while (v <= 0.0) { x = normalGen(); v = 1.0 + c * x; }
            v = v * v * v;
            const u = uniformRng();
            const x2 = x * x;
            if (u < 1.0 - 0.0331 * x2 * x2) break;
            if (Math.log(u) < 0.5 * x2 + d * (1.0 - v + Math.log(v))) break;
        }
        let res = d * v;
        if (alpha < 1.0) {
            let u2 = uniformRng();
            while (u2 === 0) u2 = uniformRng();
            res *= Math.pow(u2, 1.0 / alpha);
        }
        return res;
    };
}

/**
 * Creates a Student-t(df) generator using `Z / sqrt(chi2 / df)` where `chi2 = 2 * Gamma(df / 2, 1)`.
 */
export function createTGenerator(
    normalGen: () => number,
    gammaRand: (alpha: number) => number
): (df: number) => number {
    return function randomT(df: number): number {
        const Z = normalGen();
        const chi2 = 2.0 * gammaRand(df / 2.0);
        return Z / Math.sqrt(chi2 / df);
    };
}
