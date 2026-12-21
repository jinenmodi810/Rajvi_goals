-- Rajvi's Psychology Master's Tracker – Supabase schema
-- Run this whole file once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- Then run seed.sql. Then add the two allowed emails at the bottom of this file (or in Table Editor).

create table if not exists allowed_users (
  email text primary key
);

create table if not exists programs (
  id bigint generated always as identity primary key,
  college text not null,
  name text not null,
  degree text, track text, length text,
  deadline_text text, deadline date,
  ielts text, toefl text, other_tests text, gre text, visa text, licensure text,
  notes text, url text,
  tuition_total numeric, years numeric, tuition_basis text, app_fee text,
  scholarship text, spring2028 text, chance text, fit text,
  stem text, stem_note text, criteria text, email text, other_contacts text,
  brochures jsonb default '[]'::jsonb
);

create table if not exists applications (
  id bigint generated always as identity primary key,
  program_id bigint references programs(id) on delete cascade unique,
  status text default 'Not started',
  applied_on date,
  sop_done boolean default false,
  lors_received int default 0,
  transcripts_sent boolean default false,
  ielts_sent boolean default false,
  fee_paid numeric,
  decision text,
  scholarship_amount numeric,
  notes text,
  updated_at timestamptz default now()
);

create table if not exists emails (
  id bigint generated always as identity primary key,
  program_id bigint references programs(id) on delete set null,
  to_address text,
  subject text,
  sent_on date,
  reply_received boolean default false,
  reply_on date,
  summary text,
  follow_up_on date,
  created_at timestamptz default now()
);

create table if not exists documents (
  id bigint generated always as identity primary key,
  name text not null,
  status text default 'Not started',
  location_link text,   -- link to where the file is kept (e.g. private Google Drive). Do NOT upload ID/financial files here.
  notes text,
  due date
);

create table if not exists ielts_scores (
  id bigint generated always as identity primary key,
  test_date date,
  kind text default 'Mock',
  listening numeric, reading numeric, writing numeric, speaking numeric, overall numeric,
  notes text
);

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

create table if not exists files (
  id bigint generated always as identity primary key,
  document_id bigint references documents(id) on delete set null,
  name text not null,
  mime_type text,
  size_bytes bigint,
  drive_file_id text,
  drive_url text,
  folder text,
  uploaded_by text,
  uploaded_at timestamptz default now(),
  notes text
);

create table if not exists tasks (
  id bigint generated always as identity primary key,
  due date,
  track text,
  title text not null,
  done boolean default false
);

-- Row Level Security: only signed-in users whose email is in allowed_users can read or change anything.
create or replace function is_allowed() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from allowed_users where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

do $$
declare t text;
begin
  foreach t in array array['programs','applications','emails','documents','ielts_scores','ielts_logs','tasks','files'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists "allowed users" on %I', t);
    execute format('create policy "allowed users" on %I for all to authenticated using (is_allowed()) with check (is_allowed())', t);
  end loop;
end $$;

alter table allowed_users enable row level security;  -- no policies: not readable from the website

-- >>> EDIT THESE TWO LINES with your real email and Rajvi's email, then run them <<<
-- insert into allowed_users (email) values ('you@example.com');
-- insert into allowed_users (email) values ('rajvi@example.com');
