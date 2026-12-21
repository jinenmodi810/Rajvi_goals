-- Adds the IELTS daily class log table. Safe to run more than once.
-- Supabase: SQL Editor -> New query -> paste -> Run.

create table if not exists ielts_logs (
  id bigint generated always as identity primary key,
  log_date date not null default current_date,
  section text not null,          -- Listening, Reading, Writing, Speaking, Vocabulary, Grammar, Full mock
  kind text default 'Class',      -- Class, Self-study, Mock test, Tutor
  activity text,                  -- what was done
  minutes int,
  score text,                     -- optional, e.g. 6.5 or 28/40
  homework text,
  notes text,
  created_at timestamptz default now()
);
create index if not exists ielts_logs_date on ielts_logs (log_date);

alter table ielts_logs enable row level security;
drop policy if exists "allowed users" on ielts_logs;
create policy "allowed users" on ielts_logs for all to authenticated using (is_allowed()) with check (is_allowed());

-- Scores: allow saving only some sections (e.g. just Speaking).
alter table ielts_scores alter column overall drop not null;

select 'ielts_logs ready' as status;
