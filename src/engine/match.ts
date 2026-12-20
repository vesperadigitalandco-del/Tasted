// Career matching. Affinity = weighted similarity between the student's vector and the career's vector:
//   score = (wI·I + wA·A + wV·V + wP·P) × (1 − envW + envW·env)        (weights in config/weights.json)
// Every layer is a 0–1 number computed only from the student's answers and the career profile:
//   I (interests)   = 0.8·sim(centred RIASEC %, centred career code*) + 0.2·favourite-subject overlap
//                     *career code = 50% TastED profile + 50% O*NET interest code of the nearest occupation
//   A (aptitude)    = requirement fit: full marks at or above what the career needs, falling off linearly below it
//   V (values)      = 0.75·sim(centred value scores, centred career top-3 values) + 0.25·work-style fit
//                     (hands-on vs theory, risk, team size, pace, life-first; career targets are expert estimates)
//   P (personality) = sim(trait z-scores, career trait profile from RIASEC→Big Five correlations)
// sim(x, y) = (cosine + 1) / 2, and a flat vector (no preference) gives the neutral 0.5.
// Each layer is then centred on the career's average fit for a typical student and stretched by layerScale so the
// four layers have equal spread across careers, which is what makes the 40/30/20/10 weights mean what they say.
import type { StudentVector, CareerProfile, Match, Riasec, AptDim, Trait, WhyLine } from "./types";
import { clamp, r0, centred, sim01, hash32 } from "./util";
import { RIASEC, DIMS, TRAITS } from "./sections";
import WEIGHTS from "../../config/weights.json";
import BIGFIVE from "../../config/riasec_bigfive.json";
import CAREER_NORMS from "../../config/career_norms.json";

export type EngineConfig = typeof WEIGHTS & { careerNorms?: Record<string, Record<string, number>> };
export const DEFAULT_CONFIG: EngineConfig = { ...WEIGHTS, careerNorms: (CAREER_NORMS as any).careers };

const RIASEC_PLAIN: Record<Riasec, string> = { R: "building & fixing", I: "figuring things out", A: "creating", S: "helping people", E: "leading & persuading", C: "organising" };
const APT_NAMES: Record<AptDim, string> = { V: "words", N: "numbers", S: "visual-spatial", L: "logic" };
const VALUE_NAME: Record<string, string> = { wealth: "money", security: "security", creativity: "creativity", helping: "helping people", leadership: "leadership", independence: "independence", recognition: "recognition", balance: "work-life balance", adventure: "adventure", mastery: "expertise" };
const SUBJECT_NAME: Record<string, string> = { maths: "Maths", physics: "Physics", chemistry: "Chemistry", biology: "Biology", computers: "Computers", english: "English", languages: "Hindi / languages", social: "History / Geography", economics: "Economics", commerce: "Commerce / Accounts", art: "Art" };
const WS_NEAR: Record<string, string[]> = { office: ["remote"], remote: ["office"], lab: ["studio"], studio: ["lab", "remote"], outdoors: ["field"], field: ["outdoors"] };

/** Career RIASEC vector: letters in the career code weighted 3/2/1 (first/second/third), others 0. */
export function codeVector(code: string): number[] { return RIASEC.map((d) => { const k = code.indexOf(d); return k < 0 ? 0 : 3 - k; }); }
/** Career personality profile: Σ letter weight × meta-analytic correlation of that RIASEC type with each trait. */
export function careerTraitVector(code: string): number[] {
  const R = (BIGFIVE as any).r as Record<Riasec, Record<Trait, number>>;
  return TRAITS.map((t) => [...code].reduce((s, l, k) => s + (3 - k) * (R[l as Riasec]?.[t] ?? 0), 0));
}
export function requirement(need: number, cfg: EngineConfig) { return cfg.aptitudeRequirement.base + cfg.aptitudeRequirement.perLevel * (need - 1); }

/** Career work-style targets (EXPERT ESTIMATES derived from the career's RIASEC code and top-3 values):
 *  handsOn −1 (theory) … +1 (hands-on) · risk 0–100 · team 0 solo … 1 big · pace 0 calm … 1 fast · lifeFirst 0–100. */
export function careerWorkStyle(p: { code: string; values: string[] }) {
  const has = (v: string) => (p.values.includes(v) ? 1 : 0), c = p.code;
  return {
    handsOn: clamp((c[0] === "R" ? 0.6 : c.includes("R") ? 0.4 : 0) + (c[0] === "A" ? 0.2 : 0) - (c[0] === "I" ? 0.5 : 0) - (c[0] === "C" ? 0.2 : 0), -1, 1),
    risk: clamp(45 + 20 * has("adventure") + 15 * has("independence") + 10 * has("wealth") - 25 * has("security"), 0, 100),
    team: clamp(0.5 + 0.3 * (c.includes("S") ? 1 : 0) + 0.2 * (c.includes("E") ? 1 : 0) - 0.3 * (c[0] === "I" ? 1 : 0) - 0.2 * (c[0] === "A" ? 1 : 0)),
    pace: clamp(0.5 + 0.3 * (c[0] === "E" ? 1 : 0) - 0.2 * (c[0] === "C" ? 1 : 0) + 0.2 * has("adventure") - 0.2 * has("balance")),
    lifeFirst: clamp(50 + 25 * has("balance") - 15 * has("wealth") - 10 * has("recognition"), 0, 100),
  };
}
/** Work-style fit: average of 1 − distance over the parts the student answered (each part scaled to 0–1). */
export function workStyleFit(s: StudentVector, p: { code: string; values: string[] }): number | null {
  const w = s.workStyle; if (!w) return null; const t = careerWorkStyle(p); const parts: number[] = [];
  if (w.handsOn != null) parts.push(1 - Math.abs(w.handsOn - t.handsOn) / 2);
  if (w.risk != null) parts.push(1 - Math.abs(w.risk - t.risk) / 100);
  if (w.team != null) parts.push(1 - Math.abs(w.team - t.team));
  if (w.pace != null) parts.push(1 - Math.abs(w.pace - t.pace));
  if (w.lifeFirst != null) parts.push(1 - Math.abs(w.lifeFirst - t.lifeFirst) / 100);
  return parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : null;
}

export function layerFits(s: StudentVector, p: CareerProfile, cfg: EngineConfig = DEFAULT_CONFIG) {
  // Interests
  const sv = centred(RIASEC.map((d) => (s.interestPct[d] ?? 50) + (s.top2?.includes(d) ? cfg.top2Boost ?? 0 : 0)));
  const learned = (cfg.careerInterestVectors as Record<string, number[]>)[p.name];
  // career vector: TastED's code blended with the O*NET interest code of the matched occupation (when one exists)
  const base = p.onet ? codeVector(p.code).map((x, i) => (1 - cfg.onetBlend) * x + cfg.onetBlend * codeVector(p.onet as string)[i]) : codeVector(p.code);
  const cv = centred(learned && learned.length === 6 ? learned : base);
  const interestRiasec = sim01(sv, cv);
  const subj = p.subjects || [];
  const hit = s.subjects.filter((x) => subj.includes(x));
  const subjects = s.subjects.length && subj.length ? hit.length / Math.sqrt(s.subjects.length * subj.length) : 0.5;
  const ib = cfg.interestBlend;
  const interest = ib.riasec * interestRiasec + ib.subjects * subjects;
  // Aptitude: requirement fit (asymmetric) + strength shape
  let dn = 0, ds = 0;
  DIMS.forEach((d) => {
    const need = p.need[d], sc = s.aptitude[d] ?? 50, req = requirement(need, cfg);
    const fit = sc >= req ? 1 : clamp(1 - (req - sc) / cfg.aptitudeRequirement.softness);
    dn += need; ds += need * fit;
  });
  const aptLevel = dn ? ds / dn : 0.5;
  const aptShape = sim01(centred(DIMS.map((d) => s.aptitude[d] ?? 50)), centred(DIMS.map((d) => p.need[d])));
  const aptitude = cfg.aptitudeBlend.level * aptLevel + cfg.aptitudeBlend.shape * aptShape;
  // Values
  const valIds = Object.keys(s.valuesNorm);
  const valueCards = sim01(centred(valIds.map((v) => s.valuesNorm[v] ?? 0)), centred(valIds.map((v) => { const k = p.values.indexOf(v); return k < 0 ? 0 : 3 - k; })));
  const ws = workStyleFit(s, p), vb = (cfg as any).valuesBlend || { values: 1, workStyle: 0 };
  const values = ws == null ? valueCards : vb.values * valueCards + vb.workStyle * ws;
  // Personality: z-score vs the scale midpoint (expert prior norm: mean 50, sd 25) against the career trait profile
  const z = TRAITS.map((t) => (s.personality[t] == null ? 0 : ((s.personality[t] as number) - 50) / 25));
  const personality = sim01(z, careerTraitVector(p.code));
  const env = !s.workspace ? 0.5 : s.workspace === p.ws ? 1 : (WS_NEAR[s.workspace] || []).includes(p.ws) ? 0.5 : 0;
  return { interest, interestRiasec, subjects, subjectHits: hit, aptitude, aptLevel, aptShape, values, valueCards, workStyle: ws, personality, env };
}

/** Layer part (0–1) = 0.5 + scale × (this student's fit − the career's average fit for a typical student).
 *  Centring on the career's own average stops "hub" careers (ones that fit nearly everyone a bit) from topping
 *  everybody's list; 0.5 means "as well as this career fits a typical student". Averages are priors from simulated
 *  students (config/career_norms.json) until real norms exist (n ≥ 300 per class band). */
const stretch = (x: number, k: number, m = 0.5, lam = 1) => clamp(0.5 + (x - (lam * m + (1 - lam) * 0.5)) * k);

export function matchCareers(s: StudentVector, profiles: CareerProfile[], cfg: EngineConfig = DEFAULT_CONFIG): Match[] {
  const fw = cfg.fitWeights, ew = cfg.envWeight, ls = cfg.layerScale;
  const out = profiles.map((p) => {
    const f = layerFits(s, p, cfg);
    // displayed parts are whole numbers, and the score is computed from exactly those numbers so the report's
    // "0.4×I + 0.3×A + 0.2×V + 0.1×P × workplace fit" line always reconciles
    const m = cfg.careerNorms?.[p.name] || {}; const lam = cfg.normCentring ?? 1;
    const parts = { interest: r0(stretch(f.interest, ls.interest, m.interest, lam) * 100), aptitude: r0(stretch(f.aptitude, ls.aptitude, m.aptitude, lam) * 100), values: r0(stretch(f.values, ls.values, m.values, lam) * 100), personality: r0(stretch(f.personality, ls.personality, m.personality, lam) * 100), env: f.env };
    const base = (fw.interest * parts.interest + fw.aptitude * parts.aptitude + fw.values * parts.values + fw.personality * parts.personality) / 100;
    const score = base * (1 - ew + ew * f.env);
    const contributions = [
      { key: "interest", label: "interests", value: fw.interest * (parts.interest - 50) },
      { key: "aptitude", label: "puzzle skills", value: fw.aptitude * (parts.aptitude - 50) },
      { key: "values", label: "values", value: fw.values * (parts.values - 50) },
      { key: "personality", label: "personality", value: fw.personality * (parts.personality - 50) },
    ].sort((a, b) => b.value - a.value);
    return { idx: p.idx, name: p.name, stream: p.stream, code: p.code, need: p.need, values: p.values, ws: p.ws, score, pct: r0(score * 100), parts,
      raw: { interest: f.interest, interestRiasec: f.interestRiasec, subjects: f.subjects, aptitude: f.aptitude, aptLevel: f.aptLevel, aptShape: f.aptShape, values: f.values, personality: f.personality },
      why: whyLines(p, s, parts, f.subjectHits, contributions), contributions } as Match;
  });
  // rank by the exact score; exact ties broken by a hash of the career name (no stream gets a built-in advantage)
  return out.sort((a, b) => b.score - a.score || hash32(a.name) - hash32(b.name));
}

/** "Why this fits you": the top reasons, in order of how much each layer added above neutral. Same format as live. */
export function whyLines(p: CareerProfile, s: StudentVector, parts: Match["parts"], subjectHits: string[], contributions: Match["contributions"]) {
  const lines: Record<string, WhyLine | null> = { interest: null, aptitude: null, values: null, personality: null };
  const shared = [...p.code].filter((l) => s.code.includes(l)) as Riasec[];
  if (shared.length || subjectHits.length) {
    const bits: string[] = [];
    if (shared.length) bits.push(`Matches your interest in ${shared.map((l) => RIASEC_PLAIN[l]).join(" and ")}`);
    if (subjectHits.length) bits.push(`${shared.length ? "and" : "Uses"} your favourite subject${subjectHits.length > 1 ? "s" : ""} ${subjectHits.map((x) => SUBJECT_NAME[x] || x).join(" and ")}`);
    lines.interest = { icon: "❤️", text: bits.join(" ") };
  }
  const strongApt = DIMS.filter((d) => p.need[d] >= 4 && (s.aptitude[d] ?? 0) >= 60);
  if (strongApt.length) lines.aptitude = { icon: "🧠", text: `Uses your ${strongApt.map((d) => APT_NAMES[d]).join(" and ")} strength` };
  const vs = p.values.filter((v) => (s.valuesNorm[v] ?? 0) >= 0.57);
  if (vs.length) lines.values = { icon: "⭐", text: `Offers what you value: ${vs.map((v) => VALUE_NAME[v] || v).join(", ")}` };
  const good = contributions.map((c) => lines[c.key]).filter((x): x is WhyLine => !!x);
  if (parts.env === 1) good.push({ icon: "📍", text: "Happens in the kind of workplace you picked" });
  const gap = DIMS.filter((d) => p.need[d] >= 4 && s.aptitude[d] != null && (s.aptitude[d] as number) < 50);
  return { good: good.slice(0, 3), stretch: gap.map((d) => `Needs strong ${APT_NAMES[d]} skills. This is something to build.`) };
}
