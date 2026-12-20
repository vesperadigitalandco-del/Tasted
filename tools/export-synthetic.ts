// Writes SYNTHETIC training data in the same shape as the Supabase ml_export view, so ml/train.ipynb can run
// end-to-end before any real student data exists.  npx tsx tools/export-synthetic.ts [n=1000]
// Labels are generated from each simulated student's hidden traits; they test the pipeline, not real accuracy.
import fs from "node:fs";
// @ts-ignore
import { loadSite, siteContent } from "./site-harness.mjs";
import { population } from "../src/engine/simulate";
import { scoreAttempt } from "../src/engine/scoring";
import { codeVector } from "../src/engine/match";
import { rng, normal, centred, cosine, sigmoid } from "../src/engine/util";
import { RIASEC } from "../src/engine/sections";

const S = loadSite(), content = siteContent(S), profiles = S.careerProfiles().map((p: any) => ({ idx: p.idx, name: p.name, stream: p.stream, code: p.code, need: p.need, values: p.values, ws: p.ws }));
const n = +(process.argv[2] || 1000), r = rng(2026), rows: string[] = [];
population(n, content, "careful", 70000).forEach(({ latent, attempt }, i) => {
  const res = scoreAttempt(attempt, content, profiles);
  // hidden "true" fit: interest match + ability above need + noise (only for synthetic labels)
  const truth = (c: any) => { const iv = cosine(centred(RIASEC.map((d) => latent.interest[d])), centred(codeVector(c.code))) ?? 0; const ab = (["V", "N", "S", "L"] as const).reduce((s, d) => s + c.need[d] * sigmoid(latent.ability[d] - (content.gradeMu[latent.grade] ?? 0) - (c.need[d] - 3) * 0.5), 0) / (["V", "N", "S", "L"] as const).reduce((s, d) => s + c.need[d], 0); return 0.65 * iv + 0.35 * (2 * ab - 1); };
  const feedback = res.top3.map((c, k) => ({ career: c.name, rating: Math.max(1, Math.min(5, Math.round(3 + 2.2 * truth(c) + normal(r) * 0.8))), kind: "fit_rating", rank: k + 1 }));
  const shown = res.careers.slice(0, 12);
  const chosen = [...shown].sort((a, b) => truth(b) + normal(r) * 0.15 - (truth(a) + normal(r) * 0.15))[0].name;
  feedback.push({ career: chosen, rating: null as any, kind: "checkin_90", rank: 0, chosen: true } as any);
  const keep = new Set([...shown.map((c) => c.name), ...feedback.map((f) => f.career)]);
  rows.push(JSON.stringify({ anon_id: `syn-${i}`, class_band: String(latent.grade), board: null, city_tier: null, answers: attempt, times_ms: attempt.times, quality_band: res.quality.band, model_version: res.version,
    top3: res.top3.map((c) => c.name), careers: res.careers.filter((c) => keep.has(c.name)).map((c) => [c.name, c.stream, c.pct, c.parts.interest, c.parts.aptitude, c.parts.values, c.parts.personality, c.parts.env]), feedback, events: [] }));
});
fs.writeFileSync("ml/synthetic_export.jsonl", rows.join("\n") + "\n");
console.log(`wrote ${rows.length} synthetic rows to ml/synthetic_export.jsonl`);
