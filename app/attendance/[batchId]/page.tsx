"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, post } from "@/lib/api";
import { localISODate } from "@/lib/dates";

type Roll = {
  batch: { id: string; name: string; days: string[]; time: string };
  students: { id: string; name: string; present: boolean }[];
};

export default function AttendancePage() {
  const { batchId } = useParams<{ batchId: string }>();
  const [date] = useState(() => localISODate());
  const [roll, setRoll] = useState<Roll | null>(null);
  const [present, setPresent] = useState<Set<string>>(new Set());
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Roll>(`/api/attendance?batchId=${encodeURIComponent(batchId)}&date=${date}`)
      .then((r) => {
        setRoll(r);
        setPresent(new Set(r.students.filter((s) => s.present).map((s) => s.id)));
      })
      .catch((e) => setError(e.message));
  }, [batchId, date]);

  function toggle(id: string) {
    setSaved(false);
    setPresent((cur) => {
      const next = new Set(cur);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function markAll() {
    if (!roll) return;
    setSaved(false);
    setPresent(new Set(roll.students.map((s) => s.id)));
  }

  async function save() {
    setBusy(true);
    setError("");
    try {
      await post("/api/attendance", { batchId, date, presentIds: [...present] });
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  }

  if (error && !roll) return <p role="alert" className="error">{error}</p>;
  if (!roll) return <p className="hint">Loading…</p>;

  const pretty = new Date(date + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "long", day: "numeric", month: "short",
  });

  return (
    <div className="flex flex-col gap-5">
      <Link href="/" className="min-h-11 text-sm font-semibold text-[var(--muted)]">← Home</Link>
      <div>
        <h1 className="text-2xl font-bold">{roll.batch.name}</h1>
        <p className="hint">{pretty} · {roll.batch.time}</p>
      </div>

      {roll.students.length === 0 ? (
        <div className="card flex flex-col gap-3">
          <p className="font-bold">No students in this batch</p>
          <p className="hint">Add a student and choose this batch, then come back to take attendance.</p>
          <Link href="/students/new" className="btn btn-primary">Add a student</Link>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p className="font-semibold">{present.size} of {roll.students.length} present</p>
            <button type="button" onClick={markAll} className="btn btn-small">Everyone present</button>
          </div>
          <ul className="flex flex-col gap-2">
            {roll.students.map((s) => {
              const on = present.has(s.id);
              return (
                <li key={s.id}>
                  <button
                    onClick={() => toggle(s.id)}
                    aria-pressed={on}
                    className={`flex min-h-16 w-full items-center gap-3 rounded-xl border px-4 text-left text-lg font-semibold ${
                      on ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-[var(--line)] bg-[var(--card)]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 text-base ${
                        on ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-fg)]" : "border-[var(--line)]"
                      }`}
                    >
                      {on ? "✓" : ""}
                    </span>
                    {s.name}
                  </button>
                </li>
              );
            })}
          </ul>

          {error && <p role="alert" className="error">{error}</p>}
          {saved && (
            <p role="status" className="rounded-xl bg-[var(--ok-soft)] p-3 font-semibold text-[var(--ok)]">
              Saved. The fee counters are updated.
            </p>
          )}
          <button onClick={save} disabled={busy} className="btn btn-primary">
            {busy ? "Saving…" : "Save attendance"}
          </button>
        </>
      )}
    </div>
  );
}
