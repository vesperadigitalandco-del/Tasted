// Top-3 rules (src/engine/top3.ts) and the accuracy gain they bring, on simulated students.
import { describe, it, expect } from "vitest";
import { scoreAttempt, withMeta } from "../src/engine/scoring";
import { matchCareers, DEFAULT_CONFIG } from "../src/engine/match";
import { rankForReport, mainTypes, DEFAULT_TOP3_RULES } from "../src/engine/top3";
import { population } from "../src/engine/simulate";
import RULES from "../config/top3_rules.json";
import { CONTENT, PROFILES, SITE, LIVE, makeAttempt, clone } from "./helpers";
// @ts-ignore - tool module
import { evaluate, vec } from "../tools/accuracy";

const P = withMeta(PROFILES);
const code = Object.fromEntries(P.map((p) => [p.name, p.code]));

describe("top-3 rules", () => {
  it("niche list = careers whose own demand line says niche / very few seats", () => {
    const re = new RegExp(RULES.nichePattern, "i");
    const fromSite = LIVE.CAREERS_RAW.filter((c: any) => re.test(c.demand || "")).map((c: any) => c.name).sort();
    expect(fromSite).toEqual([...RULES.niche].sort());
    Object.keys(RULES.manualNiche).forEach((n) => expect(P.some((p) => p.name === n)).toBe(true));
  });

  it("main interest types: top 2, plus any type tied with the 2nd", () => {
    expect(mainTypes({ code: "SCE", interestPct: { R: 20, I: 0, A: 20, S: 100, E: 40, C: 100 } }, 2)).toEqual(["S", "C"]);
    expect(mainTypes({ code: "SCE", interestPct: { R: 20, I: 0, A: 20, S: 100, E: 60, C: 60 } }, 2)).toEqual(["S", "C", "E"]);
    expect(mainTypes({ code: "", interestPct: { R: null, I: null, A: null, S: null, E: null, C: null } }, 2)).toEqual([]);
  });

  it("no interest answers → plain match order", () => {
    const s = vec(makeAttempt({ types: ["R", "I", "A", "S", "E", "C"] }));
    const m = matchCareers(s, P);
    expect(rankForReport(m, { code: "", interestPct: { R: null, I: null, A: null, S: null, E: null, C: null } }).map((c) => c.name)).toEqual(m.map((c) => c.name));
  });

  it("every top-3 career comes from the student's two strongest interest types and is not niche (1,000 simulated students)", () => {
    let shown = 0, off = 0, niche = 0, possible = 0;
    const nicheSet = new Set(DEFAULT_TOP3_RULES.niche);
    for (const { attempt } of population(1000, CONTENT, "careful", 4242)) {
      const r = scoreAttempt(attempt, CONTENT, PROFILES), main = mainTypes(r.student, 2);
      const eligible = r.careers.filter((c) => main.includes(c.code[0] as any) && !nicheSet.has(c.name)).length;
      if (eligible < 3) continue; possible++;
      r.top3.forEach((c) => { shown++; if (!main.includes(c.code[0] as any)) off++; if (nicheSet.has(c.name)) niche++; });
      // within the top 3 the order is still by match %
      expect(r.top3[0].score).toBeGreaterThanOrEqual(r.top3[1].score); expect(r.top3[1].score).toBeGreaterThanOrEqual(r.top3[2].score);
    }
    expect(possible).toBeGreaterThan(950);
    expect(off).toBe(0); expect(niche).toBe(0); expect(shown).toBe(possible * 3);
  });

  it("the student who used to get Translator / Linguist at #1 now gets careers from their own interests", () => {
    // Social + Conventional student (weak on Artistic): before, #1 was Translator / Linguist (main type Artistic)
    const st = makeAttempt({ types: ["S", "C", "E", "R", "A", "I"], subjects: ["english", "commerce"], correct: { V: true, L: true }, values: ["balance", "independence", "mastery"], workspace: "office" });
    const r = scoreAttempt(st, CONTENT, PROFILES);
    r.top3.forEach((c) => expect(["S", "C"]).toContain(c.code[0]));
    expect(r.top3.some((c) => /Translator/.test(c.name))).toBe(false);
  });

  it("the live report (index.html + engine) shows exactly the engine's top 3 and next closest", () => {
    for (const { attempt } of population(25, CONTENT, "careful", 777)) {
      const site = SITE.computeReport(clone(attempt)), eng = scoreAttempt(attempt, CONTENT, PROFILES);
      expect(site.top3.map((c: any) => c.name)).toEqual(eng.top3.map((c) => c.name));
      expect(site.careers.slice(3, 6).map((c: any) => c.name)).toEqual(eng.careers.slice(3, 6).map((c) => c.name));
    }
  });
});

describe("top-3 accuracy on simulated students (tools/accuracy.ts)", () => {
  // before = match % only, with every layer at full scale (the engine as of 20 Dec 2026)
  const BEFORE_CFG = { ...DEFAULT_CONFIG, layerScale: { interest: 1, aptitude: 1, values: 1, personality: 1 } };
  const before = (a: any) => matchCareers(vec(a), P, BEFORE_CFG).slice(0, 3).map((c) => c.name);
  const after = (a: any) => scoreAttempt(a, CONTENT, PROFILES).top3.map((c) => c.name);
  it("recovers more of each student's true top 3, and is steadier on a retake", () => {
    const b = evaluate(before, 200, 80000, "careful"), a = evaluate(after, 200, 80000, "careful");
    expect(a.top3Overlap).toBeGreaterThanOrEqual(b.top3Overlap + 5);
    expect(a.top1InTrue3).toBeGreaterThanOrEqual(b.top1InTrue3 + 5);
    expect(a.retestOverlap).toBeGreaterThanOrEqual(b.retestOverlap);
    expect(a.inTrueMainInterests).toBeGreaterThanOrEqual(b.inTrueMainInterests + 5);
  });
});
