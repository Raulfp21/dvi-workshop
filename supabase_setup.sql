-- Forensic DVI Workshop: Supabase setup
-- Run once in Supabase Dashboard > SQL Editor > New query > Run.

-- 1. Live workshop submissions (one row per student per table slot)
create table if not exists public.dvi_submissions (
  id             text primary key,            -- S{session}_ST{station}_{group}_{roll or device id}
  session        integer not null,
  room           integer,
  station        integer not null,
  subgroup       text    not null,
  student_name   text default '',
  roll           text default '',
  stream         text default '',
  charted_count  integer default 0,
  pink_pct       numeric default 0,
  dna_tooth      text default '',
  am_choice      text default '',
  dvi_done       boolean default false,
  dvi_score      numeric default 0,
  mixed_age      text default '',
  adult_age      text default '',
  faculty_signed boolean default false,
  state_json     jsonb,
  updated_at     timestamptz default now()
);
create index if not exists dvi_submissions_slot_idx
  on public.dvi_submissions (session, station, subgroup, updated_at desc);

-- 2. Practice-mode progress (one row per student)
create table if not exists public.dvi_practice (
  id              text primary key,           -- roll number or device id
  student_name    text default '',
  roll            text default '',
  stream          text default '',
  completed_count integer default 0,
  total_steps     integer default 8,
  completed_steps text default '',
  last_step       text default 'learn',
  updated_at      timestamptz default now()
);

-- 3. Row Level Security: the browser uses the public (anon) role.
--    Upsert needs select + insert + update. There is deliberately NO delete policy.
alter table public.dvi_submissions enable row level security;
alter table public.dvi_practice    enable row level security;

drop policy if exists "dvi_submissions anon select" on public.dvi_submissions;
drop policy if exists "dvi_submissions anon insert" on public.dvi_submissions;
drop policy if exists "dvi_submissions anon update" on public.dvi_submissions;
create policy "dvi_submissions anon select" on public.dvi_submissions for select to anon using (true);
create policy "dvi_submissions anon insert" on public.dvi_submissions for insert to anon with check (true);
create policy "dvi_submissions anon update" on public.dvi_submissions for update to anon using (true) with check (true);

drop policy if exists "dvi_practice anon select" on public.dvi_practice;
drop policy if exists "dvi_practice anon insert" on public.dvi_practice;
drop policy if exists "dvi_practice anon update" on public.dvi_practice;
create policy "dvi_practice anon select" on public.dvi_practice for select to anon using (true);
create policy "dvi_practice anon insert" on public.dvi_practice for insert to anon with check (true);
create policy "dvi_practice anon update" on public.dvi_practice for update to anon using (true) with check (true);

grant usage on schema public to anon;
grant select, insert, update on public.dvi_submissions to anon;
grant select, insert, update on public.dvi_practice    to anon;

-- 4. Lets supabase-test.html clean up its own test row (this one row only; nothing else can be deleted)
drop policy if exists "dvi_practice anon delete test row" on public.dvi_practice;
create policy "dvi_practice anon delete test row" on public.dvi_practice for delete to anon using (id = '_connection_test');
grant delete on public.dvi_practice to anon;
