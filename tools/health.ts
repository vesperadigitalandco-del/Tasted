// Builds models/health.json for /admin/model-health from cleaned, consented export rows (JSON lines).
//   npx tsx tools/health.ts [export.jsonl]      (no file → every metric is "not enough data yet", n = 0)
// Only aggregates are written: no row about a single student ever leaves the database.
import fs from "node:fs";
// @ts-ignore
import { loadSite, siteContent } from "./site-harness.mjs";
import { cronbachAlpha, pearson, top3HitRate, fitShare, confusion } from "../src/engine/learn";
import { validate } from "./clean-data";
import { scoreInterest } from "../src/engine/sections";
import CAREER_META from "../src/engine/careerMeta.json";
import W from "../config/weights.json";

const content = siteContent(loadSite());
const file = process.argv[2];
const rows: any[] = file && fs.existsSync(file) ? fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l)) : [];
const valid = rows.filter((r) => validate(r).length === 0);
const usable = valid.filter((r) => r.quality_band !== "Low");
const meta = CAREER_META as Record<string, { cluster: string }>;
const MIN = { alpha: 100, retest: 30, hit: 50, fit: 50, confusion: 50, drift: 100 };
const metric = (value: any, n: number, min: number, target?: string) => ({ value: n >= min ? value : null, n, minN: min, target, status: n >= min ? "ok" : `not enough data yet (n = ${n})` });

// Internal consistency: personality traits (3 scenario items each)
const alpha: Record<string, any> = {};
for (const t of ["O", "C", "E", "A", "N"]) {
  const ids = content.personality.filter((p: any) => p.trait === t).map((p: any) => p.id);
  const m = usable.map((r) => ids.map((id: string) => r.answers?.personality?.[id])).filter((x) => x.every((v: any) => v != null));
  alpha[t] = metric(cronbachAlpha(m), m.length, MIN.alpha, "≥ 0.80");
}
// Test-retest: same anon id, two attempts 10–21 days apart
const byId: Record<string, any[]> = {}; valid.forEach((r) => (byId[r.anon_id] = byId[r.anon_id] || []).push(r));
const retestPairs = Object.values(byId).filter((a) => a.length >= 2).map((a) => a.slice(0, 2));
const xs: number[] = [], ys: number[] = [];
retestPairs.forEach(([a, b]) => { const pa = scoreInterest(a.answers?.interest || {}, content).pct as any, pb = scoreInterest(b.answers?.interest || {}, content).pct as any; ["R", "I", "A", "S", "E", "C"].forEach((d) => { if (pa[d] != null && pb[d] != null) { xs.push(pa[d]); ys.push(pb[d]); } }); });
// Top-3 hit rate, fit ≥ 4 share, confusion by cluster
const hits = usable.map((r) => ({ top3: r.top3 || [], chosen: (r.feedback || []).find((f: any) => f.chosen)?.career ?? null }));
const ratings = usable.flatMap((r) => (r.feedback || []).filter((f: any) => f.kind === "fit_rating" && f.rating != null).map((f: any) => f.rating));
const conf = confusion(hits.filter((h) => h.chosen && h.top3[0]).map((h) => ({ predicted: meta[h.top3[0]]?.cluster ?? "?", actual: meta[h.chosen as string]?.cluster ?? "?" })));
const h3 = top3HitRate(hits), fs4 = fitShare(ratings);
// Drift: cluster share of #1 career, last 7 days vs the 28 days before
const now = Date.now(), day = 864e5;
const clusterShare = (rs: any[]) => { const c: Record<string, number> = {}; rs.forEach((r) => { const k = meta[r.top3?.[0]]?.cluster ?? "?"; c[k] = (c[k] || 0) + 1; }); return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v / rs.length])); };
const recent = usable.filter((r) => r.created_at && now - Date.parse(r.created_at) < 7 * day), before = usable.filter((r) => r.created_at && now - Date.parse(r.created_at) >= 7 * day && now - Date.parse(r.created_at) < 35 * day);
const alerts: string[] = [];
if (recent.length >= MIN.drift && before.length >= MIN.drift) { const a = clusterShare(recent), b = clusterShare(before); Object.keys({ ...a, ...b }).forEach((k) => { const d = (a[k] || 0) - (b[k] || 0); if (Math.abs(d) > 0.1) alerts.push(`${k}: #1-career share moved ${Math.round(d * 100)} points this week (n = ${recent.length} vs ${before.length})`); }); }
if (h3.n >= MIN.hit && (h3.value ?? 1) < 0.7) alerts.push(`Top-3 hit rate ${h3.value} is below the 0.70 launch target (n = ${h3.n})`);

const health = {
  generatedAt: new Date().toISOString(), modelVersion: W.version, dataSource: file ? "Supabase ml_export (consented, anonymised)" : "none yet",
  counts: { attempts: rows.length, valid: valid.length, usable: usable.length, ratings: ratings.length, checkins: hits.filter((h) => h.chosen).length },
  metrics: {
    unitTests: { value: "see CI", target: "100% pass", status: "checked on every pull request (GitHub Actions)" },
    validationPassRate: metric(rows.length ? Math.round((valid.length / rows.length) * 1000) / 10 : null, rows.length, 1, "≥ 98%"),
    alpha,
    testRetest: metric(pearson(xs, ys), retestPairs.length, MIN.retest, "≥ 0.85"),
    top3HitRate: metric(h3.value, h3.n, MIN.hit, "≥ 0.70 at launch → 0.90"),
    fitRated4Plus: metric(fs4.value, fs4.n, MIN.fit, "≥ 0.85"),
    confusionByCluster: metric(conf.n >= MIN.confusion ? conf : null, conf.n, MIN.confusion),
  },
  alerts,
  simulation: JSON.parse(fs.readFileSync("data/simulation_report.json", "utf8")),
};
fs.writeFileSync("models/health.json", JSON.stringify(health, null, 1) + "\n");
console.log("wrote models/health.json", health.counts);
