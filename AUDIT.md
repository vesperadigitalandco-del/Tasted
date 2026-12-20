# Career DNA — Audit (Phase 0)

Branch: `career-dna-engine` · Audited commit: `4e5cfca` (live on tasted-tawny.vercel.app, 20 Dec 2026)
Method: read the whole repo, then ran the live scoring code (copied unchanged from `index.html`) in Node with simulated students.
Every number below says how many simulated students it comes from. **No real student data exists yet** (answers stay in the browser's localStorage; nothing is sent anywhere).

## 1. What the repo actually is

| Spec assumed | Repo reality | Impact |
|---|---|---|
| React + Tailwind app | One static `index.html` (613 KB, vanilla JS + inline CSS), `colleges.json`, `vercel.json`. No build step, no `package.json`. | Engine is written in TypeScript under `src/engine/` and compiled to one plain JS file (`engine/career-dna.js`) that `index.html` loads. No framework rewrite. |
| `tast-ed.vercel.app` | Live site is `tasted-tawny.vercel.app` (Vercel project `tasted`). | — |
| Database exists | None. Career DNA state is in `localStorage` key `careerdna.v1`. Learning-loop functions (`makeRecord`, `calibrateItems`, `learnWeights`, `buildNorms`) exist but are never called and nothing is uploaded. | Supabase schema + client added; switched off until a project URL/key is configured. |
| Source of truth for Career DNA | `index.html` says it is "generated from /dna by tools/make_site.py". Those folders are **not** in the repo. | All changes are made in this repo; the old generator should not be re-run over it. |

Current engine (already decent): Section 1 RIASEC (1 "pick 2 of 6" + 9 forced-choice pairs), Section 2 adaptive Brain Games (Rasch/1PL EAP, 6-item bank per domain, 3 shown) + Memory Vault + Tower, Section 3 Big Five scenarios (3 per trait), Section 4 learning style, Section 5 values (10-card sort + top-3 rank, risk sliders, investment split, workday), readiness. Career fit = 0.4 interest (centred cosine) + 0.3 aptitude + 0.2 values + 0.1 personality, × workspace factor. 72 careers, each with a hand-written profile.

## 2. Question inventory (every existing item)

| ID | Layer | Sub-trait | Answer type | Direction | Age band | Item |
|---|---|---|---|---|---|---|
| top2 | Interests (RIASEC) | all 6 types | pick 2 of 6 | normal | 8–12+ | Which TWO sound most like you? |
| tt1 | Interests (RIASEC) | Realistic (left) vs Artistic (right) | forced choice | normal | 8–12+ | A free weekend. Your project? — Build a gadget that actually works / Design a poster or shoot a short film |
| tt2 | Interests (RIASEC) | Realistic (left) vs Social (right) | forced choice | normal | 8–12+ | Which job sounds better? — Build and launch satellites / Help people with their mental health |
| tt3 | Interests (RIASEC) | Realistic (left) vs Conventional (right) | forced choice | normal | 8–12+ | School fest. Your role? — Run the stage tech and sound / Manage the budget and sponsors |
| tt4 | Interests (RIASEC) | Investigative (left) vs Social (right) | forced choice | normal | 8–12+ | A free afternoon. You'd rather… — Run an experiment to test an idea / Teach a younger kid what they're stuck on |
| tt5 | Interests (RIASEC) | Investigative (left) vs Enterprising (right) | forced choice | normal | 8–12+ | Science fair or business fair? — Science fair project / Start a small online store |
| tt6 | Interests (RIASEC) | Investigative (left) vs Conventional (right) | forced choice | normal | 8–12+ | Which puzzle is more fun? — Figuring out WHY something happens / Turning messy data into a neat table |
| tt7 | Interests (RIASEC) | Artistic (left) vs Enterprising (right) | forced choice | normal | 8–12+ | Your YouTube channel would be about… — Art, design or film / Business ideas and pitching |
| tt8 | Interests (RIASEC) | Artistic (left) vs Conventional (right) | forced choice | normal | 8–12+ | Pick a task for today — Write a story, poem or song / Plan an event with a perfect checklist |
| tt9 | Interests (RIASEC) | Social (left) vs Enterprising (right) | forced choice | normal | 8–12+ | Group project. You'd rather… — Make sure everyone is included / Lead it and present it |
| v1 | Aptitude | Verbal (b=-1.5) | MCQ, 45 s, right/wrong | normal | 8–12+ | What is the opposite of 'ancient'? |
| v2 | Aptitude | Verbal (b=-0.8) | MCQ, 45 s, right/wrong | normal | 8–12+ | Doctor is to hospital as teacher is to… |
| v3 | Aptitude | Verbal (b=-0.2) | MCQ, 45 s, right/wrong | normal | 8–12+ | Which word does NOT belong? |
| v4 | Aptitude | Verbal (b=0.4) | MCQ, 45 s, right/wrong | normal | 8–12+ | "She was adamant about joining." Adamant means… |
| v5 | Aptitude | Verbal (b=1) | MCQ, 45 s, right/wrong | normal | 8–12+ | Which sentence is grammatically correct? |
| v6 | Aptitude | Verbal (b=1.6) | MCQ, 45 s, right/wrong | normal | 8–12+ | Temporary is to permanent as ____ is to wordy. |
| n1 | Aptitude | Numerical (b=-1.5) | MCQ, 45 s, right/wrong | normal | 8–12+ | One pen costs ₹50. How much do 6 pens cost? |
| n2 | Aptitude | Numerical (b=-0.8) | MCQ, 45 s, right/wrong | normal | 8–12+ | A ₹800 jacket is on 25% off. What do you pay? |
| n3 | Aptitude | Numerical (b=-0.2) | MCQ, 45 s, right/wrong | normal | 8–12+ | A train covers 180 km in 3 hours. How far does it go in 5 hours at the same speed? |
| n4 | Aptitude | Numerical (b=0.4) | MCQ, 45 s, right/wrong | normal | 8–12+ | Riya ate 3/8 of a pizza and Aman ate 1/4. How much is left? |
| n5 | Aptitude | Numerical (b=1) | MCQ, 45 s, right/wrong | normal | 8–12+ | A price goes up 20%, then down 20%. Overall, the price is… |
| n6 | Aptitude | Numerical (b=1.6) | MCQ, 45 s, right/wrong | normal | 8–12+ | The average of 5 numbers is 18. One is removed and the average of the rest is 16. Which number was removed? |
| s1 | Aptitude | Spatial (b=-1.5) | MCQ, 45 s, right/wrong | normal | 8–12+ | What comes next in the pattern? |
| s2 | Aptitude | Spatial (b=-0.8) | MCQ, 45 s, right/wrong | normal | 8–12+ | How many squares can you find in this figure? |
| s3 | Aptitude | Spatial (b=-0.2) | MCQ, 45 s, right/wrong | normal | 8–12+ | Which one is the letter R turned a quarter-turn clockwise? |
| s4 | Aptitude | Spatial (b=0.4) | MCQ, 45 s, right/wrong | normal | 8–12+ | Three of these are the same shape, just turned. Which one is different? |
| s5 | Aptitude | Spatial (b=1) | MCQ, 45 s, right/wrong | normal | 8–12+ | Which is the mirror image of the word (mirror on the right)? |
| s6 | Aptitude | Spatial (b=1.6) | MCQ, 45 s, right/wrong | normal | 8–12+ | How many squares of any size are in this 3×3 grid? |
| l1 | Aptitude | Logical (b=-1.5) | MCQ, 45 s, right/wrong | normal | 8–12+ | What comes next? 3, 6, 9, 12, … |
| l2 | Aptitude | Logical (b=-0.8) | MCQ, 45 s, right/wrong | normal | 8–12+ | What comes next? 2, 6, 12, 20, 30, … |
| l3 | Aptitude | Logical (b=-0.2) | MCQ, 45 s, right/wrong | normal | 8–12+ | If CAT is written as 3-1-20, how is DOG written? |
| l4 | Aptitude | Logical (b=0.4) | MCQ, 45 s, right/wrong | normal | 8–12+ | All Bloops are Razzies. All Razzies are Lazzies. So all Bloops are Lazzies. This is… |
| l5 | Aptitude | Logical (b=1) | MCQ, 45 s, right/wrong | normal | 8–12+ | Asha is Bilal's sister. Chitra is Bilal's mother. Dev is Chitra's father. How is Asha related to Dev? |
| l6 | Aptitude | Logical (b=1.6) | MCQ, 45 s, right/wrong | normal | 8–12+ | All roses are flowers. Some flowers fade quickly. Which MUST be true? |
| memory | Aptitude | Working memory (blends into Spatial 30%) | sequence span game | normal | 8–12+ | Memory Vault |
| tower | Aptitude | Planning (blends into Logical 30%) | Tower of Hanoi-style puzzle | normal | 8–12+ | The Tower |
| p1 | Personality (Big Five) | Openness · consistency pair | 3-option scenario | normal | 8–12+ | Your school launches a brand-new elective nobody has tried yet. |
| p2 | Personality (Big Five) | Conscientiousness · consistency pair | 3-option scenario | normal | 8–12+ | A big project is due in two weeks. |
| p3 | Personality (Big Five) | Extraversion · consistency pair | 3-option scenario | normal | 8–12+ | It's Friday night and you're free. |
| p4 | Personality (Big Five) | Agreeableness | 3-option scenario | normal | 8–12+ | A teammate's mistake just cost your team the match. |
| p5 | Personality (Big Five) | Emotional stability | 3-option scenario | normal | 8–12+ | Your marks are lower than you expected. |
| p6 | Personality (Big Five) | Openness · consistency pair | 3-option scenario | reverse (options listed low→high) | 8–12+ | Your teacher says: no textbook this week, learn the topic any way you like. |
| p7 | Personality (Big Five) | Conscientiousness · consistency pair | 3-option scenario | reverse (options listed low→high) | 8–12+ | Be honest. Your study desk right now looks like… |
| p8 | Personality (Big Five) | Extraversion · consistency pair | 3-option scenario | reverse (options listed low→high) | 8–12+ | First day at a brand-new school. |
| p9 | Personality (Big Five) | Agreeableness | 3-option scenario | reverse (options listed low→high) | 8–12+ | A friend asks for your notes the night before an exam you also need them for. |
| p10 | Personality (Big Five) | Emotional stability | 3-option scenario | reverse (options listed low→high) | 8–12+ | It's the night before a big exam. |
| p11 | Personality (Big Five) | Openness | 3-option scenario | normal | 8–12+ | Weekend food plan? |
| p12 | Personality (Big Five) | Conscientiousness | 3-option scenario | normal | 8–12+ | Group project: someone has to make the to-do list and track it. |
| p13 | Personality (Big Five) | Extraversion | 3-option scenario | normal | 8–12+ | The teacher asks for a volunteer to present to the whole school. |
| p14 | Personality (Big Five) | Agreeableness | 3-option scenario | normal | 8–12+ | Two of your friends are arguing loudly. |
| p15 | Personality (Big Five) | Emotional stability | 3-option scenario | normal | 8–12+ | Your plans suddenly change at the last minute. |
| l1 (learning) | Learning style (not in career match) | theory ↔ hands-on | 2-option | normal | 8–12+ | You want to learn how bicycle gears work. You'd rather… |
| l2 (learning) | Learning style (not in career match) | solo ↔ group | 2-option | normal | 8–12+ | Studying for a tough test, you'd rather… |
| l3 (learning) | Learning style (not in career match) | theory ↔ hands-on | 2-option | normal | 8–12+ | You get a brand-new app. First you… |
| l4 (learning) | Learning style (not in career match) | solo ↔ group | 2-option | normal | 8–12+ | For a science project, you'd pick… |
| l5 (learning) | Learning style (not in career match) | theory ↔ hands-on | 2-option | normal | 8–12+ | You understand a maths topic best when… |
| l6 (learning) | Learning style (not in career match) | solo ↔ group | 2-option | normal | 8–12+ | Stuck on homework at 10pm, you… |
| lesson | Learning style | format choice + recall | behavioural | normal | 8–12+ | Lever micro-lesson |
| value:wealth | Work values | Earning a lot of money | 3-bucket sort + top-3 rank | normal | 8–12+ | Earning a lot of money |
| value:security | Work values | A safe, stable job | 3-bucket sort + top-3 rank | normal | 8–12+ | A safe, stable job |
| value:creativity | Work values | Creating new things | 3-bucket sort + top-3 rank | normal | 8–12+ | Creating new things |
| value:helping | Work values | Helping people | 3-bucket sort + top-3 rank | normal | 8–12+ | Helping people |
| value:leadership | Work values | Leading people | 3-bucket sort + top-3 rank | normal | 8–12+ | Leading people |
| value:independence | Work values | Being my own boss | 3-bucket sort + top-3 rank | normal | 8–12+ | Being my own boss |
| value:recognition | Work values | Being known and respected | 3-bucket sort + top-3 rank | normal | 8–12+ | Being known and respected |
| value:balance | Work values | Time for family and fun | 3-bucket sort + top-3 rank | normal | 8–12+ | Time for family and fun |
| value:adventure | Work values | Travel and adventure | 3-bucket sort + top-3 rank | normal | 8–12+ | Travel and adventure |
| value:mastery | Work values | Becoming an expert in something | 3-bucket sort + top-3 rank | normal | 8–12+ | Becoming an expert in something |
| r1 | Work values (risk) | risk appetite | slider | normal | 8–12+ | risk slider r1 |
| r2 | Work values (risk) | risk appetite | slider | normal | 8–12+ | risk slider r2 |
| r3 | Work values (risk) | risk appetite | slider | normal | 8–12+ | risk slider r3 |
| alloc | Work values (risk) | risk appetite | ₹50L allocation | normal | 8–12+ | Investment split |
| workday | Work values (environment) | workspace / team / pace | pick 1 each | normal | 8–12+ | Ideal workday |
| concern | Career readiness (not in career match) | concern | Yes/Sometimes/Not yet | normal | 8–12+ | I think about what my future work could look like |
| control | Career readiness (not in career match) | control | Yes/Sometimes/Not yet | normal | 8–12+ | I feel the decision about my career is mine to make |
| curiosity | Career readiness (not in career match) | curiosity | Yes/Sometimes/Not yet | normal | 8–12+ | I look up or ask about different careers |
| confidence | Career readiness (not in career match) | confidence | Yes/Sometimes/Not yet | normal | 8–12+ | I believe I can learn what my dream career needs |


## 3. Coverage (target ≥ 6 per sub-trait)

| Layer | Sub-trait | Items now | Target met? |
|---|---|---|---|
| Interests | each of R, I, A, S, E, C | 4 each (top-2 card + 3 pairs) | ❌ |
| Interests | within-stream contrasts (R vs I, E vs C, A vs S) | 0 | ❌ — the test cannot tell Engineering (R) from Research (I), or Sales (E) from Accounts (C), except through the top-2 card |
| Aptitude | Verbal, Numerical, Spatial, Logical | bank of 6, **3 answered** each | ❌ |
| Aptitude | Working memory, Planning | 1 game each (blended 30% into Spatial / Logical) | n/a (task score) |
| Personality | O, C, E, A, ES | 3 each | ❌ |
| Personality | reverse-keyed consistency pairs | O, C, E only | ❌ A and ES have none |
| Values | 10 values (covers money, stability, creativity, helping, prestige=recognition, independence, work-life balance + leadership, adventure, mastery) | 1 sort + rank each | ✅ (card sort is the standard format) |
| Quality checks | attention checks | 0 | ❌ |
| Quality checks | per-answer speed flag | none (only median of all times < 1.1 s) | ❌ |
| Age bands | Class 5–7 | not offered (Class 8 is the lowest) | ❌ |

## 4. Weak questions

| Item | Problem | Suggested fix (not applied until approved) |
|---|---|---|
| tt2 "Build and launch satellites" vs "Help people with their mental health" | Both are job titles a Class 8 student may not picture; satellite option is also very "prestige" | Keep; add simpler wording for Class 5–7 |
| p4 middle option "Point it out firmly so it doesn't happen again" | Scored 0 (middle) but reads as a reasonable, even mature, answer; double-barrelled with honesty | Keep score, flag for counsellor review |
| p5 / p10 / p15 trait named "N" | Code calls it N (neuroticism) but +1 means *calm*. Correct maths, confusing name | Rename to ES (emotional stability) in the new engine |
| p11 food plan | Measures food adventurousness more than openness to ideas; weakest O item on face validity | Keep, check item–total correlation once n ≥ 300 |
| v5 grammar item | "Neither of the boys has finished" is board-dependent (ICSE students do better) | Keep, watch for board bias once `board` is collected |
| tt-pairs, all | Left/right side is fixed: R, I always on the left; E, C always on the right | Randomise side per student (display only, wording unchanged) |
| l1–l6 learning items | Same ids as logic puzzles l1–l6 | Renamed internally to ls1–ls6 (answers stored in separate maps, so no data was mixed) |

No item was deleted or reworded in this branch.

## 5. Bugs and measured problems in the current scoring

Simulated with the live code, 3,000 random tappers (seeded, reproducible: `tools/audit-sim.js`).

1. **Random tapping is rated "High" confidence.** 2,954 of 3,000 random tappers (98.5%) got validity "High". The checks only look at median speed, all-same-side, and 3 personality pairs.
2. **Empty test still produces a report.** A student with no answers gets top-3 careers at 38% and validity "High".
3. **Missing section crashes the report.** `computeReport` throws if `interest` is missing (`validity()` reads `st.interest[...]`).
4. **Business-minded students get flagged as careless.** A student choosing Enterprising/Conventional every time it is offered ends up on the right side 9/9 times → "side" flag, validity 80. Cause: E and C are only ever on the right.
5. **Hub careers.** Among random tappers, "Registered Nurse" was #1 for 215/3,000 (7.2%), 2.4× the 1-in-72 expected. Hub careers come from profile shape, not the student.
6. **Top matches are hard to separate.** Median gap between career #1 and #10 is 7 points (n = 500); 10% of students have a gap ≤ 3. Small answer changes reorder the top 3.
7. **Aptitude is noisy.** With 3 items per domain the ability standard error is 0.83–0.85 logits (reliability ≈ 0.42). A student who gets every puzzle wrong still scores 24–29 (prior pulls towards grade level).
8. **Dead checks.** The straight-lining check and `interestReliability()` both read `INTEREST_ITEMS`, which has been empty since v2, so they never run.
9. **Favourite subjects are ignored in career matching** (used only in stream fit).
10. **Fragile career↔profile link.** The first 45 careers get their profile by array position (`PROFILE_TABLE[i]`). Re-ordering `CAREERS_RAW` would silently give careers the wrong profile. (Checked: all 72 currently line up.)
11. **Tie-breaks favour one side.** RIASEC ties break R→C order and stream ties break Science→Commerce→Arts.
12. **Runtime LLM call.** `aiSummary()` calls `window.claude.use("sample")` when available (only inside claude.ai, never on Vercel). Rule 1 forbids runtime LLM calls, so the new engine uses the template summary only.
13. **Affinity % has no "how we calculated this" on every number.** Some bars show parts; the main % on career cards does not.

What works and is kept: deterministic output (same input → same output, checked), Rasch EAP with grade priors, skip ≠ wrong, centred-cosine interest fit, norms gate (no population comparison until n ≥ 500 per grade), privacy (no name leaves the device).


## 6. What was changed (approved by TastED, 20 Dec 2026)
All question changes sit behind one switch, `DNA_QUESTION_CHANGES` in `index.html`; `false` restores the exact old questions (tested in `tests/switch.test.ts`).

| Change | Why |
|---|---|
| Added "10th pass" to the class picker (grade 10.5, expected level 0.2) | 10th-pass and 12th-pass students should get different puzzle difficulty |
| 8 harder puzzles (v7, v8, n7, n8, s7, s8, l7, l8; b = 2.0 / 2.4) and a ±2-logit difficulty window per class | 12 pass students were capped by easy items; 12 pass never sees the easiest puzzle, Class 8 never the hardest. Still 3 puzzles per skill per student. |
| tt3, tt5, tt8: options shown in swapped order (wording unchanged) | Enterprising and Conventional were always on the right, which flagged business-minded students as careless |
| p11 "Weekend food plan?" → "A classmate shares an unusual new idea…" | the old item measured food taste, not openness to ideas |
| 3 new contrast cards tt10–tt12 (Research vs Building, Accounts vs Sales, Helping vs Creating) | no card compared types inside one stream; simulated within-stream order recovery 90.5% → 95.7% (n = 1,500) |
| Tested and declined: a 4th puzzle per skill | simulated correlation with true skill only 0.53 → 0.55 for ~3 extra minutes |
| Declined by TastED: 15 extra scenarios, attention checks, Class 5–7 band (`data/proposed_items.md`) | kept the test short |

## 7. Bug status
| # | Bug | Fix | Test |
|---|---|---|---|
| 1 | Random tapping rated High (98%) | multi-signal answer quality (`quality.ts`): 7.6% High, n = 1,500 simulated | quality.test.ts |
| 2 | Empty test → top 3 + High | minimum answers per section → Low + "too few answers" note | quality.test.ts |
| 3 | Missing section crashes report | every section null-safe | quality.test.ts |
| 4 | Business-minded students flagged careless | side flag only when it also contradicts the top-2 card; sides balanced | quality.test.ts |
| 5 | Hub careers | each layer centred on the career's average fit: most common #1 career 6.5% → 5.7% (careful), random tappers 6.3% → 7.1% (random tappers are now rated Low/Medium 92% of the time) | calibrate.ts |
| 6 | Tight #1–#10 spread | unchanged in simulation (median 8 vs 8 points); ties now shown as lower confidence instead | quality.ts `finalConfidence` |
| 7 | Noisy aptitude | correlated prior across skills: simulated r with true ability 0.62 → 0.70 | parity/calibrate |
| 8 | Dead checks | replaced by live checks on top-2 vs Swipe, scenarios, values, timings | quality.test.ts |
| 9 | Favourite subjects ignored | 20% of the interest part | math.test.ts, trace.test.ts |
| 10 | Profile linked by array position | `PROFILE_BY_NAME` | parity.test.ts |
| 11 | Biased tie-breaks | top-2 card, then answer hash (interest, stream); career-name hash (careers) | trace.test.ts |
| 12 | Runtime LLM call in the summary | removed; summary built from results | — |
| 13 | No "how we calculated this" on match % | collapsible note under each top-3 career, hover note on other % | — |

## 8. Honest limits
* Real-student accuracy (top-3 hit rate, fit ratings ≥ 4) can only be measured once students rate matches; until then every
  number above is from simulated students and describes engine behaviour, not real accuracy.
* With 13 Swipe cards, 3 puzzles per skill and 3 scenarios per trait, reliability has a ceiling: retake stability in
  simulation is ~37% same #1 career and ~47% top-3 overlap (before: 34% / 44%). 98% is reachable for maths correctness,
  data validation and traceability, not for predicting a teenager's eventual career.
* Tested and not adopted: Bradley–Terry interest scoring (no gain: rank correlation with true interests 0.871 vs 0.873),
  aptitude "strength shape" matching (made results less stable), equalising layer spread (shrank the best-measured layer).
