"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { api, post } from "@/lib/api";
import { todayShort } from "@/lib/dates";
import Reminder from "@/components/Reminder";
import type { Batch, Student } from "@/lib/types";

type Data = { batches: Batch[]; students: Student[] };

function Step({ n, done, active, title, text, href, cta }: {
  n: number; done: boolean; active: boolean; title: string; text: string; href: string; cta: string;
}) {
  return (
    <li className={`card flex flex-col gap-3 ${active ? "border-[var(--accent)]" : ""} ${!done && !active ? "opacity-60" : ""}`}>
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
            done ? "bg-[var(--ok-soft)] text-[var(--ok)]" : "bg-[var(--accent-soft)] text-[var(--accent)]"
          }`}
        >
          {done ? "✓" : n}
        </span>
        <div>
          <h3 className="font-bold">{title}{done && <span className="sr-only"> (done)</span>}</h3>
          <p className="hint">{text}</p>
        </div>
      </div>
      {active && <Link href={href} className="btn btn-primary">{cta}</Link>}
    </li>
  );
}

export default function Home() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");

  const fetchData = useCallback(async (): Promise<Data> => {
    const [batches, students] = await Promise.all([
      api<Batch[]>("/api/batches"),
      api<Student[]>("/api/students"),
    ]);
    return { batches, students };
  }, []);

  useEffect(() => {
    fetchData().then(setData).catch((e) => setError(e.message));
  }, [fetchData]);

  async function markPaid(id: string) {
    setError("");
    try {
      await post("/api/payments", { studentId: id });
      setData(await fetchData());
    } catch (e) {
      setError((e as Error).message);
    }
  }

  if (error && !data) return <p role="alert" className="error">{error}</p>;
  if (!data) return <p className="hint">Loading…</p>;

  const { batches, students } = data;
  const hasBatch = batches.length > 0;
  const hasStudent = students.length > 0;

  // First visit: a short guided start.
  if (!hasBatch || !hasStudent) {
    return (
      <div className="flex flex-col gap-5">
        <div>
          <h1 className="text-2xl font-bold">Welcome 👋</h1>
          <p className="text-[var(--muted)]">Three quick steps and you are ready to teach.</p>
        </div>
        <ol className="flex flex-col gap-3">
          <Step n={1} done={hasBatch} active={!hasBatch} title="Create your first batch"
            text="A batch is a class group, like “Evening Salsa” on Mon and Wed at 6:30 pm."
            href="/batches/new" cta="Create a batch" />
          <Step n={2} done={hasStudent} active={hasBatch && !hasStudent} title="Add your first student"
            text="Name, phone, which batch, and how many classes per fee: 4 for a month, 8 for two."
            href="/students/new" cta="Add a student" />
          <Step n={3} done={false} active={false} title="Take attendance"
            text="On class day, tick who came. The fee counter does the rest."
            href="/" cta="" />
        </ol>
      </div>
    );
  }

  const today = todayShort();
  const todays = batches
    .filter((b) => b.days.includes(today))
    .sort((a, b) => a.time.localeCompare(b.time));
  const due = students.filter((s) => s.status === "due");
  const soon = students.filter((s) => s.status === "soon");

  return (
    <div className="flex flex-col gap-7">
      {error && <p role="alert" className="error">{error}</p>}

      <section aria-labelledby="today">
        <h2 id="today" className="mb-3 text-xl font-bold">Today’s classes</h2>
        {todays.length === 0 ? (
          <div className="card">
            <p className="font-semibold">No classes today.</p>
            <p className="hint">Need to mark a different batch? Open it from Batches.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {todays.map((b) => (
              <li key={b.id} className="card flex flex-col gap-3">
                <div>
                  <p className="text-lg font-bold">{b.name}</p>
                  <p className="hint">{b.time} · {b.studentCount} {b.studentCount === 1 ? "student" : "students"}</p>
                </div>
                <Link href={`/attendance/${b.id}`} className="btn btn-primary">Take attendance</Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="fees">
        <h2 id="fees" className="mb-3 text-xl font-bold">
          Fees due {due.length > 0 && <span className="chip chip-warn align-middle">{due.length}</span>}
        </h2>
        {due.length === 0 ? (
          <div className="card"><p className="hint">Nobody owes a fee right now.</p></div>
        ) : (
          <ul className="flex flex-col gap-3">
            {due.map((s) => (
              <li key={s.id} className="card flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{s.name}</p>
                    <p className="hint">{s.classesAttended} of {s.classesPerCycle} classes{s.batchName && ` · ${s.batchName}`}</p>
                  </div>
                  <button onClick={() => markPaid(s.id)} className="btn btn-small btn-primary shrink-0">Mark paid</button>
                </div>
                <Reminder student={s} />
              </li>
            ))}
          </ul>
        )}
      </section>

      {soon.length > 0 && (
        <section aria-labelledby="soon">
          <h2 id="soon" className="mb-3 text-xl font-bold">
            Due soon <span className="chip chip-soon align-middle">{soon.length}</span>
          </h2>
          <ul className="flex flex-col gap-3">
            {soon.map((s) => (
              <li key={s.id} className="card flex flex-col gap-3">
                <div>
                  <p className="truncate font-bold">{s.name}</p>
                  <p className="hint">{s.classesAttended} of {s.classesPerCycle} classes · 1 class left{s.batchName && ` · ${s.batchName}`}</p>
                </div>
                <Reminder student={s} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="Quick actions" className="grid grid-cols-2 gap-3">
        <Link href="/students/new" className="btn">+ Student</Link>
        <Link href="/batches/new" className="btn">+ Batch</Link>
      </section>
    </div>
  );
}
