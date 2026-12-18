-- Run once in the Supabase SQL Editor, after 002.
-- Gives each student a "current fee cycle": when it started, and how many
-- classes they had already done at that point (for students moved over from paper).

alter table students add column if not exists cycle_started_at timestamptz not null default now();
alter table students add column if not exists cycle_opening_classes integer not null default 0;

-- Existing students: the cycle started at their last payment, or at the very
-- beginning if they never paid, so every class already marked still counts.
update students s
set cycle_started_at = coalesce(
  (select max(p.paid_at) from payments p where p.student_id = s.id),
  'epoch'::timestamptz
);
