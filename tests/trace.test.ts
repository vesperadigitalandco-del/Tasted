// "Every number on the report comes from the student's answers": for each number the report shows, changing the
// answers it is documented to come from (REPORT_TRACE.md) changes it, and changing any other answers never does.
import { describe, it, expect } from "vitest";
import { population } from "../src/engine/simulate";
import { rng } from "../src/engine/util";
import { SITE, CONTENT, clone } from "./helpers";

type Src = "interest" | "aptitude" | "personality" | "values" | "subjects" | "workspace" | "learning" | "risk" | "readiness";
const ALL: Src[] = ["interest", "aptitude", "personality", "values", "subjects", "workspace", "learning", "risk", "readiness"];
function complete(st: any, r: () => number) {
  st.learning = Object.fromEntries(["l1", "l2", "l3", "l4", "l5", "l6"].map((k) => [k, r() < 0.5 ? -1 : 1]));
  st.lesson = { format: ["read", "see", "try"][Math.floor(r() * 3)], correct: r() < 0.6 };
  st.values.risk = { r1: Math.round(r() * 100), r2: Math.round(r() * 100), r3: Math.round(r() * 100) };
  st.values.alloc = { fd: 20, gold: 10, mf: 15, startup: 5 };
  st.readiness = { concern: Math.floor(r() * 3), control: Math.floor(r() * 3), curiosity: Math.floor(r() * 3), confidence: Math.floor(r() * 3) };
  return st;
}
function perturb(st0: any, src: Src, r: () => number) {
  const st = clone(st0);
  if (src === "interest") { const ty = ["R", "I", "A", "S", "E", "C"].sort(() => r() - 0.5); st.interest.top2 = ty.slice(0, 2); CONTENT.pairs.forEach((p) => (st.interest[p.id] = r() < 0.5 ? p.a[0] : p.b[0])); }
  if (src === "aptitude") { Object.keys(st.aptitude).forEach((id) => { const it = CONTENT.aptitude.find((x) => x.id === id)!; st.aptitude[id] = { choice: st.aptitude[id].choice === it.answer ? (it.answer + 1) % 4 : it.answer, ms: 9000 }; }); st.memory = { done: true, best: st.memory?.best === 7 ? 3 : 7 }; }
  if (src === "personality") CONTENT.personality.forEach((p) => (st.personality[p.id] = -(st.personality[p.id] ?? 0) || (r() < 0.5 ? 1 : -1)));
  if (src === "values") { const v = [...CONTENT.values].sort(() => r() - 0.5); v.forEach((id, i) => (st.values.sort[id] = i < 3 ? 2 : i < 7 ? 1 : 0)); st.values.rank = v.slice(0, 3); }
  if (src === "subjects") st.intake.subjects = st.intake.subjects.includes("art") ? ["maths", "physics"] : ["art", "english", "languages"];
  if (src === "workspace") st.values.workspace = st.values.workspace === "studio" ? "lab" : "studio";
  if (src === "learning") { Object.keys(st.learning).forEach((k) => (st.learning[k] = -st.learning[k])); st.lesson = { ...st.lesson, format: st.lesson.format === "try" ? "read" : "try" }; }
  if (src === "risk") st.values.risk = { r1: 100 - st.values.risk.r1, r2: 100 - st.values.risk.r2, r3: 100 - st.values.risk.r3 };
  if (src === "readiness") Object.keys(st.readiness).forEach((k) => (st.readiness[k] = 2 - st.readiness[k]));
  return st;
}
// number shown on the report → function that reads it, and the answers it is documented to come from
const TRACE: [string, (R: any) => unknown, Src[]][] = [
  ["Interest code (hero)", (R) => R.interest.code, ["interest"]],
  ["Tri-stream % (donut, rows)", (R) => R.tri.pct, ["interest", "aptitude", "subjects", "values"]],
  ["Stream fit scores and parts table", (R) => [R.stream.scores, R.stream.parts], ["interest", "aptitude", "subjects", "values"]],
  ["Top 3 match % and fit bars", (R) => R.top3.map((c: any) => [c.name, c.pct, c.parts]), ["interest", "subjects", "aptitude", "values", "personality", "workspace", "learning", "risk"]],
  ["Next closest careers %", (R) => R.careers.slice(3, 6).map((c: any) => [c.name, c.pct]), ["interest", "subjects", "aptitude", "values", "personality", "workspace", "learning", "risk"]],
  ["Stream card evidence (interest)", (R) => R.interest.pct, ["interest"]],
  ["Stream card evidence (skills) + career chart 'You' line", (R) => R.aptitude.domain, ["aptitude"]],
  ["Career Affinity Radar", (R) => R.clusters.map((c: any) => c.score), ["interest", "aptitude"]],
  ["Learning Style Map", (R) => [R.learning.x, R.learning.y], ["learning"]],
  ["Strengths & growth scores", (R) => R.sg.all.map((x: any) => [x.key, x.score]), ["aptitude", "personality"]],
  ["Top 3 values podium", (R) => R.values.rank, ["values"]],
  ["Risk style", (R) => [R.values.risk, R.values.sliderRisk], ["risk"]],
  ["Career readiness", (R) => R.readiness.score, ["readiness"]],
];
const r = rng(99);
const base = population(30, CONTENT, "careful", 333).map(({ attempt }) => complete(clone(attempt), r));
const report = (st: any) => SITE.computeReport(clone(st));

describe("report traceability (engine running inside the real index.html code, n = 30 simulated students)", () => {
  it("the report uses the engine and scores all 72 site careers", () => { const R = report(base[0]); expect(R.engineVersion).toMatch(/^3\./); expect(R.careers).toHaveLength(72); expect(R.top3).toHaveLength(3); });
  for (const [label, read, sources] of TRACE) {
    it(`${label}: changes with ${sources.join(", ")} and with nothing else`, () => {
      for (const src of ALL) {
        let changed = 0;
        base.forEach((st, i) => { const a = JSON.stringify(read(report(st))), b = JSON.stringify(read(report(perturb(st, src, rng(i + 1))))); if (a !== b) changed++; });
        if (sources.includes(src)) expect(changed, `${label} should respond to ${src}`).toBeGreaterThan(0);
        else expect(changed, `${label} must not depend on ${src}`).toBe(0);
      }
    });
  }
  it("confidence responds to answer quality", () => {
    const rand = population(20, CONTENT, "random", 4).map(({ attempt }) => report(complete(clone(attempt), r)).validity.band);
    const good = base.slice(0, 20).map((st) => report(st).validity.band);
    expect(good.filter((b) => b === "High").length).toBeGreaterThan(rand.filter((b) => b === "High").length);
  });
});
