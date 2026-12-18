-- For a database that already has batches / students / attendance and the
-- temporary "dev: open access" policies. Run once in the Supabase SQL Editor.

-- 1. Remember when each attendance mark was made.
alter table attendance add column if not exists created_at timestamptz not null default now();

-- 2. Payments: one row each time a student pays for a cycle.
create table if not exists payments (
  id              uuid primary key default gen_random_uuid(),
  student_id      uuid not null references students (id) on delete cascade,
  paid_at         timestamptz not null default now(),
  classes_covered integer not null check (classes_covered > 0)
);
create index if not exists payments_student_id_idx on payments (student_id, paid_at desc);
alter table payments enable row level security;

-- 3. Remove the open-to-everyone access.
drop policy if exists "dev: open access" on batches;
drop policy if exists "dev: open access" on students;
drop policy if exists "dev: open access" on attendance;
revoke all on batches, students, attendance from anon;

-- 4. Allow only signed-in users.
grant usage on schema public to authenticated;
grant select, insert, update, delete on batches, students, attendance, payments to authenticated;

drop policy if exists "signed-in users: full access" on batches;
drop policy if exists "signed-in users: full access" on students;
drop policy if exists "signed-in users: full access" on attendance;
drop policy if exists "signed-in users: full access" on payments;
create policy "signed-in users: full access" on batches    for all to authenticated using (true) with check (true);
create policy "signed-in users: full access" on students   for all to authenticated using (true) with check (true);
create policy "signed-in users: full access" on attendance for all to authenticated using (true) with check (true);
create policy "signed-in users: full access" on payments   for all to authenticated using (true) with check (true);
