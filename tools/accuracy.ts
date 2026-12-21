// Top-3 accuracy on SIMULATED students (no real data yet).
//   npx tsx tools/accuracy.ts [n]
// "True" top 3 = the engine's ranking on the student's TRUE scores: the average of their section scores over 24
// independent simulated retakes (classical test theory's true score). One normal attempt is then scored and compared.
//   top1InTrue3  = share of students whose #1 career is one of their true top 3
//   top3Overlap  = average share of the true top 3 that the report's top 3 contains
//   retest       = same student, two fresh attempts: same #1 / top-3 overlap
// This measures how well noisy answers recover a student's own profile. It cannot measure whether the career
// profiles themselves are right; that needs real outcomes (README_ENGINE.md, learning loop).
// @ts-ignore - plain JS harness
import { loadSite, siteContent } from "./site-harness.mjs";
import { latentStudent, simulateAttempt, type ResponderType } from "../src/engine/simulate";
import { scoreAttempt, studentVector, withMeta } from "../src/engine/scoring";
import { matchCareers, DEFAULT_CONFIG, type EngineConfig } from "../src/engine/match";
import { scoreInterest, scoreAptitude, scorePersonality, scoreValues, RIASEC, DIMS, TRAITS } from "../src/engine/sections";
import { rankForReport, mainTypes } from "../src/engine/top3";
import type { StudentVector, Content, CareerProfile, Attempt } from "../src/engine/types";

const S = loadSite(), content: Content = siteContent(S);
const profiles: CareerProfile[] = S.careerProfiles().map((p: any) => ({ idx: p.idx, name: p.name, stream: p.stream, code: p.code, need: p.need, values: p.values, ws: p.ws }));
const P = withMeta(profiles);

export function vec(a: Attempt): StudentVector {
  const i = scoreInterest(a.interest || {}, content), ap = scoreAptitude(a, content), pe = scorePersonality(a.personality || {}, content), v = scoreValues(a.values || {}, content);
  return studentVector(a, content, { interest: i, aptitude: ap, personality: pe, values: v });
}
const avg = (xs: (number | null | undefined)[]) => { const f = xs.filter((x): x is number => typeof x === "number"); return f.length ? f.reduce((s, x) => s + x, 0) / f.length : null; };
export function trueVector(seed: number, K = 24, type: ResponderType = "careful"): StudentVector {
  const L = latentStudent(seed, content);
  const vs = Array.from({ length: K }, (_, k) => vec(simulateAttempt(L, content, type, 100000 + seed * 97 + k)));
  const v0 = vs[0];
  const ws = Object.fromEntries(["handsOn", "risk", "team", "pace", "lifeFirst"].map((k) => [k, avg(vs.map((v) => (v.workStyle as any)?.[k]))]));
  const interestPct = Object.fromEntries(RIASEC.map((d) => [d, avg(vs.map((v) => v.interestPct[d]))])) as any;
  return { ...v0,
    interestPct, code: [...RIASEC].sort((a, b) => interestPct[b] - interestPct[a]).slice(0, 3).join(""),
    aptitude: Object.fromEntries(DIMS.map((d) => [d, avg(vs.map((v) => v.aptitude[d]))])) as any,
    personality: Object.fromEntries(TRAITS.map((t) => [t, avg(vs.map((v) => v.personality[t]))])) as any,
    valuesNorm: Object.fromEntries(Object.keys(v0.valuesNorm).map((k) => [k, avg(vs.map((v) => v.valuesNorm[k])) ?? 0])),
    top2: [...RIASEC].sort((a, b) => interestPct[b] - interestPct[a]).slice(0, 2), workStyle: ws as any };
}

/** truth: "plain" = match % only (the engine before the top-3 rules), "rules" = match % + top-3 rules (top3.ts) */
export function evaluate(rank: (a: Attempt) => string[], n = 400, seed0 = 30000, type: ResponderType = "careful", truthMode: "plain" | "rules" = "rules") {
  let hit1 = 0, ov = 0, same1 = 0, rov = 0, inMain = 0; const top1: Record<string, number> = {}; const code = Object.fromEntries(P.map((p) => [p.name, p.code]));
  for (let i = 0; i < n; i++) {
    const seed = seed0 + i, L = latentStudent(seed, content);
    const tv = trueVector(seed), m = matchCareers(tv, P, DEFAULT_CONFIG);
    const truth = (truthMode === "rules" ? rankForReport(m, tv) : m).slice(0, 3).map((c) => c.name), main = mainTypes(tv, 2);
    const a = rank(simulateAttempt(L, content, type, 1)), b = rank(simulateAttempt(L, content, type, 2));
    if (truth.includes(a[0])) hit1++; ov += a.filter((x) => truth.includes(x)).length / 3;
    if (a[0] === b[0]) same1++; rov += a.filter((x) => b.includes(x)).length / 3;
    top1[a[0]] = (top1[a[0]] || 0) + 1; inMain += a.filter((x) => main.includes(code[x][0] as any)).length / 3;
  }
  const pc = (x: number) => Math.round((x / n) * 1000) / 10;
  const maxShare = Math.max(...Object.values(top1));
  return { n, type, top1InTrue3: pc(hit1), top3Overlap: pc(ov), retestSame1: pc(same1), retestOverlap: pc(rov), inTrueMainInterests: pc(inMain), distinctTop1: Object.keys(top1).length, maxTop1Share: pc(maxShare) };
}
export { content, profiles, P };

if (process.argv[1] && process.argv[1].endsWith("accuracy.ts")) {
  const n = Number(process.argv[2] || 300);
  const eng = (a: Attempt) => scoreAttempt(a, content, profiles).top3.map((c) => c.name);
  console.log(JSON.stringify(evaluate(eng, n, 30000, "careful")));
  console.log(JSON.stringify(evaluate(eng, n, 30000, "noisy")));
}
