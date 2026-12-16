-- DRAFT: not run anywhere yet. Paste into the Supabase SQL editor when ready.

-- A batch is a recurring class group, e.g. "Evening Salsa" on Mon/Wed at 18:30.
create table batches (
  id   uuid primary key default gen_random_uuid(),  -- unique id, generated automatically
  name text not null unique,                        -- batch name; no two batches share a name
  days text[] not null,                             -- list of weekdays, e.g. {Mon,Wed}
  time time not null                                -- class start time, e.g. 18:30
);

-- A student belongs to one batch and pays per cycle of classes.
create table students (
  id                uuid primary key default gen_random_uuid(),            -- unique id, generated automatically
  name              text not null,                                         -- student's name (required)
  phone             text not null,                                         -- phone as text so leading 0s / + survive
  batch_id          uuid references batches (id) on delete set null,       -- which batch; empty if the batch is deleted
  classes_per_cycle integer not null check (classes_per_cycle > 0),        -- classes covered by one fee payment; must be 1+
  start_date        date not null default current_date                     -- when they joined; defaults to today
);

-- One row per student per day they attended.
create table attendance (
  id         uuid primary key default gen_random_uuid(),                   -- unique id, generated automatically
  student_id uuid not null references students (id) on delete cascade,    -- who attended; row vanishes if student is deleted
  date       date not null default current_date,                           -- day of the class; defaults to today
  unique (student_id, date)                                                -- can't mark the same student twice for one day
);

-- Speeds up "how many classes has this student attended?" lookups.
create index attendance_student_id_idx on attendance (student_id);

-- Turn on row-level security. With no policies added yet, the public API key
-- can read/write NOTHING. Add policies (e.g. for logged-in teachers) before
-- connecting the app.
alter table batches    enable row level security;
alter table students   enable row level security;
alter table attendance enable row level security;

-- TEMPORARY, for development only: let the app's API key read and write these
-- tables. The app has no login yet, so anyone who can reach the /api routes
-- can change data. Replace with real policies once teachers can sign in.
create policy "dev: open access" on batches    for all to anon using (true) with check (true);
create policy "dev: open access" on students   for all to anon using (true) with check (true);
create policy "dev: open access" on attendance for all to anon using (true) with check (true);

-- Let the API's "anon" role use these tables at all. Without these grants,
-- Supabase answers "permission denied for table ..." before policies are checked.
-- (The policies above then decide which rows are allowed.)
grant usage on schema public to anon;
grant select, insert, update, delete on batches, students, attendance to anon;
