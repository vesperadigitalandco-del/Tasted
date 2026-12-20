// Synthetic students for calibration, tests and the training notebook. NOT real data, and never shown to students.
// Each simulated student has hidden traits; answers are generated from them with realistic noise.
import type { Attempt, Content, Riasec, AptDim, Trait } from "./types";
import { rng, normal, sigmoid, clamp } from "./util";
import { RIASEC, DIMS, TRAITS, nextAptitudeItem, EAGLE_B } from "./sections";

export type ResponderType = "careful" | "noisy" | "random" | "speeder" | "sameSide";
export interface Latent { grade: number; interest: Record<Riasec, number>; ability: Record<AptDim, number>; traits: Record<Trait, number>; values: Record<string, number>; subjects: string[]; workspace: string }

const SUBJECT_BY_TYPE: Record<Riasec, string[]> = { R: ["physics", "maths", "computers"], I: ["maths", "physics", "chemistry", "biology"], A: ["art", "english", "languages"], S: ["biology", "social", "languages"], E: ["economics", "commerce", "english"], C: ["commerce", "maths", "economics"] };
const WS = ["office", "lab", "studio", "outdoors", "remote", "field"];

export function latentStudent(seed: number, content: Content, overrides: Partial<Latent> = {}): Latent {
  const r = rng(seed); const grade = [8, 9, 10, 11, 12, 13][Math.floor(r() * 6)];
  const interest = Object.fromEntries(RIASEC.map((d) => [d, normal(r)])) as Record<Riasec, number>;
  const g = normal(r) * 0.7; // shared ability factor
  const ability = Object.fromEntries(DIMS.map((d) => [d, (content.gradeMu[grade] ?? 0) + g + normal(r) * 0.7])) as Record<AptDim, number>;
  const traits = Object.fromEntries(TRAITS.map((t) => [t, normal(r)])) as Record<Trait, number>;
  const values = Object.fromEntries(content.values.map((v) => [v, normal(r)]));
  const top = [...RIASEC].sort((a, b) => interest[b] - interest[a]);
  const pool = [...new Set([...SUBJECT_BY_TYPE[top[0]], ...SUBJECT_BY_TYPE[top[1]]])];
  const subjects = pool.sort(() => r() - 0.5).slice(0, 1 + Math.floor(r() * 3));
  return { grade, interest, ability, traits, values, subjects, workspace: WS[Math.floor(r() * WS.length)], ...overrides };
}

export function simulateAttempt(L: Latent, content: Content, type: ResponderType = "careful", seed = 1): Attempt {
  const r = rng(seed * 7919 + 13);
  const rand = type === "random" || type === "speeder" || type === "sameSide";
  const disc = type === "careful" ? 2.5 : 1.0;
  const times: number[] = [];
  const t = () => { const ms = type === "speeder" ? 300 + r() * 600 : rand ? 1200 + r() * 2000 : 2500 + r() * 7000; times.push(Math.round(ms)); return Math.round(ms); };
  const st: Attempt = { intake: { cls: L.grade, subjects: L.subjects }, interest: {}, aptitude: {}, personality: {}, learning: {}, values: { sort: {}, rank: [], risk: {}, alloc: {} }, times };
  // Section 1
  const ord = [...RIASEC].sort((a, b) => (L.interest[b] + normal(r) * (rand ? 99 : 0.35)) - (L.interest[a] + normal(r) * (rand ? 99 : 0.35)));
  st.interest!.top2 = type === "sameSide" ? ["R", "I"] : ord.slice(0, 2); t();
  content.pairs.forEach((p) => {
    const pa = rand ? 0.5 : sigmoid((L.interest[p.a[0]] - L.interest[p.b[0]]) * disc);
    st.interest![p.id] = type === "sameSide" ? p.a[0] : r() < pa ? p.a[0] : p.b[0]; t();
  });
  // Section 2 (adaptive, same picker as the site)
  let it;
  while ((it = nextAptitudeItem(st.aptitude!, L.grade, content))) {
    const pc = rand ? 0.25 : sigmoid(L.ability[it.dim] - it.b);
    const correct = r() < pc;
    const wrong = [0, 1, 2, 3].filter((k) => k !== it!.answer);
    const ms = type === "speeder" ? 700 + r() * 800 : rand ? 2000 + r() * 2000 : 9000 + r() * 20000;
    st.aptitude![it.id] = type === "sameSide" ? { choice: 0, ms: Math.round(ms) } : { choice: correct ? it.answer : wrong[Math.floor(r() * 3)], ms: Math.round(ms) };
    times.push(Math.round(ms));
  }
  st.memory = { done: true, best: rand ? 3 : clamp(Math.round(4 + (L.ability.S - (content.gradeMu[L.grade] ?? 0)) + normal(r) * 0.7), 2, 7) }; t();
  st.tower = rand ? { gaveUp: true, moves: 20 } : { solved: true, moves: Math.max(7, Math.round(11 - (L.ability.L - (content.gradeMu[L.grade] ?? 0)) * 2 + normal(r) * 1.5)), ms: 60000, firstMoveMs: 3000 }; t();
  // Eagle Eye (own random stream, so the rest of the simulated answers are unchanged). Perceptual speed is modelled as
  // its own skill, correlated 0.5 with visual-spatial ability (an assumption, not a measured value).
  st.oddOne = simulateEagle(L, content, type, seed);
  // Section 3
  content.personality.forEach((p) => {
    let v: number;
    if (type === "sameSide") v = p.o[0][2];
    else if (rand) v = [-1, 0, 1][Math.floor(r() * 3)];
    else { const x = L.traits[p.trait] + normal(r) * (type === "careful" ? 0.55 : 1.1); v = x > 0.45 ? 1 : x < -0.45 ? -1 : 0; }
    st.personality![p.id] = v; t();
  });
  // Section 5 values: sort into thirds by preference, rank the top 3
  const pref = content.values.map((v) => [v, L.values[v] + (rand ? normal(r) * 99 : normal(r) * 0.4)] as [string, number]).sort((a, b) => b[1] - a[1]);
  pref.forEach(([v], i) => { st.values!.sort![v] = type === "sameSide" ? 2 : i < 3 ? 2 : i < 7 ? 1 : 0; });
  st.values!.rank = pref.slice(0, 3).map((x) => x[0]); t();
  st.values!.workspace = rand ? WS[Math.floor(r() * WS.length)] : L.workspace; t();
  return st;
}

/** The latent "best fit" ranking is NOT used to score the engine (that would be circular); simulations only test
 *  stability, bias and data-quality detection. */
export function population(n: number, content: Content, type: ResponderType = "careful", seed0 = 1) {
  return Array.from({ length: n }, (_, i) => { const L = latentStudent(seed0 + i, content); return { latent: L, attempt: simulateAttempt(L, content, type, seed0 + i) }; });
}

export function simulateEagle(L: Latent, content: Content, type: ResponderType = "careful", seed = 1) {
  const r = rng(seed * 104729 + 71);
  const mu = content.gradeMu[L.grade] ?? 0;
  const gs = mu + 0.5 * (L.ability.S - mu) + Math.sqrt(0.75) * 0.9 * normal(r);
  const rand = type === "random" || type === "speeder" || type === "sameSide";
  const sizes = [4, 4, 6, 6, 6, 9, 9, 9];
  const rounds = EAGLE_B.map((b, i) => {
    const n = sizes[i], grid = Math.floor(r() * n);
    if (rand) {
      const pick = type === "sameSide" ? 0 : Math.floor(r() * n), ms = Math.round(type === "speeder" ? 250 + r() * 300 : 500 + r() * 900);
      return { r: i + 1, b, grid, status: "answered" as const, correct: pick === grid, ms };
    }
    const ms = Math.round(Math.exp(Math.log(1700) - 0.35 * (gs - b) + normal(r) * (type === "careful" ? 0.25 : 0.4)));
    if (ms >= 4000) return { r: i + 1, b, grid, status: "timeout" as const };
    return { r: i + 1, b, grid, status: "answered" as const, correct: r() < sigmoid((gs - b) * (type === "careful" ? 1.6 : 1.0)), ms };
  });
  const ans = rounds.filter((x) => x.status === "answered"), cor = ans.filter((x) => x.correct).map((x) => x.ms as number).sort((a, b) => a - b);
  return { done: true, perRoundMs: 4000, rounds, correct: cor.length, wrong: ans.length - cor.length, timedOut: rounds.length - ans.length,
    medianCorrectMs: cor.length ? (cor.length % 2 ? cor[(cor.length - 1) / 2] : Math.round((cor[cor.length / 2 - 1] + cor[cor.length / 2]) / 2)) : null };
}
