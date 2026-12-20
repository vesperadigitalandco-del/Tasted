// Feedback + behaviour logging for the self-learning loop.
// Privacy (students are minors; DPDP Act 2023): an anonymous random id, no name, no school, no phone, no email.
// Everything is queued on the device. Nothing is uploaded unless BOTH (a) TastED has switched uploads on
// (window.TASTED_DATA = { enabled: true, endpoint: "/api/submit" }, with the database keys set in Vercel), and (b) the
// attempt carries a recorded consent (parent consent for under-18s). Today (a) is off, so only the local queue exists.
// The database is only ever written by the server function /api/submit (Row Level Security blocks browser access).
export interface DataConfig { enabled: boolean; endpoint?: string }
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
  if (!cfg || !cfg.enabled || !cfg.endpoint) return false;
  if (!consent || !consent.given) return false;
  if (consent.under18 !== false && !consent.parent) return false; // treat unknown age as a minor
  return true;
}
/** Sends queued events to /api/submit (with the anonymous id, class band and consent). Returns how many were sent. */
export async function flush(store: Store, cfg: DataConfig, consent: Parameters<typeof canUpload>[1] & { version?: string }, classBand: string, fetchFn: typeof fetch = fetch): Promise<number> {
  if (!canUpload(cfg, consent)) return 0;
  const q = queue(store); if (!q.length) return 0;
  const body = { anon_id: anonId(store), class_band: classBand, consent, events: q.filter((e) => e.type !== "fit_rating").map((e) => ({ type: e.type, career: e.career ?? null, value: e.value ?? null, model: e.model ?? null })),
    feedback: q.filter((e) => e.type === "fit_rating").map((e) => ({ career: e.career, rating: e.rating, rank: e.rank, kind: "fit_rating", model_version: e.model ?? null })) };
  const res = await fetchFn(cfg.endpoint as string, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (!res.ok) return 0;
  store.setItem(QKEY, "[]");
  return q.length;
}
