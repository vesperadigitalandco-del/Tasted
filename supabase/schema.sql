-- TastED Career DNA learning loop: Supabase (free tier) schema.
-- Privacy (DPDP Act 2023; students are minors): no names, phones, emails or schools. Students are an anonymous random id.
-- Consent records live in their own table that the ML export never joins. Browser uses the public anon key, which can
-- INSERT only (Row Level Security); nobody can read rows with that key. Admin reads go through the aggregate views below,
-- using a signed-in admin (Supabase Auth, allow-listed email) or the service key inside GitHub Actions.

create table if not exists students (
  anon_id     uuid primary key,
  class_band  text not null check (class_band in ('8','9','10','10.5','11','12','13')),
  board       text,                      -- cbse / icse / state, optional
  city_tier   text check (city_tier in ('1','2','3') or city_tier is null),
  created_at  timestamptz not null default now()
);

-- Consent is stored apart from everything else and never exported for training.
create table if not exists consent (
  anon_id         uuid primary key references students(anon_id) on delete cascade,
  consent_given   boolean not null,
  parent_consent  boolean not null default false,   -- required when under18 is true or unknown
  under18         boolean,                          -- null = unknown, treated as a minor
  consent_version text not null,
  consented_at    timestamptz not null default now()
);

create table if not exists responses (           -- one row per finished Career DNA attempt (answers only, no name)
  id            bigserial primary key,
  anon_id       uuid not null references students(anon_id) on delete cascade,
  attempt_no    int not null default 1,
  answers       jsonb not null,                    -- interest / aptitude (choice + ms) / personality / learning / values / readiness
  times_ms      int[] not null default '{}',
  quality_band  text check (quality_band in ('High','Medium','Low')),
  quality_score int,
  exclude_from_training boolean not null default false,
  created_at    timestamptz not null default now()
);

create table if not exists scores (              -- what the engine showed the student
  response_id   bigint primary key references responses(id) on delete cascade,
  model_version text not null,
  interest_pct  jsonb not null,
  aptitude      jsonb not null,
  personality   jsonb not null,
  values_norm   jsonb not null,
  top3          text[] not null,
  top3_pct      int[] not null,
  careers       jsonb not null                     -- all 72 careers: name, pct, parts
);

create table if not exists model_versions (
  version     text primary key,
  weights     jsonb not null,
  metrics     jsonb not null,                       -- held-out test metrics with n
  promoted_at timestamptz,
  created_at  timestamptz not null default now()
);

create table if not exists feedback (            -- "Does this career fit you?" (1-5) and check-in answers
  id            bigserial primary key,
  anon_id       uuid not null references students(anon_id) on delete cascade,
  career        text not null,
  rating        smallint check (rating between 1 and 5),
  rank          smallint,
  kind          text not null default 'fit_rating' check (kind in ('fit_rating','checkin_30','checkin_90','retake')),
  chosen        boolean,                           -- check-in: is this the career/stream they picked?
  model_version text,
  created_at    timestamptz not null default now()
);

create table if not exists events (              -- behaviour signals queued by src/engine/feedback.ts
  id            bigserial primary key,
  anon_id       uuid not null,
  type          text not null check (type in ('report_view','fit_rating','career_open','compare_open','taste_test_done','checkin_choice')),
  career        text, rating smallint, rank smallint, value text, model_version text,
  created_at    timestamptz not null default now()
);

-- Row Level Security: anon key may insert, never read, update or delete.
alter table students enable row level security;   alter table consent enable row level security;
alter table responses enable row level security;  alter table scores enable row level security;
alter table feedback enable row level security;   alter table events enable row level security;
alter table model_versions enable row level security;
create policy anon_insert_students  on students  for insert to anon with check (true);
create policy anon_insert_consent   on consent   for insert to anon with check (consent_given and (parent_consent or under18 = false));
create policy anon_insert_responses on responses for insert to anon with check (exists (select 1 from consent c where c.anon_id = responses.anon_id and c.consent_given));
create policy anon_insert_scores    on scores    for insert to anon with check (true);
create policy anon_insert_feedback  on feedback  for insert to anon with check (exists (select 1 from consent c where c.anon_id = feedback.anon_id and c.consent_given));
create policy anon_insert_events    on events    for insert to anon with check (exists (select 1 from consent c where c.anon_id = events.anon_id and c.consent_given));

-- Training export: consented, non-excluded attempts only. Never joins the consent table's details beyond the yes/no.
create or replace view ml_export as
select r.anon_id, s.class_band, s.board, s.city_tier, r.answers, r.times_ms, r.quality_band, sc.model_version, sc.top3, sc.careers,
       (select jsonb_agg(jsonb_build_object('career', f.career, 'rating', f.rating, 'kind', f.kind, 'chosen', f.chosen)) from feedback f where f.anon_id = r.anon_id) as feedback,
       (select jsonb_agg(jsonb_build_object('type', e.type, 'career', e.career, 'value', e.value)) from events e where e.anon_id = r.anon_id) as events
from responses r join students s using (anon_id)
join scores sc on sc.response_id = r.id
where not r.exclude_from_training and exists (select 1 from consent c where c.anon_id = r.anon_id and c.consent_given);

-- Aggregates for /admin/model-health (counts only, no rows about a single student).
create or replace view health_counts as
select (select count(*) from responses) as n_attempts,
       (select count(*) from responses where not exclude_from_training) as n_usable,
       (select count(*) from feedback where kind = 'fit_rating') as n_ratings,
       (select count(*) filter (where rating >= 4) from feedback where kind = 'fit_rating') as n_ratings_4plus,
       (select count(*) from feedback where kind in ('checkin_30','checkin_90') and chosen is not null) as n_checkins;
