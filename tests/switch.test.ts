// One line (DNA_QUESTION_CHANGES = false) must bring back exactly the questions that were live before this branch.
import { describe, it, expect } from "vitest";
import fs from "node:fs"; import os from "node:os"; import path from "node:path"; import { execSync } from "node:child_process";
// @ts-ignore
import { loadSite } from "../tools/site-harness.mjs";

const tmp = (name: string, html: string) => { const f = path.join(os.tmpdir(), name); fs.writeFileSync(f, html); return f; };
const cur = fs.readFileSync("index.html", "utf8");
const OFF = loadSite(tmp("dna-off.html", cur.replace("const DNA_QUESTION_CHANGES = true;", "const DNA_QUESTION_CHANGES = false;")));
const MAIN = loadSite(tmp("dna-main.html", execSync("git show 4e5cfca:index.html", { maxBuffer: 64 << 20 }).toString()));
const pick = (S: any) => JSON.parse(JSON.stringify({ grades: S.GRADES, pairs: S.INTEREST_PAIRS, top2: S.INTEREST_TOP2, apt: S.APTITUDE_BANK, pers: S.PERSONALITY_ITEMS, learn: S.LEARNING_ITEMS, values: S.VALUES, perDomain: S.APTITUDE_PER_DOMAIN }));
describe("question-change switch", () => {
  it("switch OFF = the exact questions live on main before this branch", () => { expect(pick(OFF)).toEqual(pick(MAIN)); });
  it("switch ON adds only the listed changes", () => {
    const ON = loadSite(); const a = pick(ON), b = pick(MAIN);
    expect(a.pairs.length).toBe(b.pairs.length + 3); expect(a.apt.length).toBe(b.apt.length + 8); expect(a.grades.length).toBe(b.grades.length + 1);
    const changedP = a.pers.filter((p: any, i: number) => JSON.stringify(p) !== JSON.stringify(b.pers[i])).map((p: any) => p.id); expect(changedP).toEqual(["p11"]);
    const swapped = b.pairs.filter((p: any) => { const q = a.pairs.find((x: any) => x.id === p.id); return q.a[0] !== p.a[0]; }).map((p: any) => p.id); expect(swapped).toEqual(["tt3", "tt5", "tt8"]);
    b.pairs.forEach((p: any) => { const q = a.pairs.find((x: any) => x.id === p.id); expect(new Set([q.a[2], q.b[2]])).toEqual(new Set([p.a[2], p.b[2]])); }); // wording unchanged
  });
});
