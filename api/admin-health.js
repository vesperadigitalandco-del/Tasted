// GET /api/admin-health — totals for /admin/model-health, behind a passcode kept server-side (ADMIN_PASSCODE env).
// Returns counts only (no rows about any student). Timing-safe comparison of SHA-256 digests.
import crypto from "node:crypto";
export function passcodeOk(given, expected) {
  if (!expected || typeof given !== "string") return false;
  const a = crypto.createHash("sha256").update(given).digest(), b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}
export default async function handler(req, res) {
  if (!process.env.ADMIN_PASSCODE) return res.status(503).json({ ok: false, reason: "ADMIN_PASSCODE not set" });
  if (!passcodeOk(req.headers["x-admin-passcode"], process.env.ADMIN_PASSCODE)) return res.status(401).json({ ok: false, reason: "wrong passcode" });
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_KEY) return res.status(200).json({ ok: true, database: "not configured", counts: null });
  const r = await fetch(`${process.env.SUPABASE_URL}/rest/v1/health_counts?select=*`, { headers: { apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: `Bearer ${process.env.SUPABASE_SERVICE_KEY}` } });
  if (!r.ok) return res.status(502).json({ ok: false, reason: "database error" });
  const [counts] = await r.json();
  res.setHeader("Cache-Control", "no-store");
  return res.status(200).json({ ok: true, database: "connected", counts });
}
