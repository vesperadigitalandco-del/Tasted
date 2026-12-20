import { describe, it, expect } from "vitest";
import { cosine, sim01, centred, hash32, mean, median, phi, clamp } from "../src/engine/util";
import { codeVector, careerTraitVector, requirement, layerFits, matchCareers, DEFAULT_CONFIG } from "../src/engine/match";
import { raschEAP } from "../src/engine/sections";
import { PROFILES } from "./helpers";

describe("vector maths", () => {
  it("cosine and sim01", () => {
    expect(cosine([1, 0], [1, 0])).toBeCloseTo(1); expect(cosine([1, 0], [-1, 0])).toBeCloseTo(-1); expect(cosine([1, 0], [0, 1])).toBeCloseTo(0);
    expect(cosine([0, 0], [1, 2])).toBeNull(); expect(sim01([0, 0], [1, 2])).toBe(0.5); expect(sim01([1, 2], [2, 4])).toBeCloseTo(1);
  });
  it("centring, mean, median, clamp, phi", () => {
    expect(centred([1, 2, 3])).toEqual([-1, 0, 1]); expect(mean([])).toBeNull(); expect(median([3, 1, 2])).toBe(2); expect(median([1, 2, 3, 4])).toBe(2.5);
    expect(clamp(2)).toBe(1); expect(clamp(-1)).toBe(0); expect(phi(0)).toBeCloseTo(0.5, 6); expect(phi(1.96)).toBeCloseTo(0.975, 3);
  });
  it("hash is deterministic", () => { expect(hash32("abc")).toBe(hash32("abc")); expect(hash32("abc")).not.toBe(hash32("abd")); });
});

describe("career vectors", () => {
  it("code vector weights letters 3/2/1", () => { expect(codeVector("CEI")).toEqual([0, 1, 0, 0, 2, 3]); expect(codeVector("")).toEqual([0, 0, 0, 0, 0, 0]); });
  it("trait vector follows RIASEC→Big Five correlations", () => {
    const e = careerTraitVector("E"); expect(e[2]).toBeCloseTo(3 * 0.41); // Extraversion for an Enterprising-first career
    expect(careerTraitVector("R").every((x) => x === 0)).toBe(true);     // Realistic has no FFM relation
  });
  it("aptitude requirement rises 12.5 points per need level", () => { expect(requirement(1, DEFAULT_CONFIG)).toBe(20); expect(requirement(5, DEFAULT_CONFIG)).toBe(70); });
});

describe("Rasch EAP", () => {
  it("more right answers → higher ability; no answers → prior", () => {
    expect(raschEAP([], 0.5).theta).toBeCloseTo(0.5, 1);
    const lo = raschEAP([{ b: 0, x: 0 }, { b: 0, x: 0 }], 0).theta, hi = raschEAP([{ b: 0, x: 1 }, { b: 0, x: 1 }], 0).theta;
    expect(hi).toBeGreaterThan(0); expect(lo).toBeLessThan(0); expect(hi).toBeCloseTo(-lo, 6);
  });
});

const flatStudent = { interestPct: { R: 50, I: 50, A: 50, S: 50, E: 50, C: 50 }, code: "RIA", aptitude: { V: 50, N: 50, S: 50, L: 50 }, valuesNorm: Object.fromEntries(["wealth", "security", "creativity", "helping", "leadership", "independence", "recognition", "balance", "adventure", "mastery"].map((v) => [v, 0.5])), personality: { O: 50, C: 50, E: 50, A: 50, N: 50 }, subjects: [] as string[] } as any;

describe("layer fits", () => {
  it("a student with no preferences gets the neutral 0.5 on interest, values and personality", () => {
    const f = layerFits(flatStudent, PROFILES[0]);
    expect(f.interestRiasec).toBe(0.5); expect(f.values).toBe(0.5); expect(f.personality).toBe(0.5); expect(f.subjects).toBe(0.5);
  });
  it("aptitude: no penalty for being above the requirement, linear penalty below", () => {
    const p = { ...PROFILES[0], need: { V: 5, N: 5, S: 5, L: 5 } };
    expect(layerFits({ ...flatStudent, aptitude: { V: 100, N: 100, S: 100, L: 100 } }, p).aptitude).toBe(1);
    expect(layerFits({ ...flatStudent, aptitude: { V: 70, N: 70, S: 70, L: 70 } }, p).aptitude).toBe(1);
    expect(layerFits({ ...flatStudent, aptitude: { V: 50, N: 50, S: 50, L: 50 } }, p).aptitude).toBeCloseTo(0.5);
    expect(layerFits({ ...flatStudent, aptitude: { V: 0, N: 0, S: 0, L: 0 } }, p).aptitude).toBe(0);
  });
  it("favourite subjects: binary cosine overlap", () => {
    const p = { ...PROFILES[0], subjects: ["commerce", "maths"] };
    expect(layerFits({ ...flatStudent, subjects: ["commerce", "maths"] }, p).subjects).toBeCloseTo(1);
    expect(layerFits({ ...flatStudent, subjects: ["art"] }, p).subjects).toBe(0);
  });
  it("interest similarity is 1 when the student's pattern equals the career code", () => {
    const p = { ...PROFILES[0], code: "CEI", onet: null };
    expect(layerFits({ ...flatStudent, interestPct: { R: 0, I: 1, A: 0, S: 0, E: 2, C: 3 } }, p).interestRiasec).toBeCloseTo(1);
  });
});

describe("career matching", () => {
  const out = matchCareers(flatStudent, PROFILES);
  it("scores every site career, sorted high to low", () => {
    expect(out).toHaveLength(72);
    for (let i = 1; i < out.length; i++) expect(out[i - 1].score).toBeGreaterThanOrEqual(out[i].score);
  });
  it("the shown % reconciles exactly with the shown parts (report line)", () => {
    const w = DEFAULT_CONFIG.fitWeights, ew = DEFAULT_CONFIG.envWeight;
    for (const c of out) {
      const base = (w.interest * c.parts.interest + w.aptitude * c.parts.aptitude + w.values * c.parts.values + w.personality * c.parts.personality) / 100;
      expect(c.score).toBeCloseTo(base * (1 - ew + ew * c.parts.env), 12); expect(c.pct).toBe(Math.round(c.score * 100));
      Object.values(c.parts).forEach((v) => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(100); });
    }
  });
  it("is deterministic", () => { expect(matchCareers(flatStudent, PROFILES).map((c) => c.name)).toEqual(out.map((c) => c.name)); });
  it("weights add up to 1", () => { const w = DEFAULT_CONFIG.fitWeights; expect(w.interest + w.aptitude + w.values + w.personality).toBeCloseTo(1); });
});
