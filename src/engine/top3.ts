// Which careers make the top 3. The match % (match.ts) says how well a career fits; these rules stop "out of the blue"
// picks, i.e. careers that score well on a mix of small things but sit outside the student's main interests:
//   tier 0 (main matches): the career's main interest type (first letter of its code) is one of the student's two
//                          strongest interest types, and the career is not a niche career
//   tier 1: main type is the student's 3rd strongest type, or a niche career that passes tier 0's interest rule
//   tier 2: everything else
// The list is ordered by tier, then by match % (same order as before within a tier). Top 3 = the first three, "next
// closest" = the next ones, so a student with enough main matches only ever sees careers from their main interests.
import type { Match, StudentVector, Riasec } from "./types";
import { RIASEC } from "./sections";
import RULES from "../../config/top3_rules.json";

export type Top3Rules = { mainTypes: number; niche: string[] };
export const DEFAULT_TOP3_RULES: Top3Rules = { mainTypes: RULES.mainTypes, niche: [...RULES.niche, ...Object.keys(RULES.manualNiche || {})] };

/** The student's strongest interest types: the first `k` of their interest order, plus any type tied with the k-th. */
export function mainTypes(s: Pick<StudentVector, "interestPct" | "code">, k: number): Riasec[] {
  const order = [...s.code] as Riasec[];
  RIASEC.forEach((d) => { if (!order.includes(d) && s.interestPct[d] != null) order.push(d); });
  const pct = (d: Riasec) => s.interestPct[d] ?? -1;
  const out = order.slice(0, k);
  if (out.length) { const cut = pct(out[out.length - 1]); order.slice(k).forEach((d) => { if (pct(d) === cut) out.push(d); }); }
  return out;
}

export function tierOf(c: Pick<Match, "name" | "code">, main: Riasec[], third: Riasec[], niche: Set<string>): number {
  const t = c.code[0] as Riasec;
  if (main.includes(t)) return niche.has(c.name) ? 1 : 0;
  return third.includes(t) ? 1 : 2;
}

/** Re-orders matched careers (already sorted by score) so the top 3 come from the student's main interests. */
export function rankForReport<T extends Match>(careers: T[], s: Pick<StudentVector, "interestPct" | "code">, rules: Top3Rules = DEFAULT_TOP3_RULES): T[] {
  const main = mainTypes(s, rules.mainTypes), third = mainTypes(s, rules.mainTypes + 1).filter((d) => !main.includes(d));
  const niche = new Set(rules.niche);
  // no interest answers at all → nothing to anchor on, keep the plain match order
  if (!main.length) return [...careers];
  const tiered = careers.map((c, i) => ({ c, i, t: tierOf(c, main, third, niche) }));
  return tiered.sort((a, b) => a.t - b.t || a.i - b.i).map((x) => x.c);
}
