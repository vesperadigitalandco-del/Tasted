export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const r0 = (x: number) => Math.round(x);
export const round2 = (x: number) => Math.round(x * 100) / 100;
export const mean = (a: number[]): number | null => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null);
export const median = (a: number[]): number | null => {
  if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
export const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
export function centred(v: number[]): number[] { const m = mean(v) ?? 0; return v.map((x) => x - m); }
/** Cosine similarity; returns null when either vector has no direction (all equal after centring). */
export function cosine(a: number[], b: number[]): number | null {
  let d = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { d += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i]; }
  return na > 1e-12 && nb > 1e-12 ? d / Math.sqrt(na * nb) : null;
}
/** Similarity mapped to 0..1; a vector with no direction gives the neutral 0.5 (no evidence either way). */
export const sim01 = (a: number[], b: number[]) => { const c = cosine(a, b); return c == null ? 0.5 : (c + 1) / 2; };
/** FNV-1a 32-bit hash: deterministic, used only to break exact ties without favouring any stream or letter. */
export function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
/** Seeded PRNG (mulberry32) for simulations and tests. */
export function rng(seed: number) {
  let t = seed >>> 0;
  return () => { t += 0x6d2b79f5; let r = Math.imul(t ^ (t >>> 15), 1 | t); r ^= r + Math.imul(r ^ (r >>> 7), 61 | r); return ((r ^ (r >>> 14)) >>> 0) / 4294967296; };
}
export function normal(rand: () => number) { let u = 0, v = 0; while (u === 0) u = rand(); while (v === 0) v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
/** Standard normal CDF (Abramowitz-Stegun 7.1.26, |error| < 1.5e-7). */
export function phi(x: number): number {
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-(x * x) / 2);
  return x >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}
