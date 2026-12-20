import { describe, it, expect } from "vitest";
import { labelsFromSignals, updateCareerVectors, learnFitWeights, calibrateItems, cronbachAlpha, pearson, top3HitRate, fitShare, confusion, split, promote } from "../src/engine/learn";
import { anonId, logEvent, queue, canUpload, flush } from "../src/engine/feedback";
import { rng, sigmoid } from "../src/engine/util";
import { codeVector } from "../src/engine/match";
import { CONTENT } from "./helpers";

const mem = () => { const m: Record<string, string> = {}; return { getItem: (k: string) => m[k] ?? null, setItem: (k: string, v: string) => { m[k] = v; } }; };

describe("labels from signals", () => {
  it("ratings 4-5 positive, 1-2 negative, 3 ignored; repeated opens weakly positive; taste tests map via exam", () => {
    const L = labelsFromSignals([{ type: "fit_rating", career: "A", rating: 5 }, { type: "fit_rating", career: "B", rating: 1 }, { type: "fit_rating", career: "C", rating: 3 }, { type: "career_open", career: "D" }, { type: "compare_open", career: "D" }, { type: "taste_test_done", value: "CA" }, { type: "taste_test_done", value: "CA" }], { CA: ["CA (Chartered Accountant)"] });
    expect(L).toEqual([{ career: "A", label: 1, weight: 1, source: "rating" }, { career: "B", label: 0, weight: 1, source: "rating" }, { career: "D", label: 1, weight: 0.3, source: "behaviour" }, { career: "CA (Chartered Accountant)", label: 1, weight: 0.3, source: "behaviour" }]);
  });
});

describe("Stage A Bayesian updates", () => {
  it("career vector moves towards students who said it fits, and stays at the prior without data", () => {
    const prior = updateCareerVectors([{ career: "X", code: "CEI", interest: { R: 50, I: 50, A: 50, S: 50, E: 50, C: 50 }, weight: 0 }]).careerInterestVectors.X;
    const upd = updateCareerVectors(Array.from({ length: 200 }, () => ({ career: "X", code: "CEI", interest: { R: 10, I: 90, A: 10, S: 10, E: 10, C: 60 }, weight: 1 })), 50).careerInterestVectors.X;
    expect(upd[1]).toBeGreaterThan(prior[1]); // Investigative rises
    expect(prior.indexOf(Math.max(...prior))).toBe(codeVector("CEI").indexOf(3));
  });
  it("layer weights: stay near the 40/30/20/10 prior with little data, follow the data with a lot", () => {
    const r = rng(1);
    const mk = (n: number) => Array.from({ length: n }, () => { const parts = { interest: r(), aptitude: r(), values: r(), personality: r() }; return { parts, label: r() < sigmoid(-2 + 6 * parts.aptitude) ? 1 : 0 }; });
    const small = learnFitWeights(mk(5)), big = learnFitWeights(mk(3000));
    expect(Math.abs(small.fitWeights.interest - 0.4)).toBeLessThan(0.15);
    expect(big.fitWeights.aptitude).toBeGreaterThan(small.fitWeights.aptitude);
    expect(Object.values(big.fitWeights).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 2);
    expect(big.n).toBe(3000);
  });
  it("Rasch item recalibration recovers a harder item", () => {
    const r = rng(3), items = [{ id: "a", dim: "N", b: 0 }, { id: "b", dim: "N", b: 0 }];
    const recs = Array.from({ length: 400 }, () => { const th = (r() - 0.5) * 3; return { grade: 10, aptitude: { a: (r() < sigmoid(th - 0) ? 1 : 0) as 0 | 1, b: (r() < sigmoid(th - 1.5) ? 1 : 0) as 0 | 1 } }; });
    const out = calibrateItems(recs, items, CONTENT.gradeMu);
    expect(out.b.b).toBeGreaterThan(out.a.b); expect(out.a.trusted).toBe(true);
  });
});

describe("metrics", () => {
  it("Cronbach's alpha", () => { expect(cronbachAlpha([[1, 1], [2, 2], [3, 3]])).toBe(1); expect(cronbachAlpha([[1]])).toBeNull(); });
  it("Pearson r", () => { expect(pearson([1, 2, 3], [2, 4, 6])).toBe(1); expect(pearson([1, 2], [1, 2])).toBeNull(); });
  it("top-3 hit rate and fit share report n", () => {
    expect(top3HitRate([{ top3: ["a", "b", "c"], chosen: "b" }, { top3: ["a", "b", "c"], chosen: "z" }, { top3: ["a"], chosen: null }])).toEqual({ n: 2, value: 0.5 });
    expect(fitShare([5, 4, 2, 1])).toEqual({ n: 4, value: 0.5 }); expect(fitShare([])).toEqual({ n: 0, value: null });
  });
  it("confusion matrix with precision/recall", () => {
    const c = confusion([{ predicted: "biz", actual: "biz" }, { predicted: "stem", actual: "biz" }, { predicted: "stem", actual: "stem" }]);
    expect(c.matrix.biz.stem).toBe(1); expect(c.perClass.stem.precision).toBe(0.5); expect(c.perClass.biz.recall).toBe(0.5);
  });
  it("70/15/15 split is deterministic and stratified", () => {
    const rows = Array.from({ length: 200 }, (_, i) => ({ anonId: "s" + i, grade: i % 2 ? 10.5 : 13, stream: ["science", "commerce"][i % 4 < 2 ? 0 : 1] }));
    const a = split(rows), b = split(rows);
    expect(a.train.length + a.validation.length + a.test.length).toBe(200); expect(a.test.map((x) => x.anonId)).toEqual(b.test.map((x) => x.anonId));
    expect(a.train.length).toBeGreaterThan(130); expect(a.test.length).toBeGreaterThan(20);
  });
  it("promotion gate: needs enough data and a real gain", () => {
    expect(promote({ top3Hit: 0.6, n: 500 }, { top3Hit: 0.7, n: 50 }).promote).toBe(false);
    expect(promote({ top3Hit: 0.6, n: 500 }, { top3Hit: 0.605, n: 500 }).promote).toBe(false);
    expect(promote({ top3Hit: 0.6, n: 500 }, { top3Hit: 0.65, n: 500 }).promote).toBe(true);
    expect(promote({ top3Hit: null, n: 0 }, { top3Hit: 0.5, n: 200 }).promote).toBe(true);
  });
});

describe("feedback queue and privacy gate", () => {
  it("anonymous id is random and stable", () => { const s = mem(); const a = anonId(s, () => "x1"); expect(anonId(s, () => "x2")).toBe(a); });
  it("events queue locally and are capped", () => { const s = mem(); for (let i = 0; i < 5; i++) logEvent(s, { type: "t", value: i }, 3); expect(queue(s).map((e) => e.value)).toEqual([2, 3, 4]); });
  it("nothing uploads while TastED's switch is off, without consent, or for a minor without parent consent", () => {
    const on = { enabled: true, endpoint: "/api/submit" };
    expect(canUpload({ enabled: false }, { given: true, parent: true })).toBe(false);
    expect(canUpload(on, undefined)).toBe(false);
    expect(canUpload(on, { given: true })).toBe(false);
    expect(canUpload(on, { given: true, under18: false })).toBe(true);
    expect(canUpload(on, { given: true, parent: true })).toBe(true);
  });
  it("flush sends anonymised data to /api/submit only when allowed, then clears the queue", async () => {
    const s = mem(); logEvent(s, { type: "fit_rating", career: "X", rating: 5, rank: 1 }); logEvent(s, { type: "career_open", value: "x" });
    let body: any = null, url = ""; const f = (async (u: any, o: any) => { url = u; body = JSON.parse(o.body); return { ok: true } as any; }) as any;
    expect(await flush(s, { enabled: false }, { given: true, parent: true }, "10.5", f)).toBe(0);
    expect(await flush(s, { enabled: true, endpoint: "/api/submit" }, { given: true, parent: true }, "10.5", f)).toBe(2);
    expect(url).toBe("/api/submit"); expect(Object.keys(body).sort()).toEqual(["anon_id", "class_band", "consent", "events", "feedback"]);
    expect(body.feedback[0]).toEqual({ career: "X", rating: 5, rank: 1, kind: "fit_rating", model_version: null });
    expect(queue(s)).toEqual([]);
  });
});
