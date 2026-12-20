// @ts-ignore - plain JS harness that loads the live index.html code
import { loadSite, siteContent } from "../tools/site-harness.mjs";
import type { Attempt, CareerProfile, Content } from "../src/engine/types";

export const LIVE = loadSite();                       // index.html with the old code paths (no engine)
export const SITE = loadSite(undefined, { engine: true }); // index.html + engine/career-dna.js, as the browser runs it
export const CONTENT: Content = siteContent(LIVE);
export const PROFILES: CareerProfile[] = LIVE.careerProfiles().map((p: any) => ({ idx: p.idx, name: p.name, stream: p.stream, code: p.code, need: p.need, values: p.values, ws: p.ws }));
export const clone = <T>(x: T): T => JSON.parse(JSON.stringify(x));

/** A complete attempt built from simple choices: preferred RIASEC types, puzzle accuracy per skill, trait poles, values. */
export function makeAttempt(o: { cls?: number; types: string[]; subjects?: string[]; correct?: Partial<Record<"V" | "N" | "S" | "L", boolean>>; traits?: Partial<Record<"O" | "C" | "E" | "A" | "N", -1 | 0 | 1>>; values?: string[]; workspace?: string }): Attempt {
  const cls = o.cls ?? 10.5, pref = (d: string) => { const k = o.types.indexOf(d); return k < 0 ? 99 : k; };
  const st: Attempt = { intake: { cls, subjects: o.subjects ?? [] }, interest: { top2: o.types.slice(0, 2) }, aptitude: {}, personality: {}, learning: {}, values: { sort: {}, rank: [], workspace: o.workspace }, times: [] };
  CONTENT.pairs.forEach((p) => { st.interest![p.id] = pref(p.a[0]) <= pref(p.b[0]) ? p.a[0] : p.b[0]; st.times!.push(4000); });
  let it;
  while ((it = LIVE.nextAptitudeItem(st.aptitude, cls))) { const ok = o.correct?.[it.dim as "V"] ?? false; st.aptitude![it.id] = { choice: ok ? it.answer : (it.answer + 1) % 4, ms: 15000 }; st.times!.push(15000); }
  CONTENT.personality.forEach((p) => { st.personality![p.id] = o.traits?.[p.trait] ?? 0; st.times!.push(5000); });
  const vals = o.values ?? [];
  CONTENT.values.forEach((v) => (st.values!.sort![v] = vals.includes(v) ? 2 : 1));
  st.values!.rank = vals.slice(0, 3);
  return st;
}
