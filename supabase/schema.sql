-- Full schema for a FRESH Supabase project. Paste into the SQL Editor and run once.
-- If you already ran an earlier version, run the files in supabase/migrations/ in order instead (002, then 003).

-- A batch is a recurring class group, e.g. "Evening Salsa" on Mon/Wed at 18:30.
create table batches (
  id   uuid primary key default gen_random_uuid(),
  name text not null unique,
  days text[] not null,   -- e.g. {Mon,Wed}
  time time not null      -- class start time
);

-- A student belongs to one batch and pays per cycle of classes.
create table students (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  phone             text not null,
  batch_id          uuid references batches (id) on delete set null,
  classes_per_cycle integer not null check (classes_per_cycle > 0),  -- 4 = one month, 8 = two months
  start_date        date not null default current_date,
  -- The current fee cycle. Classes marked after cycle_started_at, plus cycle_opening_classes
  -- (classes already done when the student was added or the count was corrected), make the counter.
  cycle_started_at       timestamptz not null default now(),
  cycle_opening_classes  integer not null default 0
);

-- One row per student per day they attended.
create table attendance (
  id         uuid primary key default gen_random_uuid(),
  student_id uuid not null references students (id) on delete cascade,
  date       date not null default current_date,
  created_at timestamptz not null default now(),  -- when it was marked; used to count classes since the last payment
  unique (student_id, date)
);
create index attendance_student_id_idx on attendance (student_id);

-- One row each time a student pays for a cycle. Marking paid starts the counter again.
create table payments (
  id              uuid primary key default gen_random_uuid(),
  student_id      uuid not null references students (id) on delete cascade,
  paid_at         timestamptz not null default now(),
  classes_covered integer not null check (classes_covered > 0)
);
create index payments_student_id_idx on payments (student_id, paid_at desc);

-- Lock everything down: only signed-in users can touch the data.
-- Public sign-up must be switched OFF in Supabase (Authentication settings), so
-- "signed in" means "an account you invited". Every signed-in user is an admin.
alter table batches    enable row level security;
alter table students   enable row level security;
alter table attendance enable row level security;
alter table payments   enable row level security;

grant usage on schema public to authenticated;
grant select, insert, update, delete on batches, students, attendance, payments to authenticated;

create policy "signed-in users: full access" on batches    for all to authenticated using (true) with check (true);
create policy "signed-in users: full access" on students   for all to authenticated using (true) with check (true);
create policy "signed-in users: full access" on attendance for all to authenticated using (true) with check (true);
create policy "signed-in users: full access" on payments   for all to authenticated using (true) with check (true);
