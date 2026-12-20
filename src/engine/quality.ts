// Answer quality → confidence (High / Medium / Low). Each signal below is computed from the student's own answers and
// timings; its penalty is subtracted from 100. Rules and thresholds live in config/quality.json.
import type { Attempt, Content, Quality, QualitySignal, Band, Match } from "./types";
import type { InterestScore } from "./sections";
import { clamp, mean, median, r0 } from "./util";
import Q from "../../config/quality.json";

export type QualityConfig = typeof Q;
export const DEFAULT_QUALITY: QualityConfig = Q;

export function assessQuality(st: Attempt, content: Content, interest: InterestScore, pers: { contradictions: number; by: Record<string, number[]> }, cfg: QualityConfig = Q): Quality {
  const signals: QualitySignal[] = [], flags: Quality["flags"] = [];
  const I = st.interest || {}, A = st.aptitude || {}, P = st.personality || {}, V = st.values || {};
  // 1. Enough answers to score at all
  const answered = {
    interest: content.pairs.filter((p) => I[p.id] != null).length + (Array.isArray(I.top2) && I.top2.length === 2 ? 1 : 0),
    aptitude: content.aptitude.filter((it) => A[it.id] && !A[it.id].skipped).length,
    personality: content.personality.filter((it) => P[it.id] != null).length,
    values: content.values.filter((v) => V.sort && V.sort[v] != null).length,
  };
  const short = (Object.keys(cfg.minAnswered) as (keyof typeof answered)[]).filter((k) => answered[k] < cfg.minAnswered[k]);
  const enoughData = short.length === 0;
  signals.push({ id: "coverage", value: r0((answered.interest / (content.pairs.length + 1) + answered.aptitude / (4 * content.aptPerDomain) + answered.personality / content.personality.length + answered.values / content.values.length) * 25), penalty: enoughData ? 0 : 100, n: short.length });
  if (!enoughData) flags.push({ id: "missing", text: `Too few answers in ${short.map((k) => ({ interest: "Career Swipe", aptitude: "Brain Games", personality: "What would you do?", values: "Values" }[k])).join(", ")} to score this properly, so treat these results as a rough guess.` });

  // 2. Interest consistency: in pairs where exactly one option was among your "top 2" types, how often did you pick the other one?
  const t2: string[] = Array.isArray(I.top2) ? I.top2 : [];
  const elig = content.pairs.filter((p) => I[p.id] != null && (t2.includes(p.a[0]) !== t2.includes(p.b[0])));
  const against = elig.filter((p) => !t2.includes(I[p.id])).length;
  const incons = elig.length >= cfg.interestInconsistency.minPairs ? against / elig.length : null;
  const c1 = cfg.interestInconsistency;
  const p1 = incons == null ? 0 : r0(c1.maxPenalty * clamp((incons - c1.free) / (1 - c1.free)));
  signals.push({ id: "interestInconsistency", value: incons == null ? null : Math.round(incons * 100) / 100, penalty: p1, n: elig.length });
  if (p1 >= 15) flags.push({ id: "consistency_interest", text: `In ${against} of ${elig.length} "this or that" questions you picked the opposite of the two types you chose at the start, so your interest pattern is less clear.` });

  // 3. Personality coherence: how far each answer sits from the average of its own trait (random answers spread widely)
  const devs: number[] = [];
  Object.values(pers.by).forEach((xs) => { const m = mean(xs); if (m != null && xs.length >= 2) xs.forEach((x) => devs.push(Math.abs(x - m))); });
  const mad = devs.length >= 6 ? (mean(devs) as number) : null;
  const c2 = cfg.personalityIncoherence;
  // soft pairs (Agreeableness p4/p9, Calm p5/p10): similar but not parallel situations, so half the penalty and no flag
  const soft = ((c2 as any).softPairs || []).filter(([a, b]: string[]) => P[a] != null && P[b] != null && Math.abs(P[a] - P[b]) === 2).length;
  const p2 = (mad == null ? 0 : r0(c2.maxPenalty * clamp((mad - c2.free) / (0.8 - c2.free)))) + c2.perContradiction * pers.contradictions + ((c2 as any).perSoftContradiction || 0) * soft;
  signals.push({ id: "personalityIncoherence", value: mad == null ? null : Math.round(mad * 100) / 100, penalty: p2, n: devs.length });
  if (pers.contradictions > 0) flags.push({ id: "consistency", text: `${pers.contradictions} pair${pers.contradictions > 1 ? "s" : ""} of similar questions got opposite answers.` });

  // 4. Guessing on Brain Games: close-to-chance accuracy answered quickly
  const apt = content.aptitude.filter((it) => A[it.id] && !A[it.id].skipped);
  const acc = apt.length ? apt.filter((it) => A[it.id].choice === it.answer).length / apt.length : null;
  const aptMs = median(apt.map((it) => A[it.id].ms).filter((x): x is number => typeof x === "number"));
  const c3 = cfg.aptitudeGuessing;
  const guessing = acc != null && apt.length >= c3.minItems && acc <= c3.maxAccuracy && aptMs != null && aptMs < c3.fastMs;
  signals.push({ id: "aptitudeGuessing", value: acc == null ? null : Math.round(acc * 100) / 100, penalty: guessing ? c3.penalty : 0, n: apt.length });
  if (guessing) flags.push({ id: "guess", text: "Many puzzles were answered quickly and mostly wrong, which can mean they were guessed. Your puzzle scores may be lower than your real skill." });

  // 5. Speed: share of all answers under 1 second
  const times = (st.times || []).filter((x) => typeof x === "number");
  const fast = times.length >= 10 ? times.filter((x) => x < cfg.speed.fastMs).length / times.length : null;
  const p5 = fast == null ? 0 : r0(cfg.speed.maxPenalty * clamp((fast - cfg.speed.freeShare) / (0.6 - cfg.speed.freeShare)));
  signals.push({ id: "speed", value: fast == null ? null : Math.round(fast * 100) / 100, penalty: p5, n: times.length });
  if (p5 >= 10) flags.push({ id: "speed", text: "Many answers came in under a second, which can mean some were tapped without reading." });

  // 6. Same side every time: only suspicious when it also disagrees with the top-2 card (a business-minded student
  //    who keeps picking Enterprising/Conventional, which happen to sit on the right, is consistent, not careless)
  const sides = content.pairs.map((p) => (I[p.id] == null ? null : I[p.id] === p.a[0] ? "a" : "b")).filter(Boolean);
  const sameSide = sides.length >= cfg.sameSide.minPairs && new Set(sides).size === 1;
  const sideBad = sameSide && (incons == null || incons >= cfg.sameSide.minInconsistency);
  signals.push({ id: "sameSide", value: sameSide ? 1 : 0, penalty: sideBad ? cfg.sameSide.penalty : 0, n: sides.length });
  if (sideBad) flags.push({ id: "side", text: "Every \"this or that\" was answered with the same side, which can mean the questions were tapped without reading." });

  // 7. Values all sorted into the same bucket
  const sortVals = content.values.map((v) => V.sort?.[v]).filter((x) => x != null);
  const valuesFlat = sortVals.length >= 8 && new Set(sortVals).size === 1;
  signals.push({ id: "valuesFlat", value: valuesFlat ? 1 : 0, penalty: valuesFlat ? cfg.valuesFlat.penalty : 0, n: sortVals.length });
  if (valuesFlat) flags.push({ id: "values_flat", text: "All ten values went into the same pile, so your values can't help much in choosing between careers." });

  // 8. Very even interests (not a quality problem, but top matches end up close together)
  const flat = interest.differentiation < cfg.flatInterests.maxDifferentiation;
  signals.push({ id: "flatInterests", value: interest.differentiation, penalty: flat ? cfg.flatInterests.penalty : 0, n: interest.answered });
  if (flat) flags.push({ id: "flat", text: "Your interests came out very even. That's fine, but it makes the top matches closer together." });

  const score = enoughData ? clamp(100 - signals.reduce((s, x) => s + x.penalty, 0), 0, 100) : 0;
  const band: Band = !enoughData ? "Low" : score >= cfg.bands.high ? "High" : score >= cfg.bands.medium ? "Medium" : "Low";
  return { score, band, flags, signals, enoughData, excludeFromTraining: !enoughData || band === "Low" };
}

/** Final confidence also needs the matches to be separable: if #1 and #4 are within 2 points, High drops to Medium. */
export function finalConfidence(q: Quality, careers: Match[], cfg: QualityConfig = Q): Quality {
  if (careers.length < 4 || q.band !== "High") return q;
  const gap = careers[0].pct - careers[3].pct;
  if (gap >= cfg.closeMatches.gapTop1Top4) return q;
  return { ...q, band: "Medium", flags: [...q.flags, { id: "close", text: `Your top 4 careers are within ${gap} point${gap === 1 ? "" : "s"} of each other, so treat the order of your top 3 as a tie.` }] };
}
