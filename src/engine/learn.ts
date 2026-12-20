// Self-learning loop maths (runs offline: GitHub Action / notebook / admin page). Pure functions, no network.
// Stage A (n < 1,000 labelled students): Bayesian updates that stay close to the expert priors.
// Stage B (n ≥ 1,000): logistic regression / LightGBM in ml/train.ipynb, exported as models/vN.json.
// Stage C (n ≥ 10,000): "students like you" collaborative filtering (ml/train.ipynb, section C).
// A new model replaces the live one only if it beats it on the held-out test set (promote()).
import type { Riasec } from "./types";
import { mean, sigmoid, clamp, hash32, centred, round2 } from "./util";
import { RIASEC, raschEAP } from "./sections";
import { codeVector } from "./match";

export interface Label { career: string; label: 0 | 1; weight: number; source: string }
export interface Signal { type: string; career?: string; rating?: number; value?: string | number }

/** Turns a student's signals into career labels. Ratings are the strongest signal; behaviour is weaker.
 *  rating 4–5 → positive (weight 1) · rating 1–2 → negative (weight 1) · rating 3 → ignored
 *  later confirmed choice (check-in) → positive (weight 2) · opened the career page or compared it twice+ → positive (0.3) */
export function labelsFromSignals(signals: Signal[], examToCareers: Record<string, string[]> = {}): Label[] {
  const out: Label[] = [], opens: Record<string, number> = {};
  for (const s of signals) {
    if (s.type === "fit_rating" && s.career && s.rating != null) { if (s.rating >= 4) out.push({ career: s.career, label: 1, weight: 1, source: "rating" }); else if (s.rating <= 2) out.push({ career: s.career, label: 0, weight: 1, source: "rating" }); }
    else if (s.type === "checkin_choice" && s.career) out.push({ career: s.career, label: 1, weight: 2, source: "checkin" });
    else if ((s.type === "career_open" || s.type === "compare_open") && s.career) opens[s.career] = (opens[s.career] || 0) + 1;
    else if (s.type === "taste_test_done" && typeof s.value === "string") (examToCareers[s.value] || []).forEach((c) => (opens[c] = (opens[c] || 0) + 1));
  }
  Object.entries(opens).forEach(([c, n]) => { if (n >= 2) out.push({ career: c, label: 1, weight: 0.3, source: "behaviour" }); });
  return out;
}

/** Stage A, trait→career links: normal–normal Bayesian update of each career's RIASEC vector.
 *  Prior = the career's expert code vector (unit length) with strength n0 pseudo-students. Each positive label adds the
 *  student's centred, unit-length interest vector with its weight. Posterior mean is stored in config weights
 *  (careerInterestVectors); a career with no data keeps its prior exactly. */
export function updateCareerVectors(samples: { career: string; code: string; interest: Record<Riasec, number> ; weight: number }[], n0 = 50) {
  const unit = (v: number[]) => { const n = Math.hypot(...v) || 1; return v.map((x) => x / n); };
  const acc: Record<string, { sum: number[]; w: number; code: string }> = {};
  for (const s of samples) {
    const a = (acc[s.career] = acc[s.career] || { sum: [0, 0, 0, 0, 0, 0], w: 0, code: s.code });
    const x = unit(centred(RIASEC.map((d) => s.interest[d] ?? 50)));
    a.sum = a.sum.map((v, i) => v + s.weight * x[i]); a.w += s.weight;
  }
  const vectors: Record<string, number[]> = {}, n: Record<string, number> = {};
  for (const [career, a] of Object.entries(acc)) {
    const prior = unit(centred(codeVector(a.code)));
    vectors[career] = prior.map((p, i) => round2(((n0 * p + a.sum[i]) / (n0 + a.w)) * 3)); // ×3 keeps the same scale as code vectors
    n[career] = round2(a.w);
  }
  return { careerInterestVectors: vectors, n, n0 };
}

/** Stage A, layer weights: MAP logistic regression with a Gaussian prior centred on the expert weights (40/30/20/10),
 *  plus a Laplace (diagonal) posterior SD for each weight. Small data cannot swing the weights far from the prior. */
export function learnFitWeights(samples: { parts: Record<string, number>; label: number; weight?: number }[], prior = { interest: 0.4, aptitude: 0.3, values: 0.2, personality: 0.1 }, { lr = 0.5, epochs = 400, priorSd = 1 } = {}) {
  const keys = Object.keys(prior) as (keyof typeof prior)[];
  let w = keys.map((k) => prior[k] * 4), b0 = -2;
  const l2 = 1 / (priorSd * priorSd) / Math.max(1, samples.length);
  for (let e = 0; e < epochs; e++) {
    const gw = keys.map(() => 0); let gb = 0, W = 0;
    samples.forEach((s) => { const sw = s.weight ?? 1; const z = b0 + keys.reduce((a, k, i) => a + w[i] * s.parts[k], 0), d = (sigmoid(z) - s.label) * sw; keys.forEach((k, i) => (gw[i] += d * s.parts[k])); gb += d; W += sw; });
    w = w.map((wi, i) => wi - lr * (gw[i] / (W || 1) + l2 * (wi - prior[keys[i]] * 4)));
    b0 -= (lr * gb) / (W || 1);
  }
  const hess = keys.map((_, i) => samples.reduce((h, s) => { const z = b0 + keys.reduce((a, k, j) => a + w[j] * s.parts[k], 0), p = sigmoid(z); return h + (s.weight ?? 1) * p * (1 - p) * s.parts[keys[i]] ** 2; }, 0) + 1 / (priorSd * priorSd));
  const pos = w.map((x) => Math.max(0.01, x)), sum = pos.reduce((a, b) => a + b, 0);
  return { fitWeights: Object.fromEntries(keys.map((k, i) => [k, Math.round((pos[i] / sum) * 1000) / 1000])), posteriorSd: Object.fromEntries(keys.map((k, i) => [k, round2(1 / Math.sqrt(hess[i]) / sum)])), n: samples.length };
}

/** Rasch item recalibration from real answers (joint ML with damped Newton steps); flags weak items. */
export function calibrateItems(records: { grade: number; aptitude: Record<string, 0 | 1 | null> }[], items: { id: string; dim: string; b: number }[], gradeMu: Record<string, number>, iters = 30) {
  const b: Record<string, number> = Object.fromEntries(items.map((x) => [x.id, x.b])), dimOf = Object.fromEntries(items.map((x) => [x.id, x.dim]));
  const people = records.map((r) => ({ grade: r.grade, resp: r.aptitude || {}, th: {} as Record<string, number> }));
  for (let it = 0; it < iters; it++) {
    people.forEach((p) => ["V", "N", "S", "L"].forEach((d) => { const rs = items.filter((x) => x.dim === d && p.resp[x.id] != null).map((x) => ({ b: b[x.id], x: p.resp[x.id] as number })); p.th[d] = raschEAP(rs, gradeMu[p.grade] ?? 0).theta; }));
    items.forEach(({ id }) => { let g = 0, h = 0; people.forEach((p) => { const x = p.resp[id]; if (x == null) return; const pr = sigmoid(p.th[dimOf[id]] - b[id]); g += pr - x; h += pr * (1 - pr); }); if (h > 0) b[id] = clamp(b[id] + clamp(g / h, -0.5, 0.5) * 0.8, -4, 4); });
  }
  return Object.fromEntries(items.map(({ id }) => { const xs = people.filter((p) => p.resp[id] != null); return [id, { n: xs.length, b: round2(b[id]), trusted: xs.length >= 200 }]; }));
}

// ---------------- Metrics (always reported with n) ----------------
export function cronbachAlpha(rows: number[][]): number | null {
  const k = rows[0]?.length || 0; if (k < 2 || rows.length < 3) return null;
  const v = (a: number[]) => { const m = mean(a) as number; return mean(a.map((x) => (x - m) ** 2)) as number; };
  const itemVar = Array.from({ length: k }, (_, j) => v(rows.map((r) => r[j]))).reduce((a, b) => a + b, 0);
  const totVar = v(rows.map((r) => r.reduce((a, b) => a + b, 0)));
  return totVar ? round2((k / (k - 1)) * (1 - itemVar / totVar)) : null;
}
export function pearson(x: number[], y: number[]): number | null {
  if (x.length !== y.length || x.length < 3) return null;
  const mx = mean(x) as number, my = mean(y) as number;
  let sxy = 0, sxx = 0, syy = 0; x.forEach((xi, i) => { sxy += (xi - mx) * (y[i] - my); sxx += (xi - mx) ** 2; syy += (y[i] - my) ** 2; });
  return sxx && syy ? round2(sxy / Math.sqrt(sxx * syy)) : null;
}
/** Share of students whose later-confirmed choice is in their top 3. */
export function top3HitRate(rows: { top3: string[]; chosen: string | null }[]) {
  const r = rows.filter((x) => x.chosen); return { n: r.length, value: r.length ? round2(r.filter((x) => x.top3.includes(x.chosen as string)).length / r.length) : null };
}
export function fitShare(ratings: number[], min = 4) { return { n: ratings.length, value: ratings.length ? round2(ratings.filter((x) => x >= min).length / ratings.length) : null }; }
export function confusion(rows: { predicted: string; actual: string }[]) {
  const labels = [...new Set(rows.flatMap((r) => [r.predicted, r.actual]))].sort();
  const m: Record<string, Record<string, number>> = Object.fromEntries(labels.map((a) => [a, Object.fromEntries(labels.map((p) => [p, 0]))]));
  rows.forEach((r) => m[r.actual][r.predicted]++);
  const per = Object.fromEntries(labels.map((l) => { const tp = m[l][l], fp = labels.reduce((s, a) => s + (a !== l ? m[a][l] : 0), 0), fn = labels.reduce((s, p) => s + (p !== l ? m[l][p] : 0), 0); return [l, { precision: tp + fp ? round2(tp / (tp + fp)) : null, recall: tp + fn ? round2(tp / (tp + fn)) : null, n: tp + fn }]; }));
  return { n: rows.length, labels, matrix: m, perClass: per };
}
/** Deterministic 70/15/15 split, stratified by class band and stream (hash of anon id inside each stratum). */
export function split<T extends { anonId: string; grade: number; stream: string }>(rows: T[]) {
  const out = { train: [] as T[], validation: [] as T[], test: [] as T[] };
  const strata: Record<string, T[]> = {};
  rows.forEach((r) => (strata[`${r.grade}|${r.stream}`] = strata[`${r.grade}|${r.stream}`] || []).push(r));
  Object.values(strata).forEach((g) => { g.sort((a, b) => hash32(a.anonId) - hash32(b.anonId)); g.forEach((r, i) => { const q = (i + 0.5) / g.length; (q < 0.7 ? out.train : q < 0.85 ? out.validation : out.test).push(r); }); });
  return out;
}
/** Champion/challenger gate: the new model goes live only if it is better on the held-out test set and has enough data. */
export function promote(current: { top3Hit: number | null; n: number }, challenger: { top3Hit: number | null; n: number }, minN = 100, minGain = 0.01) {
  if (challenger.n < minN || challenger.top3Hit == null) return { promote: false, reason: `not enough test data (n = ${challenger.n}, need ${minN})` };
  if (current.top3Hit != null && challenger.top3Hit < current.top3Hit + minGain) return { promote: false, reason: `challenger ${challenger.top3Hit} does not beat current ${current.top3Hit} by ${minGain}` };
  return { promote: true, reason: `challenger ${challenger.top3Hit} vs current ${current.top3Hit ?? "none"} on n = ${challenger.n}` };
}
