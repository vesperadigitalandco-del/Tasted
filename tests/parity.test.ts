// The engine's section scorers must give exactly the numbers the live report already shows.
import { describe, it, expect } from "vitest";
import { scoreInterest, scoreAptitude, scorePersonality, scoreValues, nextAptitudeItem } from "../src/engine/sections";
import { population } from "../src/engine/simulate";
import { LIVE, CONTENT, clone } from "./helpers";

const pop = [...population(150, CONTENT, "careful", 1), ...population(100, CONTENT, "random", 2), ...population(50, CONTENT, "noisy", 3)];
describe("section scores match the live index.html formulas", () => {
  it("interest %, differentiation (n = 300)", () => pop.forEach(({ attempt }) => { const a = scoreInterest(attempt.interest || {}, CONTENT), b = LIVE.scoreInterest(clone(attempt.interest)); expect(a.pct).toEqual(b.pct); expect(a.differentiation).toBe(b.differentiation); }));
  it("aptitude domain scores and Rasch estimates with the correlated prior switched off, before Eagle Eye (n = 300)", () => pop.forEach(({ attempt }) => { const a = scoreAptitude({ ...attempt, oddOne: null }, CONTENT, {}, 0), b = LIVE.scoreAptitude(clone(attempt.aptitude), attempt.memory, attempt.tower, attempt.intake!.cls); expect(a.domain).toEqual(b.domain); expect(a.theta).toEqual(b.theta); expect(a.se).toEqual(b.se); }));
  it("personality % and contradictions (n = 300)", () => pop.forEach(({ attempt }) => { const a = scorePersonality(attempt.personality || {}, CONTENT), b = LIVE.scorePersonality(clone(attempt.personality)); expect(a.pct).toEqual(b.pct); expect(a.contradictions).toBe(b.contradictions); }));
  it("values (n = 300)", () => pop.forEach(({ attempt }) => { expect(scoreValues(attempt.values!, CONTENT).norm).toEqual(LIVE.scoreValues(clone(attempt.values)).norm); }));
  it("adaptive puzzle picker chooses the same next puzzle", () => pop.slice(0, 100).forEach(({ attempt }) => {
    const ans: any = {}; for (const id of Object.keys(attempt.aptitude!)) { const a = nextAptitudeItem(ans, attempt.intake!.cls!, CONTENT), b = LIVE.nextAptitudeItem(clone(ans), attempt.intake!.cls); expect(a?.id).toBe(b?.id); ans[id] = attempt.aptitude![id]; }
  }));
});

describe("10th pass vs 12th pass puzzle difficulty", () => {
  const firstItems = (cls: number) => { const ans: any = {}; const ids: string[] = []; let it; while ((it = LIVE.nextAptitudeItem(ans, cls))) { ids.push(it.id); ans[it.id] = { choice: it.answer }; } return ids; };
  it("12 pass never sees the easiest puzzles; 10th pass never sees the hardest", () => {
    const easiest = CONTENT.aptitude.filter((x) => x.b <= -1.5).map((x) => x.id), hardest = CONTENT.aptitude.filter((x) => x.b >= 2.4).map((x) => x.id);
    for (let wrong = 0; wrong < 2; wrong++) {
      const ans12: any = {}, ans10: any = {}; let it;
      while ((it = LIVE.nextAptitudeItem(ans12, 13))) ans12[it.id] = { choice: wrong ? -1 : it.answer };
      while ((it = LIVE.nextAptitudeItem(ans10, 10.5))) ans10[it.id] = { choice: wrong ? -1 : it.answer };
      expect(Object.keys(ans12).some((id) => easiest.includes(id))).toBe(false);
      expect(Object.keys(ans10).some((id) => hardest.includes(id))).toBe(false);
    }
  });
  it("starting puzzles differ, and 12 pass starts harder", () => {
    const b = (ids: string[]) => ids.slice(0, 4).reduce((s, id) => s + CONTENT.aptitude.find((x) => x.id === id)!.b, 0);
    expect(b(firstItems(13))).toBeGreaterThan(b(firstItems(10.5)));
  });
  it("every class still gets 3 puzzles per skill", () => [8, 9, 10, 10.5, 11, 12, 13].forEach((c) => expect(firstItems(c)).toHaveLength(12)));
});

describe("career profiles are keyed by name", () => {
  it("all 72 careers have a profile, and shuffling the career list does not change any career's profile", () => {
    const before = Object.fromEntries(LIVE.careerProfiles().map((p: any) => [p.name, JSON.stringify([p.code, p.need, p.values, p.ws])]));
    expect(Object.keys(before)).toHaveLength(72);
    LIVE.CAREERS_RAW.reverse();
    const after = Object.fromEntries(LIVE.careerProfiles().map((p: any) => [p.name, JSON.stringify([p.code, p.need, p.values, p.ws])]));
    LIVE.CAREERS_RAW.reverse();
    expect(after).toEqual(before);
  });
});
