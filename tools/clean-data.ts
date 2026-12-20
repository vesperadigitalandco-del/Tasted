// Data cleaning + validation for exported attempts (ml_export rows as JSON lines, or simulated data).
//   npx tsx tools/clean-data.ts <input.jsonl> <output.jsonl>
// Drops rows that fail validation, flags speeders / straight-liners / guessers with the same quality rules the
// engine uses, removes anything that looks like personal data, and prints the validation pass rate with n.
import fs from "node:fs";
// @ts-ignore
import { loadSite, siteContent } from "./site-harness.mjs";
import { scoreAttempt } from "../src/engine/scoring";

const content = siteContent(loadSite());
const ALLOWED = new Set(["anon_id", "class_band", "board", "city_tier", "answers", "times_ms", "quality_band", "model_version", "top3", "careers", "feedback", "events", "latent"]);
export function validate(row: any): string[] {
  const e: string[] = [];
  if (!row || typeof row !== "object") return ["not an object"];
  for (const k of Object.keys(row)) if (!ALLOWED.has(k)) e.push(`unexpected field ${k}`);
  if (!row.anon_id || typeof row.anon_id !== "string") e.push("missing anon_id");
  if (!["8", "9", "10", "10.5", "11", "12", "13"].includes(String(row.class_band))) e.push("bad class_band");
  const a = row.answers || {};
  if (!a.interest || !Array.isArray(a.interest.top2)) e.push("missing interest answers");
  for (const p of content.pairs) if (a.interest?.[p.id] != null && ![p.a[0], p.b[0]].includes(a.interest[p.id])) e.push(`invalid answer ${p.id}`);
  for (const [id, v] of Object.entries(a.aptitude || {})) { const it = content.aptitude.find((x: any) => x.id === id); if (!it) e.push(`unknown puzzle ${id}`); else if (!(v as any).skipped && ![0, 1, 2, 3].includes((v as any).choice)) e.push(`invalid choice ${id}`); }
  for (const [id, v] of Object.entries(a.personality || {})) if (![-1, 0, 1].includes(v as number)) e.push(`invalid personality ${id}`);
  const s = JSON.stringify(row);
  if (/@[a-z0-9-]+\.[a-z]{2,}|\b[6-9]\d{9}\b/i.test(s)) e.push("possible personal data (email/phone)");
  return e;
}
if (process.argv[2]) {
  const rows = fs.readFileSync(process.argv[2], "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
  let pass = 0; const out: string[] = [], reasons: Record<string, number> = {};
  for (const row of rows) {
    const errs = validate(row);
    if (errs.length) { errs.forEach((x) => (reasons[x.replace(/ [a-z]+\d+$/, "")] = (reasons[x.replace(/ [a-z]+\d+$/, "")] || 0) + 1)); continue; }
    pass++;
    const st = { ...row.answers, intake: { ...(row.answers.intake || {}), cls: +row.class_band }, times: row.times_ms };
    const q = scoreAttempt(st, content, []).quality;
    out.push(JSON.stringify({ ...row, quality_band: q.band, exclude_from_training: q.excludeFromTraining, quality_flags: q.flags.map((f) => f.id) }));
  }
  if (process.argv[3]) fs.writeFileSync(process.argv[3], out.join("\n") + "\n");
  console.log(JSON.stringify({ n: rows.length, valid: pass, validationPassRate: rows.length ? Math.round((pass / rows.length) * 1000) / 10 : null, reasons }, null, 1));
}
