"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, post } from "@/lib/api";
import { WEEKDAYS } from "@/lib/types";

export default function BatchForm({
  mode,
  batchId,
  initial,
}: {
  mode: "new" | "edit";
  batchId?: string;
  initial?: { name: string; days: string[]; time: string };
}) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [days, setDays] = useState<string[]>(initial?.days ?? []);
  const [time, setTime] = useState(initial?.time ?? "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function toggle(d: string) {
    setDays((cur) => (cur.includes(d) ? cur.filter((x) => x !== d) : [...cur, d]));
  }

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (mode === "new") await post("/api/batches", { name, days, time });
      else await api(`/api/batches/${batchId}`, { method: "PATCH", body: JSON.stringify({ name, days, time }) });
      router.push("/batches");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5">
      <div>
        <label htmlFor="name" className="label">Batch name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Evening Salsa" required className="field" />
      </div>

      <fieldset>
        <legend className="label">Days</legend>
        <div className="flex flex-wrap gap-2">
          {WEEKDAYS.map((d) => {
            const on = days.includes(d);
            return (
              <button key={d} type="button" aria-pressed={on} onClick={() => toggle(d)}
                className={`btn btn-small min-w-16 ${on ? "btn-primary" : ""}`}>{d}</button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label htmlFor="time" className="label">Start time</label>
        <input id="time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required className="field" />
      </div>

      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={busy} className="btn btn-primary">{busy ? "Saving…" : mode === "new" ? "Save batch" : "Save changes"}</button>
    </form>
  );
}
