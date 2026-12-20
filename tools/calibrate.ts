// Calibration + evaluation on SIMULATED students (no real data exists yet).
//   npx tsx tools/calibrate.ts            → prints the evaluation
//   npx tsx tools/calibrate.ts --write    → also writes layerScale into config/weights.json
// Writes the numbers it prints to data/simulation_report.json so README/AUDIT quote them with their n.
import fs from "node:fs";
// @ts-ignore - plain JS harness
import { loadSite, siteContent } from "./site-harness.mjs";
import { population, latentStudent, simulateAttempt, type ResponderType } from "../src/engine/simulate";
import { scoreAttempt, withMeta, studentVector } from "../src/engine/scoring";
import { layerFits, DEFAULT_CONFIG } from "../src/engine/match";
import { scoreInterest, scoreAptitude, scorePersonality, scoreValues } from "../src/engine/sections";

import { execSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
// "live" = the scoring code on main before this branch (commit 4e5cfca), run on the same simulated answers
const BASE_FILE = path.join(os.tmpdir(), "tasted-main-index.html");
fs.writeFileSync(BASE_FILE, execSync("git show 4e5cfca:index.html", { maxBuffer: 64 << 20 }));
const BASE = loadSite(BASE_FILE);
const S = loadSite(), content = siteContent(S), profiles = S.careerProfiles().map((p: any) => ({ idx: p.idx, name: p.name, stream: p.stream, code: p.code, need: p.need, values: p.values, ws: p.ws }));
const write = process.argv.includes("--write");
const N = 1500;
const out: any = { baseline: "main @ 4e5cfca (before this branch), same simulated answers", generatedAt: new Date().toISOString().slice(0, 10), note: "Simulated students only. These numbers describe the engine's behaviour on synthetic answers, not accuracy on real students.", n: {} };

// 0. Career norms: each career's average layer fit over simulated typical students (prior norms)
{
  const sums: Record<string, Record<string, number>> = {};
  const ref = population(1000, content, "careful", 777);
  for (const { attempt } of ref) {
    const i = scoreInterest(attempt.interest || {}, content), a = scoreAptitude(attempt, content), p = scorePersonality(attempt.personality || {}, content), v = scoreValues(attempt.values || {}, content);
    const s = studentVector(attempt, content, { interest: i, aptitude: a, personality: p, values: v });
    withMeta(profiles).forEach((c) => { const f = layerFits(s, c); const o = (sums[c.name] = sums[c.name] || { interest: 0, aptitude: 0, values: 0, personality: 0 }); (["interest", "aptitude", "values", "personality"] as const).forEach((L) => (o[L] += f[L] / ref.length)); });
  }
  Object.values(sums).forEach((o) => Object.keys(o).forEach((k) => (o[k] = Math.round(o[k] * 1000) / 1000)));
  out.n.careerNorms = ref.length;
  if (write) { fs.writeFileSync("config/career_norms.json", JSON.stringify({ note: "PRIOR norms: each career's average layer fit (0-1) over 1,000 simulated students (tools/calibrate.ts). Replace with real averages once n >= 300 per class band.", n: ref.length, careers: sums }, null, 1) + "\n"); DEFAULT_CONFIG.careerNorms = sums; }
}
// 1. Layer spread → layerScale
const careful = population(N, content, "careful", 1000);
const sd = (a: number[]) => { const m = a.reduce((s, x) => s + x, 0) / a.length; return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); };
const layers = ["interest", "aptitude", "values", "personality"] as const;
const spread: Record<string, number[]> = { interest: [], aptitude: [], values: [], personality: [] };
for (const { attempt } of careful.slice(0, 600)) {
  const i = scoreInterest(attempt.interest || {}, content), a = scoreAptitude(attempt, content), p = scorePersonality(attempt.personality || {}, content), v = scoreValues(attempt.values || {}, content);
  const s = studentVector(attempt, content, { interest: i, aptitude: a, personality: p, values: v });
  const fits = withMeta(profiles).map((c) => { const f = layerFits(s, c), m = DEFAULT_CONFIG.careerNorms?.[c.name] || {}; return Object.fromEntries(layers.map((L) => [L, f[L] - (m[L] ?? 0.5)])) as Record<string, number>; });
  layers.forEach((L) => spread[L].push(sd(fits.map((f) => f[L]))));
}
const meanSd = Object.fromEntries(layers.map((L) => [L, spread[L].reduce((s, x) => s + x, 0) / spread[L].length]));
const target = layers.reduce((s, L) => s + meanSd[L], 0) / layers.length;
// equalise spread by shrinking layers that spread more than average; never amplify (amplifying a weakly measured layer
// such as 3-puzzle aptitude mostly amplifies noise: retest same #1 fell from 32% to 23% in simulation, n = 500)
const layerScale = Object.fromEntries(layers.map((L) => [L, Math.min(1, Math.round((target / meanSd[L]) * 100) / 100)]));
out.layerSpreadBeforeScaling = Object.fromEntries(layers.map((L) => [L, Math.round(meanSd[L] * 1000) / 1000]));
out.layerScaleIfEqualised = layerScale; out.layerScaleUsed = DEFAULT_CONFIG.layerScale; out.n.layerScale = 600;
if (write && JSON.parse(fs.readFileSync("config/weights.json", "utf8")).equaliseLayers) { const w = JSON.parse(fs.readFileSync("config/weights.json", "utf8")); w.layerScale = layerScale; fs.writeFileSync("config/weights.json", JSON.stringify(w, null, 2) + "\n"); DEFAULT_CONFIG.layerScale = layerScale as any; }

// 2. Confidence bands by responder type: new engine vs live
const types: ResponderType[] = ["careful", "noisy", "random", "speeder", "sameSide"];
out.confidence = {};
for (const ty of types) {
  const pop = ty === "careful" ? careful : population(N, content, ty, 5000);
  const neu: Record<string, number> = { High: 0, Medium: 0, Low: 0 }, old: Record<string, number> = { High: 0, Medium: 0, Low: 0 };
  for (const { attempt } of pop) { neu[scoreAttempt(attempt, content, profiles).quality.band]++; old[BASE.computeReport(JSON.parse(JSON.stringify(attempt))).validity.band]++; }
  out.confidence[ty] = { n: pop.length, engine: neu, live: old };
}
// 3. Hub careers: how often each career is #1 for random tappers and for careful students
const share = (pop: any[], fn: (a: any) => string) => { const c: Record<string, number> = {}; pop.forEach(({ attempt }) => { const k = fn(attempt); c[k] = (c[k] || 0) + 1; }); const top = Object.entries(c).sort((a, b) => b[1] - a[1]); return { n: pop.length, distinctTop1: top.length, maxShare: Math.round((top[0][1] / pop.length) * 1000) / 10, top3: top.slice(0, 3) }; };
const randomPop = population(N, content, "random", 9000);
out.hubs = {
  random: { engine: share(randomPop, (a) => scoreAttempt(a, content, profiles).top3[0].name), live: share(randomPop, (a) => BASE.computeReport(JSON.parse(JSON.stringify(a))).top3[0].name) },
  careful: { engine: share(careful, (a) => scoreAttempt(a, content, profiles).top3[0].name), live: share(careful, (a) => BASE.computeReport(JSON.parse(JSON.stringify(a))).top3[0].name) },
  expectedIfUniform: Math.round(1000 / profiles.length) / 10,
};
// 4. Stream of #1 career for random tappers (should be ~ equal thirds: Commerce 26, Science 24, Arts 22 of 72)
const streams = (fn: (a: any) => string) => { const c: Record<string, number> = {}; randomPop.forEach(({ attempt }) => { const k = fn(attempt); c[k] = (c[k] || 0) + 1; }); return c; };
out.randomTop1Stream = { n: N, engine: streams((a) => scoreAttempt(a, content, profiles).top3[0].stream), live: streams((a) => BASE.computeReport(JSON.parse(JSON.stringify(a))).top3[0].stream), careersPerStream: { Commerce: 26, Science: 24, Arts: 22 } };
// 5. Retest stability: same hidden student, answers regenerated with fresh noise
const stab = (fn: (a: any) => string[]) => { let same1 = 0, overlap = 0; const n = 600; for (let i = 0; i < n; i++) { const L = latentStudent(20000 + i, content); const a = fn(simulateAttempt(L, content, "careful", 1)), b = fn(simulateAttempt(L, content, "careful", 2)); if (a[0] === b[0]) same1++; overlap += a.filter((x) => b.includes(x)).length / 3; } return { n, sameTop1: Math.round((same1 / n) * 1000) / 10, top3Overlap: Math.round((overlap / n) * 1000) / 10 }; };
out.retest = { engine: stab((a) => scoreAttempt(a, content, profiles).top3.map((c) => c.name)), live: stab((a) => BASE.computeReport(JSON.parse(JSON.stringify(a))).top3.map((c: any) => c.name)) };
// 6. Separation between #1 and #10
const gaps = careful.slice(0, 600).map(({ attempt }) => { const c = scoreAttempt(attempt, content, profiles).careers; return c[0].pct - c[9].pct; }).sort((a, b) => a - b);
const gapsLive = careful.slice(0, 600).map(({ attempt }) => { const c = BASE.computeReport(JSON.parse(JSON.stringify(attempt))).careers; return c[0].pct - c[9].pct; }).sort((a: number, b: number) => a - b);
out.gapTop1Top10 = { n: 600, engineMedian: gaps[300], liveMedian: gapsLive[300] };
fs.writeFileSync("data/simulation_report.json", JSON.stringify(out, null, 1) + "\n");
console.log(JSON.stringify(out, null, 1));
