"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, post } from "@/lib/api";
import type { Student } from "@/lib/types";

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[] | null>(null);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [onlyDue, setOnlyDue] = useState(false);

  useEffect(() => {
    api<Student[]>("/api/students").then(setStudents).catch((e) => setError(e.message));
  }, []);

  async function markPaid(id: string) {
    setError("");
    try {
      await post("/api/payments", { studentId: id });
      setStudents(await api<Student[]>("/api/students"));
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const shown = (students ?? []).filter(
    (s) =>
      (!onlyDue || s.feeDue) &&
      (s.name.toLowerCase().includes(query.toLowerCase()) || s.phone.includes(query)),
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Students</h1>
        <Link href="/students/new" className="btn btn-small btn-primary">+ Add student</Link>
      </div>

      {error && <p role="alert" className="error">{error}</p>}
      {!students && !error && <p className="hint">Loading…</p>}

      {students && students.length === 0 && (
        <div className="card flex flex-col gap-3">
          <p className="font-bold">No students yet</p>
          <p className="hint">Add a student with their phone number, batch and fee plan. Attendance and fees show up here.</p>
          <Link href="/students/new" className="btn btn-primary">Add your first student</Link>
        </div>
      )}

      {students && students.length > 0 && (
        <>
          <div className="flex flex-col gap-3">
            <label htmlFor="q" className="sr-only">Search students</label>
            <input id="q" type="search" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name or phone" className="field" />
            <div className="flex gap-2">
              <button aria-pressed={!onlyDue} onClick={() => setOnlyDue(false)}
                className={`btn btn-small flex-1 ${!onlyDue ? "btn-primary" : ""}`}>All</button>
              <button aria-pressed={onlyDue} onClick={() => setOnlyDue(true)}
                className={`btn btn-small flex-1 ${onlyDue ? "btn-primary" : ""}`}>Fee due</button>
            </div>
          </div>

          {shown.length === 0 ? (
            <p className="hint">No students match.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {shown.map((s) => {
                const pct = Math.min(100, Math.round((s.classesAttended / s.classesPerCycle) * 100));
                return (
                  <li key={s.id} className="card flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-lg font-bold">{s.name}</p>
                        <p className="hint">
                          <a href={`tel:${s.phone}`} className="underline">{s.phone}</a>
                          {s.batchName && ` · ${s.batchName}`}
                        </p>
                      </div>
                      <span className={`chip shrink-0 ${s.feeDue ? "chip-warn" : "chip-ok"}`}>
                        {s.feeDue ? "Fee due" : "Paid up"}
                      </span>
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-sm font-semibold">
                        <span>{s.classesAttended} of {s.classesPerCycle} classes</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[var(--line)]" role="presentation">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: s.feeDue ? "var(--warn)" : "var(--accent)" }} />
                      </div>
                    </div>
                    {s.feeDue && (
                      <button onClick={() => markPaid(s.id)} className="btn btn-primary">Mark paid</button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}
    </div>
  );
}
