"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, post } from "@/lib/api";
import type { Batch } from "@/lib/types";

const PLANS = [
  { value: "4", label: "1 month", sub: "4 classes" },
  { value: "8", label: "2 months", sub: "8 classes" },
  { value: "custom", label: "Custom", sub: "you choose" },
];

export default function NewStudentPage() {
  const router = useRouter();
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [plan, setPlan] = useState("4");
  const [custom, setCustom] = useState("");
  const [feePaid, setFeePaid] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Batch[]>("/api/batches").then(setBatches).catch((e) => setError(e.message));
  }, []);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await post("/api/students", {
        name: data.get("name"),
        phone: data.get("phone"),
        batchId: data.get("batchId"),
        classesPerCycle: Number(plan === "custom" ? custom : plan),
        feePaid,
      });
      router.push("/students");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-5">
      <Link href="/students" className="min-h-11 text-sm font-semibold text-[var(--muted)]">← Students</Link>
      <h1 className="text-2xl font-bold">New student</h1>

      <div>
        <label htmlFor="name" className="label">Name</label>
        <input id="name" name="name" autoComplete="off" required className="field" />
      </div>

      <div>
        <label htmlFor="phone" className="label">Phone</label>
        <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="off" required className="field" />
      </div>

      <div>
        <label htmlFor="batchId" className="label">Batch</label>
        {batches && batches.length === 0 ? (
          <p className="card hint">
            No batches yet. <Link href="/batches/new" className="font-semibold underline">Create one first</Link>, or save without a batch.
          </p>
        ) : null}
        <select id="batchId" name="batchId" defaultValue="" className="field mt-2">
          <option value="">No batch yet</option>
          {(batches ?? []).map((b) => (
            <option key={b.id} value={b.id}>{b.name} · {b.days.join(" ")} {b.time}</option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="label">Fee plan</legend>
        <div className="grid grid-cols-3 gap-2">
          {PLANS.map((p) => (
            <button key={p.value} type="button" aria-pressed={plan === p.value} onClick={() => setPlan(p.value)}
              className={`btn flex-col gap-0 py-2 ${plan === p.value ? "btn-primary" : ""}`}>
              <span>{p.label}</span>
              <span className="text-xs font-normal opacity-80">{p.sub}</span>
            </button>
          ))}
        </div>
        {plan === "custom" && (
          <div className="mt-3">
            <label htmlFor="custom" className="label">Classes per fee</label>
            <input id="custom" type="number" inputMode="numeric" min={1} max={100} value={custom}
              onChange={(e) => setCustom(e.target.value)} required className="field" />
          </div>
        )}
      </fieldset>

      <fieldset>
        <legend className="label">Fee paid now?</legend>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" aria-pressed={feePaid} onClick={() => setFeePaid(true)}
            className={`btn ${feePaid ? "btn-primary" : ""}`}>Yes, paid</button>
          <button type="button" aria-pressed={!feePaid} onClick={() => setFeePaid(false)}
            className={`btn ${!feePaid ? "btn-primary" : ""}`}>Not yet</button>
        </div>
        <p className="hint mt-2">The fee counter starts at 0 either way. It counts classes from today.</p>
      </fieldset>

      {error && <p role="alert" className="error">{error}</p>}
      <button disabled={busy} className="btn btn-primary">{busy ? "Saving…" : "Save student"}</button>
    </form>
  );
}
