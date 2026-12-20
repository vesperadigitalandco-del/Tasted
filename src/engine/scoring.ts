// Career DNA scoring engine: one pure, deterministic function from answers to results.
//   1. clean   → answer-quality signals (quality.ts)
//   2. score   → section sub-scores (sections.ts, same formulas as the live report)
//   3. match   → Career Affinity per career (match.ts)
//   4. output  → top 3, affinity %, confidence, reasons, 2 "surprise" careers
// No network, no randomness, no LLM: same input always gives the same output.
import type { Attempt, Content, CareerProfile, StudentVector, Match, Quality } from "./types";
import { attemptSeed, scoreInterest, scoreAptitude, scorePersonality, scoreValues, RIASEC } from "./sections";
import { matchCareers, DEFAULT_CONFIG, type EngineConfig } from "./match";
import { assessQuality, finalConfidence, DEFAULT_QUALITY, type QualityConfig } from "./quality";
import CAREER_META from "./careerMeta.json";

export const ENGINE_VERSION = DEFAULT_CONFIG.version;

/** Adds favourite-subject links and cluster from the engine's career dataset to the site's career profiles. */
export function withMeta(profiles: CareerProfile[]): CareerProfile[] {
  const M = CAREER_META as Record<string, { subjects: string[]; cluster: string; onet: string | null }>;
  return profiles.map((p) => ({ ...p, subjects: p.subjects || M[p.name]?.subjects || [], cluster: p.cluster || M[p.name]?.cluster, onet: p.onet !== undefined ? p.onet : M[p.name]?.onet ?? null }));
}

export function studentVector(st: Attempt, content: Content, sections: { interest: ReturnType<typeof scoreInterest>; aptitude: ReturnType<typeof scoreAptitude>; personality: ReturnType<typeof scorePersonality>; values: ReturnType<typeof scoreValues> }): StudentVector {
  return {
    interestPct: sections.interest.pct, code: sections.interest.code, aptitude: sections.aptitude.domain,
    valuesNorm: sections.values.norm, personality: sections.personality.pct,
    subjects: (st.intake?.subjects || []).slice(0, 3), top2: Array.isArray(st.interest?.top2) ? st.interest!.top2 : [], workspace: st.values?.workspace,
  };
}

export interface EngineResult {
  version: string; seed: number;
  interest: ReturnType<typeof scoreInterest>; aptitude: ReturnType<typeof scoreAptitude>;
  personality: ReturnType<typeof scorePersonality>; values: ReturnType<typeof scoreValues>;
  student: StudentVector; quality: Quality; careers: Match[]; top3: Match[]; surprise: Match[];
}

export function scoreAttempt(st: Attempt, content: Content, profiles: CareerProfile[], cfg: EngineConfig = DEFAULT_CONFIG, qcfg: QualityConfig = DEFAULT_QUALITY, itemB: Record<string, number> = {}): EngineResult {
  const seed = attemptSeed(st);
  const interest = scoreInterest(st.interest || {}, content, seed);
  const aptitude = scoreAptitude(st, content, itemB);
  const personality = scorePersonality(st.personality || {}, content);
  const values = scoreValues(st.values || {}, content);
  const student = studentVector(st, content, { interest, aptitude, personality, values });
  const careers = matchCareers(student, withMeta(profiles), cfg);
  const quality = finalConfidence(assessQuality(st, content, interest, personality, qcfg), careers, qcfg);
  const top3 = careers.slice(0, 3);
  // Surprise picks: the two best-scoring careers from clusters not already in the top 3 (computed, not shown on the report).
  const meta = CAREER_META as Record<string, { cluster: string }>;
  const used = new Set(top3.map((c) => meta[c.name]?.cluster));
  const surprise: Match[] = [];
  for (const c of careers.slice(3)) { const cl = meta[c.name]?.cluster; if (!used.has(cl)) { surprise.push(c); used.add(cl); } if (surprise.length === 2) break; }
  return { version: cfg.version, seed, interest, aptitude, personality, values, student, quality, careers, top3, surprise };
}

export { RIASEC };
