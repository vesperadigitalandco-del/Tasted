// Loads the LIVE Career DNA code straight out of index.html (unchanged) so tests and tools can run it in Node.
// Used for: question-bank extraction, parity tests (engine vs live formulas), and the audit simulation.
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export function loadSite(file = path.join(ROOT, "index.html"), { engine = false } = {}) {
  const html = fs.readFileSync(file, "utf8");
  const cut = (a, b) => { const i = html.indexOf(a); const j = html.indexOf(b, i); if (i < 0 || j < 0) throw new Error("marker not found: " + a); return html.slice(i, j); };
  const data = cut("const CAREERS_RAW = ", "// ===== Study Material");
  const dna = cut("// ================= Career DNA · assessment content", "// (node export removed)");
  const exportsLine = "\n;({ computeReport, triStream, nextAptitudeItem, raschEAP, scoreInterest, scoreAptitude, scorePersonality, scoreLearning, scoreValues, matchCareers, streamFit, clusterScores, validity, careerProfiles, PROFILE_TABLE, CAREERS_RAW, SECTION1, INTEREST_PAIRS, INTEREST_TOP2, APTITUDE_BANK, APTITUDE_PER_DOMAIN, PERSONALITY_ITEMS, LEARNING_ITEMS, VALUES, INVESTMENTS, GRADE_MU, READINESS, GRADES, SUBJECTS, strengthsGrowth, readiness, nextSteps, DNA_PARAMS_DEFAULT, APT_WINDOW: typeof APT_WINDOW !== 'undefined' ? APT_WINDOW : undefined })";
  const ctx = vm.createContext({ console, Math, JSON, Object, Array, Number, String, Set, Map, Date });
  if (engine) { ctx.window = ctx; vm.runInContext(fs.readFileSync(path.join(ROOT, "engine/career-dna.js"), "utf8"), ctx, { filename: "engine/career-dna.js" }); }
  return vm.runInContext(data + "\n" + dna + exportsLine, ctx, { filename: "index.html#career-dna" });
}
/** Content object in the engine's format, built from the live arrays. */
export function siteContent(S = loadSite()) {
  return {
    pairs: S.INTEREST_PAIRS.map((p) => ({ id: p.id, a: p.a, b: p.b })),
    aptitude: S.APTITUDE_BANK.map((x) => ({ id: x.id, dim: x.dim, b: x.b, answer: x.answer })),
    personality: S.PERSONALITY_ITEMS.map((x) => ({ id: x.id, trait: x.trait, pair: x.pair, rev: x.rev, o: x.o })),
    values: S.VALUES.map((v) => v.id),
    investments: S.INVESTMENTS.map((x) => ({ id: x.id, w: x.w })),
    gradeMu: { ...S.GRADE_MU },
    aptPerDomain: S.APTITUDE_PER_DOMAIN,
    aptWindow: S.APT_WINDOW,
    learningX: S.LEARNING_ITEMS.filter((x) => x.axis === "x").map((x) => x.id),
  };
}
