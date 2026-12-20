// Answer quality → confidence. Simulated students (not real data).
import { describe, it, expect } from "vitest";
import { scoreAttempt } from "../src/engine/scoring";
import { population } from "../src/engine/simulate";
import { CONTENT, PROFILES, makeAttempt } from "./helpers";

const bands = (type: any, n = 300, seed = 77) => { const c: Record<string, number> = { High: 0, Medium: 0, Low: 0 }; population(n, CONTENT, type, seed).forEach(({ attempt }) => c[scoreAttempt(attempt, CONTENT, PROFILES).quality.band]++); return c; };

describe("confidence bands (n = 300 simulated per type)", () => {
  it("careful students are mostly High", () => { const b = bands("careful"); expect(b.High / 300).toBeGreaterThan(0.75); expect(b.Low).toBe(0); });
  it("random tappers are rarely High (live code: 98%)", () => { const b = bands("random"); expect(b.High / 300).toBeLessThan(0.15); });
  it("speeders are Low", () => { expect(bands("speeder").Low / 300).toBeGreaterThan(0.8); });
  it("same-side tappers are Low", () => { expect(bands("sameSide").Low).toBe(300); });
});

describe("edge cases", () => {
  it("an empty attempt is Low with a 'too few answers' warning, and still returns 72 careers", () => {
    const r = scoreAttempt({}, CONTENT, PROFILES);
    expect(r.quality.band).toBe("Low"); expect(r.quality.enoughData).toBe(false); expect(r.quality.flags[0].id).toBe("missing"); expect(r.careers).toHaveLength(72);
  });
  it("all-neutral answers: no crash, parts are neutral, confidence not High", () => {
    const st = makeAttempt({ types: [], traits: { O: 0, C: 0, E: 0, A: 0, N: 0 } }); const r = scoreAttempt(st, CONTENT, PROFILES);
    expect(r.careers).toHaveLength(72); expect(r.quality.band).not.toBe("High");
  });
  it("all-extreme answers: no crash and every part stays 0–100", () => {
    const st = makeAttempt({ types: ["R", "I", "A", "S", "E", "C"], correct: { V: true, N: true, S: true, L: true }, traits: { O: 1, C: 1, E: 1, A: 1, N: 1 }, values: ["wealth", "security", "creativity"] });
    const r = scoreAttempt(st, CONTENT, PROFILES);
    r.careers.forEach((c) => Object.values(c.parts).forEach((v) => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(100); }));
  });
  it("missing sections are reported, not crashed on", () => {
    const st = makeAttempt({ types: ["C", "E"] }); delete st.personality; delete st.aptitude;
    const r = scoreAttempt(st, CONTENT, PROFILES); expect(r.quality.band).toBe("Low"); expect(r.quality.flags[0].text).toMatch(/Brain Games|What would you do/);
  });
  it("a business-minded student who always picks the right side is NOT flagged as careless", () => {
    const st = makeAttempt({ types: ["E", "C", "S", "A", "I", "R"], values: ["wealth", "leadership", "security"], traits: { E: 1, C: 1 } });
    const r = scoreAttempt(st, CONTENT, PROFILES); expect(r.quality.flags.find((f) => f.id === "side")).toBeUndefined();
  });
  it("same input always gives the same output", () => {
    const st = population(1, CONTENT, "careful", 5)[0].attempt;
    expect(JSON.stringify(scoreAttempt(st, CONTENT, PROFILES))).toBe(JSON.stringify(scoreAttempt(JSON.parse(JSON.stringify(st)), CONTENT, PROFILES)));
  });
});
