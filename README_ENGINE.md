# TastED Career DNA engine

Turns a student's Career DNA answers into the report (top 3 careers, match %, stream mix, skills, confidence) with
documented formulas, at ₹0 running cost: everything runs in the browser, no paid APIs, no LLM calls.

* Source: `src/engine/*.ts` → built by `npm run engine:build` into `engine/career-dna.js` **and inlined into `index.html`**
  (between the `career-dna-engine` markers) so the report needs no extra download.
* The report layout is unchanged. `index.html` calls the engine from `computeReport()`; if the engine is missing, the
  old code still runs.
* Tests: `npm test` (75 tests). `npm run test:coverage` → 100% of statements/lines in `src/engine` (branches ~90%).

## Formulas (every number on the report)
See `REPORT_TRACE.md` for each report element → formula → answers it comes from (enforced by `tests/trace.test.ts`).

### Section scores
| Score | Formula |
|---|---|
| Interest % per RIASEC type | points ÷ (2 × chances). "Pick 2 of 6" card: each type 1 chance, 2 points if picked. Each "this or that": both types 1 chance, the picked one 2 points. 13 cards (10 original + 3 contrasts). |
| Interest code | top 3 types by %; ties → type picked on the "top 2" card first, then a hash of the student's own Swipe answers (no type or stream is always first). |
| Brain Games skill score (V, N, S, L) | Rasch (1PL) ability θ per skill, estimated jointly with a correlated normal prior (mean = the class's expected level `GRADE_MU`, SD 1.1, correlation 0.45 between skills). Score = σ(θ − class level) × 100 = chance of solving a puzzle pitched at the student's class level. Skipped / timed-out = not counted, never wrong. Spatial = 70% puzzles + 30% Memory Vault, then 85% of that + 15% Eagle Eye when Eagle Eye was played; Logic = 70% puzzles + 30% Tower. |
| Eagle Eye (Brain Games mini-game 3) | 8 odd-one-out screens, 4 s each, Rasch b = −1.8, −1.2, −0.6, −0.1, 0.3, 0.8, 1.2, 1.6. Score = 70% accuracy (Rasch EAP on answered screens vs the class's expected level) + 30% speed of correct taps (≤1.0 s full, ≥3.2 s none). Timeouts and screens interrupted by leaving the tab are not counted. No score if fewer than 4 screens answered, or 4+ wrong with a median tap under 0.6 s. Simulated effect (n = 1,500, assuming perceptual speed correlates 0.5 with visual-spatial ability): visual-spatial score vs true ability r 0.831 → 0.843. |
| Puzzle difficulty | adaptive: next puzzle = unseen one closest to the current θ, only from puzzles within ±2 logits of the class level (so 10th pass and 12 pass get different sets). 3 per skill. Item difficulties `b` are expert estimates until recalibrated (`calibrateItems`, ≥ 200 answers per item). |
| Personality trait % | mean of the 3 scenario answers (+1 / 0 / −1) → (mean + 1) / 2 × 100. "N" = calm under pressure. |
| Values | bucket (0/1/2) + rank bonus (1.5 / 1 / 0.5), ÷ 3.5. Risk style = 60% sliders + 40% investment split (unchanged). |

### Career match % (top 3, next closest, stream-card paths)
`match = (0.4·I + 0.3·A + 0.2·V + 0.1·P) × (0.92 + 0.08·workplace)` — weights in `config/weights.json`, shown on each card.
Each part is `clamp(50 + 100·layerScale·(fit − career's average fit), 0, 100)`:
* **I (interests)** = 0.8 × sim(student's centred interest %, career code vector) + 0.2 × favourite-subject overlap
  (|shared| ÷ √(|yours|·|career's|)). Career code vector = 50% TastED profile code + 50% O*NET interest code of the nearest
  occupation (3/2/1 weights for 1st/2nd/3rd letter).
* **A (puzzle skills)** = Σ need·fit ÷ Σ need, fit = 1 if score ≥ requirement (20 + 12.5·(need − 1)), else falls linearly
  to 0 over 40 points. Being above the requirement is never penalised.
* **V (values)** = 0.75 × sim(centred value scores, centred career top-3 values) + 0.25 × work-style fit (1 − distance on
  hands-on learning, risk, team size, pace, life-first; career targets are expert estimates in `careerWorkStyle`).
* **P (personality)** = sim(trait z-scores (% − 50)/25, career trait profile) where the career profile = Σ letter weight ×
  RIASEC–Big Five correlation (Barrick, Mount & Gupta 2003; see `config/riasec_bigfive.json` for which values are verified).
* sim(x, y) = (cosine + 1)/2; a flat answer pattern gives the neutral 0.5.
* **Career's average fit** = mean fit of that career over 1,000 simulated students (`config/career_norms.json`). This
  removes "hub" careers. Replace with real averages once n ≥ 300 per class band.
* Ranking ties → hash of the career name.
* Each part is moved towards 50 by `layerScale` (the layer's reliability: interests 1, puzzle skills 0.3, values 0.8,
  personality 1), because a single attempt's puzzle score is mostly noise (3 puzzles per skill).

### Which careers make the top 3 (`src/engine/top3.ts`, rules in `config/top3_rules.json`)
Careers are first scored by match % (above), then ordered in three tiers, match % order inside each tier:
1. **Main matches:** the career's main interest type (first letter of its code) is one of the student's two strongest
   interest types (plus any type tied with the 2nd), and the career is not niche.
2. Main type = the student's 3rd strongest type, or a niche career from tier 1's types.
3. Everything else.
Top 3 = the first three; "Next closest" and each stream card's "Best paths" follow the same order. Niche = the career
page's demand line says niche or very few seats (checked by `tests/top3.test.ts`), plus `manualNiche` (Translator /
Linguist, at TastED's request, 21 Dec 2026). Niche careers stay in the library and in Compare.

### Top-3 accuracy (simulated students, `npx tsx tools/accuracy.ts`)
"True top 3" = the ranking on a student's true scores (average of 24 simulated retakes). One attempt is then scored.
On 600 simulated careful students (seeds 60000+), the 21 Dec 2026 changes (top-3 rules + `layerScale` = each layer's
measured reliability: puzzle skills 0.3, values 0.8) moved: #1 career inside the true top 3 62% → 76%; share of the true
top 3 recovered 48% → 59%; same top 3 on a retake 48% → 54%; top-3 careers from the student's true two strongest
interest types 77% → 88%. Noisy answers: 53% → 65%, 41% → 51%, 41% → 43%, 72% → 81%. These describe measurement
on synthetic answers; real accuracy needs real outcomes (learning loop below).

### Confidence (High / Medium / Low)
`100 − penalties` (rules in `config/quality.json`); High ≥ 75, Medium ≥ 50. Too few answers in any section → Low.
Penalties: Swipe answers that contradict the student's own "top 2" picks (up to 45), personality answers scattered within a
trait + opposite answers on paired scenarios (up to 25, +6 per contradiction, +3 per soft pair), near-chance fast Brain
Games (20), share of answers under 1.1 s (up to 30), same side on every Swipe card *and* inconsistent with the top-2 card
(15), all values in one pile (15), very even interests (10). If #1 and #4 careers are within 2 points, High → Medium.

## Data sources
| File | What | Source / confidence |
|---|---|---|
| `data/careers.json` | 155 careers (72 on the site, used for matching; 83 more for the future) | RIASEC: TastED profiles (expert) + O*NET interest codes for 149 (onetonline.org, O*NET 30, CC BY 4.0, retrieved 20 Dec 2026). Aptitude needs, values, work style: expert estimates. Entry salary: TastED's own figures for the 72; expert estimates for the 83. Mid/senior salary: expert estimate (×2.2, ×4). |
| `data/career_mapping.csv` | career → O*NET occupation, interest code, first-letter agreement | 113 of 149 first letters agree; disagreements listed |
| `data/question_bank.json` | every live item with layer, sub-trait, direction, scoring key | from `index.html` |
| `data/simulation_report.json` | before/after on simulated students | `tools/calibrate.ts` |

## Learning loop (switched off until TastED sets up the database)
1. Browser queues events locally (`src/engine/feedback.ts`): report view, "Does this career fit you?" (1–5), career page
   opens, Compare clicks, taste tests finished. Taste-test **scores are never read** by Career DNA.
2. Upload only via `POST /api/submit` (Vercel function) when `window.TASTED_DATA.enabled` is true **and** consent is
   recorded (parent consent for under-18 / unknown age). The function rejects anything that looks like an email/phone.
3. Database: `supabase/schema.sql` (RLS on, browser cannot read; `ml_export` view = consented, usable rows only).
4. Stage A (< 1,000 labelled students): Bayesian update of career interest vectors and MAP layer weights
   (`src/engine/learn.ts`). Stage B (≥ 1,000): `ml/train.ipynb` logistic regression + LightGBM. Stage C (≥ 10,000):
   "students like you" co-occurrence (notebook section 8). New weights go live only through a reviewed pull request and
   only if they beat the current model on the held-out test set (`promote()`), 70/15/15 split stratified by class and stream.
5. Weekly job `.github/workflows/career-dna-retrain.yml` (skips until secrets exist); `/admin/model-health.html` shows
   metrics with n or "not enough data yet (n = X)".

## Setup when ready
1. Create a free Supabase project, run `supabase/schema.sql`.
2. In Vercel → project `tasted` → Environment Variables: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`, `ADMIN_PASSCODE`.
3. In GitHub → Settings → Secrets: `SUPABASE_URL`, `SUPABASE_SERVICE_KEY`.
4. Add a consent step, then set `window.TASTED_DATA.enabled = true` in `index.html`.

## Rollback
* Old questions: set `DNA_QUESTION_CHANGES = false` in `index.html` (exact pre-December questions; tested).
* Old scoring: delete the inlined engine block (between the markers) → `computeReport` falls back to the old code.
* Whole site: Vercel → Deployments → promote the previous production deployment, or `git revert` the merge commit.
