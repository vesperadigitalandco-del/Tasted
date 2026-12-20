import { describe, it, expect } from "vitest";
// @ts-ignore
import submit, { validateSubmission } from "../api/submit.js";
// @ts-ignore
import admin, { passcodeOk } from "../api/admin-health.js";
const res = () => { const r: any = { code: 0, body: null, headers: {} }; r.status = (c: number) => { r.code = c; return r; }; r.json = (b: any) => { r.body = b; return r; }; r.setHeader = (k: string, v: string) => (r.headers[k] = v); return r; };
const ok = { anon_id: "3f2b8c1e-1a2b-4c3d-8e9f-0a1b2c3d4e5f", class_band: "10.5", consent: { given: true, parent: true } };
describe("/api/submit", () => {
  it("validates consent, ids and personal data", () => {
    expect(validateSubmission(ok)).toEqual([]);
    expect(validateSubmission({ ...ok, consent: { given: true } })).toContain("parent consent required for under-18 or unknown age");
    expect(validateSubmission({ ...ok, anon_id: "riya" })).toContain("anon_id must be a random UUID");
    expect(validateSubmission({ ...ok, note: "call 9876543210" }).join()).toMatch(/personal data/);
  });
  it("stores nothing while the database is not configured", async () => {
    delete process.env.SUPABASE_URL; const r = res(); await submit({ method: "POST", body: ok }, r); expect(r.code).toBe(503); expect(r.body.stored).toBe(false);
  });
});
describe("/api/admin-health", () => {
  it("passcode check is exact", () => { expect(passcodeOk("abc", "abc")).toBe(true); expect(passcodeOk("abd", "abc")).toBe(false); expect(passcodeOk(undefined as any, "abc")).toBe(false); expect(passcodeOk("x", "")).toBe(false); });
  it("refuses without the right passcode", async () => { process.env.ADMIN_PASSCODE = "secret"; const r = res(); await admin({ headers: { "x-admin-passcode": "nope" } }, r); expect(r.code).toBe(401); delete process.env.ADMIN_PASSCODE; });
});
