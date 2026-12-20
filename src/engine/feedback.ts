// Feedback + behaviour logging for the self-learning loop.
// Privacy (students are minors; DPDP Act 2023): an anonymous random id, no name, no school, no phone, no email.
// Everything is queued on the device. Nothing is uploaded unless BOTH (a) TastED has switched uploads on with a
// Supabase URL + public anon key, and (b) the attempt carries a recorded consent (parent consent for under-18s).
// Today (a) is off, so this module only keeps a local queue.
export interface DataConfig { enabled: boolean; supabaseUrl?: string; anonKey?: string }
export interface FeedbackEvent { type: string; at: string; career?: string; rating?: number; rank?: number; value?: string | number; model?: string }

const QKEY = "careerdna.queue.v1", IDKEY = "tasted:anon_id";
type Store = { getItem(k: string): string | null; setItem(k: string, v: string): void };

export function anonId(store: Store, gen: () => string = () => (globalThis.crypto?.randomUUID?.() ?? "anon-" + Date.now().toString(36) + Math.random().toString(36).slice(2))): string {
  let id = store.getItem(IDKEY);
  if (!id) { id = gen(); store.setItem(IDKEY, id); }
  return id;
}
export function queue(store: Store): FeedbackEvent[] { try { return JSON.parse(store.getItem(QKEY) || "[]"); } catch { return []; } }
export function logEvent(store: Store, e: Omit<FeedbackEvent, "at"> & { at?: string }, max = 500): FeedbackEvent[] {
  const q = queue(store); q.push({ ...e, at: e.at || new Date().toISOString() } as FeedbackEvent);
  const trimmed = q.slice(-max); store.setItem(QKEY, JSON.stringify(trimmed)); return trimmed;
}
export function canUpload(cfg: DataConfig | undefined, consent: { given?: boolean; parent?: boolean; under18?: boolean } | undefined): boolean {
  if (!cfg || !cfg.enabled || !cfg.supabaseUrl || !cfg.anonKey) return false;
  if (!consent || !consent.given) return false;
  if (consent.under18 !== false && !consent.parent) return false; // treat unknown age as a minor
  return true;
}
/** Uploads queued events with the public anon key (Row Level Security allows insert only). Returns how many were sent. */
export async function flush(store: Store, cfg: DataConfig, consent: Parameters<typeof canUpload>[1], fetchFn: typeof fetch = fetch): Promise<number> {
  if (!canUpload(cfg, consent)) return 0;
  const q = queue(store); if (!q.length) return 0;
  const id = anonId(store);
  const rows = q.map((e) => ({ anon_id: id, type: e.type, career: e.career ?? null, rating: e.rating ?? null, rank: e.rank ?? null, value: e.value == null ? null : String(e.value), model_version: e.model ?? null, created_at: e.at }));
  const res = await fetchFn(`${cfg.supabaseUrl}/rest/v1/events`, { method: "POST", headers: { apikey: cfg.anonKey!, Authorization: `Bearer ${cfg.anonKey}`, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(rows) });
  if (!res.ok) return 0;
  store.setItem(QKEY, "[]");
  return rows.length;
}
