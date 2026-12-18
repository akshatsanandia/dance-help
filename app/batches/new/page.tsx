"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { post } from "@/lib/api";
import { WEEKDAYS } from "@/lib/types";

export default function NewBatchPage() {
  const router = useRouter();
  const [days, setDays] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function toggle(d: string) {
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await post("/api/batches", { name: data.get("name"), days, time: data.get("time") });
      router.push("/batches");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5">
      <Link href="/batches" className="min-h-11 text-sm font-semibold text-[var(--muted)]">← Batches</Link>
      <h1 className="text-2xl font-bold">New batch</h1>

      <div>
        <label htmlFor="name" className="label">Batch name</label>
        <input id="name" name="name" placeholder="Evening Salsa" required className="field" />
      </div>

      <fieldset>
        <legend className="label">Days</legend>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map((d) => {
            const on = days.includes(d);
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(d)}
                className={`btn btn-small min-w-16 ${on ? "btn-primary" : ""}`}
              >
                {d}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="time" className="label">Start time</label>
        <input id="time" name="time" type="time" required className="field" />
      </div>

      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={busy} className="btn btn-primary">{busy ? "Saving…" : "Save batch"}</button>
    </form>
  );
}
