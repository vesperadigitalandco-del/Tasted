// Prints the live Career DNA content and the 72 site careers as JSON (input for tools/build_data.py).
import { loadSite, siteContent } from "./site-harness.mjs";
const S = loadSite();
const careers = S.careerProfiles().map((p) => ({ name: p.name, stream: p.stream, code: p.code, need: p.need, values: p.values, ws: p.ws, raw: p.raw, day: p.extra?.day || null, line: p.extra?.line || null }));
const items = {
  top2: S.INTEREST_TOP2, pairs: S.INTEREST_PAIRS, aptitude: S.APTITUDE_BANK, personality: S.PERSONALITY_ITEMS, learning: S.LEARNING_ITEMS,
  values: S.VALUES, readiness: S.READINESS, subjects: S.SUBJECTS, grades: S.GRADES,
};
process.stdout.write(JSON.stringify({ content: siteContent(S), items, careers }));
