// POST /api/submit — the ONLY way Career DNA data reaches the database (Vercel free-tier serverless function).
// Stores nothing unless: (1) TastED has set SUPABASE_URL + SUPABASE_SERVICE_KEY in Vercel env, and (2) the request
// carries consent (a parent's consent for anyone under 18 or of unknown age). No names, phones, emails, schools or IPs
// are stored; requests containing anything that looks like an email or phone number are rejected.
const MAX_BYTES = 64 * 1024;
const PII = /@[a-z0-9-]+\.[a-z]{2,}|\b[6-9]\d{9}\b/i;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const BANDS = new Set(["8", "9", "10", "10.5", "11", "12", "13"]);
const EVENT_TYPES = new Set(["report_view", "fit_rating", "career_open", "compare_open", "taste_test_done", "checkin_choice"]);

export function validateSubmission(b) {
  const errors = [];
  if (!b || typeof b !== "object") return ["body must be a JSON object"];
  if (!UUID.test(String(b.anon_id || ""))) errors.push("anon_id must be a random UUID");
  if (!BANDS.has(String(b.class_band))) errors.push("bad class_band");
  const c = b.consent || {};
  if (c.given !== true) errors.push("no consent");
  if (c.under18 !== false && c.parent !== true) errors.push("parent consent required for under-18 or unknown age");
  if (PII.test(JSON.stringify(b))) errors.push("looks like personal data (email/phone); not stored");
  for (const e of b.events || []) if (!EVENT_TYPES.has(e.type)) errors.push(`unknown event ${String(e.type).slice(0, 20)}`);
  return errors;
}

async function sb(path, rows) {
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/${path}`, { method: "POST", headers: { apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}`, "Content-Type": "application/json", Prefer: "return=representation,resolution=merge-duplicates" }, body: JSON.stringify(rows) });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ stored: false, reason: "POST only" });
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) return res.status(503).json({ stored: false, reason: "database not configured yet" });
  const raw = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
  if (raw.length > MAX_BYTES) return res.status(413).json({ stored: false, reason: "too large" });
  let b; try { b = typeof req.body === "string" ? JSON.parse(req.body) : req.body; } catch { return res.status(400).json({ stored: false, reason: "bad JSON" }); }
  const errors = validateSubmission(b);
  if (errors.length) return res.status(400).json({ stored: false, errors });
  try {
    await sb("students?on_conflict=anon_id", [{ anon_id: b.anon_id, class_band: String(b.class_band), board: b.board ?? null, city_tier: b.city_tier ?? null }]);
    await sb("consent?on_conflict=anon_id", [{ anon_id: b.anon_id, consent_given: true, parent_consent: !!b.consent.parent, under18: b.consent.under18 ?? null, consent_version: String(b.consent.version || "v1") }]);
    if (b.response) {
      const [row] = await sb("responses", [{ anon_id: b.anon_id, attempt_no: b.response.attempt_no || 1, answers: b.response.answers, times_ms: b.response.times_ms || [], quality_band: b.response.quality_band, quality_score: b.response.quality_score, exclude_from_training: !!b.response.exclude_from_training }]);
      if (b.scores) await sb("scores", [{ response_id: row.id, ...b.scores }]);
    }
    if (b.feedback?.length) await sb("feedback", b.feedback.map((f) => ({ anon_id: b.anon_id, career: f.career, rating: f.rating ?? null, rank: f.rank ?? null, kind: f.kind || "fit_rating", chosen: f.chosen ?? null, model_version: f.model_version ?? null })));
    if (b.events?.length) await sb("events", b.events.map((e) => ({ anon_id: b.anon_id, type: e.type, career: e.career ?? null, rating: e.rating ?? null, rank: e.rank ?? null, value: e.value == null ? null : String(e.value).slice(0, 120), model_version: e.model ?? null })));
    return res.status(200).json({ stored: true });
  } catch (e) {
    return res.status(502).json({ stored: false, reason: "database error" });
  }
}
