export const clamp = (n: number, min: number, max: number): number => Math.min(max, Math.max(min, n));

export const sum = (xs: number[]): number => xs.reduce((a, b) => a + b, 0);

export const percentOf = (n: number, pct: number): number => Math.round((n * pct) / 100);
// touch: 2026-12-17T20:37:41.992Z
