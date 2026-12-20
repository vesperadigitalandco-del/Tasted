// Section scorers. These are faithful TypeScript ports of the live index.html functions, so every sub-score shown on
// the report keeps its documented meaning. Only change vs. live: exact ties in the interest code are broken by a
// per-attempt hash instead of always R→I→A→S→E→C (the old order tilted ties towards Science).
import type { Attempt, Content, Riasec, AptDim, Trait, OddRound } from "./types";
import { clamp, r0, mean, sigmoid, hash32 } from "./util";

export const RIASEC: Riasec[] = ["R", "I", "A", "S", "E", "C"];
export const DIMS: AptDim[] = ["V", "N", "S", "L"];
export const TRAITS: Trait[] = ["O", "C", "E", "A", "N"];

/** Deterministic seed for tie-breaks: same answers → same seed → same report. */
export function attemptSeed(st: Attempt): number {
  // seeded only by the Career Swipe answers, so the interest code depends on nothing but interest answers
  const i = st.interest || {};
  return hash32(JSON.stringify(Object.keys(i).sort().map((k) => [k, i[k]])));
}

export interface InterestScore { pct: Record<Riasec, number | null>; code: string; ordered: Riasec[]; differentiation: number; answered: number; wins: Record<Riasec, number>; chances: Record<Riasec, number> }
export function scoreInterest(ans: Record<string, any>, content: Content, seed = 0): InterestScore {
  const sum = {} as Record<Riasec, number>, n = {} as Record<Riasec, number>;
  RIASEC.forEach((d) => { sum[d] = 0; n[d] = 0; });
  content.pairs.forEach((pr) => { const v = ans[pr.id]; if (v == null) return; [pr.a[0], pr.b[0]].forEach((d) => { n[d]++; if (v === d) sum[d] += 2; }); });
  const t2 = ans.top2; if (Array.isArray(t2) && t2.length) RIASEC.forEach((d) => { n[d]++; if (t2.includes(d)) sum[d] += 2; });
  const pct = {} as Record<Riasec, number | null>;
  RIASEC.forEach((d) => { pct[d] = n[d] ? r0((sum[d] / (2 * n[d])) * 100) : null; });
  const known = RIASEC.filter((d) => pct[d] != null);
  // ties: picked in the top-2 card first, then a per-attempt hash (unbiased across students, fixed for one student)
  const inTop2 = (d: Riasec) => (Array.isArray(t2) && t2.includes(d) ? 1 : 0);
  const ordered = [...known].sort((a, b) => (pct[b] as number) - (pct[a] as number) || inTop2(b) - inTop2(a) || hash32(seed + a) - hash32(seed + b));
  const vals = known.map((d) => pct[d] as number);
  const differentiation = vals.length ? Math.max(...vals) - Math.min(...vals) : 0;
  return { pct, code: ordered.slice(0, 3).join(""), ordered, differentiation, answered: Object.values(n).reduce((a, b) => a + b, 0), wins: Object.fromEntries(RIASEC.map((d) => [d, sum[d] / 2])) as Record<Riasec, number>, chances: n };
}

// Rasch (1PL) expected-a-posteriori ability estimate with a normal prior centred on the grade's expected level.
const THETA_GRID = Array.from({ length: 81 }, (_, k) => -4 + k * 0.1);
export function raschEAP(responses: { b: number; x: number }[], mu: number, sd = 1.1) {
  let num = 0, den = 0, num2 = 0;
  THETA_GRID.forEach((t) => {
    let w = Math.exp(-((t - mu) ** 2) / (2 * sd * sd));
    responses.forEach((r) => { const pr = sigmoid(t - r.b); w *= r.x ? pr : 1 - pr; });
    num += t * w; num2 += t * t * w; den += w;
  });
  const th = num / den;
  return { theta: th, se: Math.sqrt(Math.max(1e-6, num2 / den - th * th)) };
}
export function nextAptitudeItem(ansMap: Record<string, any>, grade: number, content: Content, itemB: Record<string, number> = {}) {
  const B = (it: { id: string; b: number }) => itemB[it.id] ?? it.b;
  const mu = content.gradeMu[grade] ?? 0, order = DIMS;
  const asked = content.aptitude.filter((it) => ansMap[it.id] != null);
  if (asked.length >= order.length * content.aptPerDomain) return null;
  const dim = order[asked.length % order.length];
  const resp = asked.filter((it) => it.dim === dim && !ansMap[it.id].skipped).map((it) => ({ b: B(it), x: ansMap[it.id].choice === it.answer ? 1 : 0 }));
  const { theta } = raschEAP(resp, mu);
  const win = content.aptWindow ?? Infinity;
  const pool = content.aptitude.filter((it) => it.dim === dim && ansMap[it.id] == null && Math.abs(B(it) - mu) <= win);
  return pool.sort((a, b) => Math.abs(B(a) - theta) - Math.abs(B(b) - theta) || B(a) - B(b))[0] || null;
}

/** Multidimensional empirical-Bayes prior for Brain Games: the four skills are correlated (rho, expert prior 0.45), so
 *  each 3-puzzle estimate borrows strength from the other three. Each skill's answers are first summarised as a
 *  likelihood (Rasch EAP under a very wide prior), then combined with a correlated normal prior centred on the class's
 *  expected level by Gaussian conditioning. rho = 0 gives back the independent per-skill estimate used before.
 *  Simulated check (n = 1,500): correlation with true ability 0.62 → 0.70. */
export const APT_RHO = 0.45, APT_PRIOR_SD = 1.1;
function inv4(M: number[][]): number[][] {
  const n = M.length, A = M.map((r, i) => [...r, ...r.map((_, j) => (i === j ? 1 : 0))]);
  for (let i = 0; i < n; i++) { const p = A[i][i]; for (let j = 0; j < 2 * n; j++) A[i][j] /= p; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i]; for (let j = 0; j < 2 * n; j++) A[k][j] -= f * A[i][j]; } }
  return A.map((r) => r.slice(n));
}
export function correlatedAbility(resp: Record<AptDim, { b: number; x: number }[]>, mu: number, rho = APT_RHO, sd = APT_PRIOR_SD) {
  const s2 = sd * sd;
  const like = DIMS.map((d) => { if (!resp[d].length) return null; const e = raschEAP(resp[d], mu, 3); return { m: e.theta, v: Math.max(1e-4, e.se * e.se) }; });
  const Sinv = inv4(DIMS.map((_, i) => DIMS.map((_, j) => (i === j ? s2 : rho * s2))));
  const P = Sinv.map((r, i) => r.map((x, j) => x + (i === j && like[i] ? 1 / like[i]!.v : 0)));
  const Pinv = inv4(P);
  const rhs = DIMS.map((_, i) => Sinv[i].reduce((acc, x) => acc + x * mu, 0) + (like[i] ? like[i]!.m / like[i]!.v : 0));
  return DIMS.map((_, i) => ({ theta: Pinv[i].reduce((acc, x, j) => acc + x * rhs[j], 0), se: Math.sqrt(Math.max(1e-6, Pinv[i][i])) }));
}

/** Eagle Eye difficulty (Rasch b, logits) for screens 1-8, as approved by TastED. */
export const EAGLE_B = [-1.8, -1.2, -0.6, -0.1, 0.3, 0.8, 1.2, 1.6];
/** Share of the visual-spatial score that comes from Eagle Eye (the rest: puzzles 70% / Memory Vault 30%, as before). */
export const EAGLE_WEIGHT = 0.15;
/** Eagle Eye score: accuracy on the screens the student answered (Rasch EAP against the class's expected level) 70%,
 *  speed on correct taps 30% (1.0 s or faster = full marks, 3.2 s or slower = none). Timeouts and screens interrupted by
 *  leaving the tab are not counted, so running out of time is never "wrong". Fewer than 4 answered screens, or fast
 *  random tapping (4+ wrong with a median tap under 0.6 s), gives no score. */
export function scoreEagle(o: Attempt["oddOne"], mu = 0): { pct: number | null; info: any } {
  if (!o || !o.done || !Array.isArray(o.rounds)) return { pct: null, info: null };
  const ans = o.rounds.filter((x) => x.status === "answered");
  const right = ans.filter((x) => x.correct).length, wrong = ans.length - right;
  const timedOut = o.rounds.filter((x) => x.status === "timeout").length;
  const ms = (xs: OddRound[]) => xs.map((x) => x.ms ?? 0).sort((a, b) => a - b);
  const med = (a: number[]) => (a.length ? (a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2) : null);
  const medCorrect = med(ms(ans.filter((x) => x.correct))), medAll = med(ms(ans));
  const info = { right, wrong, timedOut, answered: ans.length, screens: o.rounds.length, medianCorrectSecs: medCorrect == null ? null : Math.round(medCorrect / 100) / 10 };
  if (ans.length < 4) return { pct: null, info: { ...info, reason: "too few answered" } };
  if (wrong >= 4 && medAll != null && medAll < 600) return { pct: null, info: { ...info, reason: "fast random taps" } };
  const e = raschEAP(ans.map((x, i) => ({ b: typeof x.b === "number" ? x.b : EAGLE_B[(x.r ?? i + 1) - 1] ?? 0, x: x.correct ? 1 : 0 })), mu);
  const acc = sigmoid(e.theta - mu) * 100;
  const speed = right >= 3 && medCorrect != null ? clamp((3200 - medCorrect) / 2200) * 100 : null;
  return { pct: r0(speed == null ? acc : acc * 0.7 + speed * 0.3), info: { ...info, theta: Math.round(e.theta * 100) / 100, accPct: r0(acc), speedPct: speed == null ? null : r0(speed) } };
}

export function scoreAptitude(st: Attempt, content: Content, itemB: Record<string, number> = {}, rho = APT_RHO) {
  const grade = st.intake?.cls || 10, ans = st.aptitude || {}, mu = content.gradeMu[grade] ?? 0;
  const B = (it: { id: string; b: number }) => itemB[it.id] ?? it.b;
  const right = {} as Record<AptDim, number>, seen = {} as Record<AptDim, number>, skipped = {} as Record<AptDim, number>, resp = {} as Record<AptDim, { b: number; x: number }[]>;
  DIMS.forEach((d) => { right[d] = 0; seen[d] = 0; skipped[d] = 0; resp[d] = []; });
  content.aptitude.forEach((it) => {
    const a = ans[it.id]; if (a == null) return;
    if (a.skipped) { skipped[it.dim]++; return; }   // skipped or timed out = not counted, never wrong
    seen[it.dim]++; const x = a.choice === it.answer ? 1 : 0; right[it.dim] += x; resp[it.dim].push({ b: B(it), x });
  });
  const joint = rho > 0 ? correlatedAbility(resp, mu, rho) : null;
  const mcq = {} as Record<AptDim, number | null>, theta = {} as Record<AptDim, number | null>, se = {} as Record<AptDim, number | null>;
  DIMS.forEach((d, i) => {
    if (!seen[d]) { mcq[d] = null; theta[d] = null; se[d] = null; return; }
    const e = joint ? joint[i] : raschEAP(resp[d], mu); theta[d] = Math.round(e.theta * 100) / 100; se[d] = Math.round(e.se * 100) / 100;
    mcq[d] = r0(sigmoid(e.theta - mu) * 100);
  });
  const memory = st.memory, tower = st.tower;
  const eagle = scoreEagle(st.oddOne, mu);
  const memPct = memory && memory.done ? r0(clamp(((memory.best ?? 2) - 2) / 5) * 100) : null;
  let towerPct: number | null = null, towerInfo: any = null;
  if (tower && tower.solved) {
    const eff = clamp(7 / (tower.moves || 7)); const plan = clamp(((tower.firstMoveMs ?? 0) - 1500) / 6000) * 0.15;
    towerPct = r0(clamp(eff * 0.85 + plan + (eff === 1 ? 0.15 - plan : 0)) * 100);
    towerInfo = { moves: tower.moves, secs: r0((tower.ms ?? 0) / 1000), firstMoveSecs: Math.round((tower.firstMoveMs ?? 0) / 100) / 10 };
  } else if (tower && tower.gaveUp) { towerPct = 15; towerInfo = { moves: tower.moves, gaveUp: true }; }
  const blend = (a: number | null, b: number | null, wa: number) => (a == null && b == null ? null : a == null ? b : b == null ? a : r0(a * wa + b * (1 - wa)));
  // Eagle Eye (perceptual speed, Gs/Gv) joins visual-spatial with a small weight; without it the old blend is unchanged.
  const sBase = blend(mcq.S, memPct, 0.7);
  const S = eagle.pct == null ? sBase : mcq.S == null && memPct == null ? eagle.pct : r0((sBase as number) * (1 - EAGLE_WEIGHT) + eagle.pct * EAGLE_WEIGHT);
  const domain: Record<AptDim, number | null> = { V: mcq.V, N: mcq.N, S, L: blend(mcq.L, towerPct, 0.7) };
  return { mcq, theta, se, gradeMu: mu, domain, memPct, towerPct, towerInfo, eaglePct: eagle.pct, eagleInfo: eagle.info, right, seen, skipped, totalSkipped: Object.values(skipped).reduce((a, b) => a + b, 0) };
}

export function scorePersonality(ans: Record<string, number>, content: Content) {
  const by = { O: [], C: [], E: [], A: [], N: [] } as Record<Trait, number[]>;
  content.personality.forEach((it) => { const v = ans[it.id]; if (v != null) by[it.trait].push(v); });
  const pct = {} as Record<Trait, number | null>;
  TRAITS.forEach((t) => { const m = mean(by[t]); pct[t] = m == null ? null : r0(((m + 1) / 2) * 100); });
  const pairs: Record<string, (number | undefined)[]> = {};
  content.personality.filter((x) => x.pair).forEach((x) => { (pairs[x.pair as string] = pairs[x.pair as string] || []).push(ans[x.id]); });
  const contradictions = Object.values(pairs).filter((p) => p.length === 2 && p[0] != null && p[1] != null && Math.abs((p[0] as number) - (p[1] as number)) === 2).length;
  return { pct, contradictions, by };
}

export function scoreValues(v: NonNullable<Attempt["values"]>, content: Content) {
  const raw: Record<string, number> = {};
  content.values.forEach((id) => { raw[id] = (v.sort && v.sort[id]) ?? 0; });
  (v.rank || []).forEach((id, i) => { raw[id] = (raw[id] ?? 0) + ([1.5, 1, 0.5][i] || 0); });
  const norm: Record<string, number> = {};
  Object.keys(raw).forEach((k) => { norm[k] = Math.round((raw[k] / 3.5) * 100) / 100; });
  return { norm };
}
