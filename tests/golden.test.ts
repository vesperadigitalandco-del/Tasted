// Golden profiles: clear-cut students must get the careers a counsellor would expect in their top 3.
import { describe, it, expect } from "vitest";
import { scoreAttempt } from "../src/engine/scoring";
import { CONTENT, PROFILES, makeAttempt } from "./helpers";

const top3 = (o: Parameters<typeof makeAttempt>[0]) => scoreAttempt(makeAttempt(o), CONTENT, PROFILES).top3.map((c) => c.name);
const any = (names: string[], wanted: RegExp) => names.some((n) => wanted.test(n));

describe("golden profiles", () => {
  it("strong numbers + Conventional/Enterprising → CA / finance", () => {
    const t = top3({ types: ["C", "E", "I", "R", "S", "A"], subjects: ["commerce", "maths"], correct: { N: true, L: true }, traits: { C: 1 }, values: ["security", "wealth", "mastery"], workspace: "office" });
    expect(any(t, /CA \(|CMA|Auditor|Taxation|Financial Analyst|Actuary|Risk|Banking|Equity|Asset|Investment/)).toBe(true);
  });
  it("Realistic/Investigative + strong maths, spatial, logic → engineering / tech", () => {
    const t = top3({ types: ["R", "I", "C", "E", "A", "S"], subjects: ["physics", "maths", "computers"], correct: { N: true, S: true, L: true }, traits: { O: 1, C: 1 }, values: ["mastery", "creativity", "independence"], workspace: "lab" });
    expect(any(t, /Engineer|Robotics|Aerospace|Quantum|Cyber|Data Science|Astronaut|Pilot/)).toBe(true);
  });
  it("Artistic + visual strength → design", () => {
    const t = top3({ types: ["A", "R", "E", "I", "S", "C"], subjects: ["art", "computers"], correct: { S: true }, traits: { O: 1 }, values: ["creativity", "independence", "recognition"], workspace: "studio" });
    expect(any(t, /Designer|Animator|Architecture|Photographer|Filmmaker/)).toBe(true);
  });
  it("Social + Investigative + biology + helping → medicine / care / psychology", () => {
    const t = top3({ types: ["S", "I", "R", "A", "C", "E"], subjects: ["biology", "chemistry"], correct: { V: true, L: true }, traits: { A: 1, C: 1 }, values: ["helping", "mastery", "security"], workspace: "lab" });
    expect(any(t, /Doctor|Nurse|Psychologist|Pharmacy|Biomedical|Biotech|Geneticist/)).toBe(true);
  });
  it("Enterprising + Social + words + leadership → business / law / media leadership", () => {
    const t = top3({ types: ["E", "S", "A", "C", "I", "R"], subjects: ["english", "economics"], correct: { V: true }, traits: { E: 1 }, values: ["leadership", "recognition", "wealth"], workspace: "office" });
    expect(any(t, /Business|Marketing|Lawyer|Public Relations|Event|Hotel|Civil Services|Social Media/)).toBe(true);
  });
  it("Artistic + Social + words → writing / teaching / psychology", () => {
    const t = top3({ types: ["A", "S", "I", "E", "C", "R"], subjects: ["english", "languages"], correct: { V: true }, traits: { O: 1, A: 1 }, values: ["creativity", "helping", "balance"], workspace: "remote" });
    expect(any(t, /Writer|Journalist|Translator|Teacher|Psychologist|Content|Filmmaker|Social/)).toBe(true);
  });
});
