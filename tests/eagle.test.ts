import { describe, it, expect } from "vitest";
import { scoreEagle, scoreAptitude, EAGLE_B, EAGLE_WEIGHT } from "../src/engine/sections";
import { CONTENT } from "./helpers";

const R = (spec: ("c" | "w" | "t" | "i")[], ms = 1500) => ({ done: true, perRoundMs: 4000, rounds: spec.map((s, i) => s === "t" ? { r: i + 1, b: EAGLE_B[i], grid: 0, status: "timeout" as const } : s === "i" ? { r: i + 1, b: EAGLE_B[i], grid: 0, status: "interrupted" as const } : { r: i + 1, b: EAGLE_B[i], grid: 0, status: "answered" as const, correct: s === "c", ms }) });

describe("Eagle Eye scoring", () => {
  it("not played or unfinished gives no score", () => { expect(scoreEagle(null).pct).toBeNull(); expect(scoreEagle({ done: false }).pct).toBeNull(); });
  it("more right means a higher score; faster correct taps add to it", () => {
    const lo = scoreEagle(R(["c", "c", "w", "w", "w", "w", "c", "w"])).pct!, hi = scoreEagle(R(["c", "c", "c", "c", "c", "c", "c", "w"])).pct!;
    expect(hi).toBeGreaterThan(lo);
    expect(scoreEagle(R(["c", "c", "c", "c", "c", "c", "w", "w"], 900)).pct!).toBeGreaterThan(scoreEagle(R(["c", "c", "c", "c", "c", "c", "w", "w"], 3000)).pct!);
  });
  it("timeouts are skipped, never wrong", () => {
    const a = scoreEagle(R(["c", "c", "c", "c", "c", "t", "t", "t"])), b = scoreEagle(R(["c", "c", "c", "c", "c", "w", "w", "w"]));
    expect(a.info.wrong).toBe(0); expect(a.info.timedOut).toBe(3); expect(a.pct!).toBeGreaterThan(b.pct!);
  });
  it("screens interrupted by leaving the tab are not counted", () => { const a = scoreEagle(R(["c", "c", "c", "c", "i", "i", "c", "c"])); expect(a.info.answered).toBe(6); expect(a.info.wrong).toBe(0); });
  it("fewer than 4 answered screens, or fast random tapping, gives no score", () => {
    expect(scoreEagle(R(["c", "c", "c", "t", "t", "t", "t", "t"])).pct).toBeNull();
    expect(scoreEagle(R(["w", "w", "c", "w", "w", "c", "w", "w"], 300)).pct).toBeNull();
  });
  it("feeds visual-spatial with a small weight and leaves the score unchanged when not played", () => {
    const st: any = { intake: { cls: 10 }, aptitude: {}, memory: { done: true, best: 5 } };
    const base = scoreAptitude(st, CONTENT);
    const withE = scoreAptitude({ ...st, oddOne: R(["c", "c", "c", "c", "c", "c", "c", "c"], 900) }, CONTENT);
    expect(withE.domain.S).toBe(Math.round(base.domain.S! * (1 - EAGLE_WEIGHT) + withE.eaglePct! * EAGLE_WEIGHT));
    expect(withE.domain.V).toBe(base.domain.V); expect(withE.domain.N).toBe(base.domain.N); expect(withE.domain.L).toBe(base.domain.L);
    expect(scoreAptitude({ ...st, oddOne: null }, CONTENT).domain).toEqual(base.domain);
  });
});
