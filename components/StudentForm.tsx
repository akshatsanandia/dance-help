"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, post } from "@/lib/api";
import type { Batch } from "@/lib/types";

const QUICK = ["4", "6", "8"];

export type StudentFormValues = {
  name: string;
  phone: string;
  batchId: string;
  classesPerCycle: number;
  classesDone: number;
};

export default function StudentForm({
  mode,
  studentId,
  initial,
}: {
  mode: "new" | "edit";
  studentId?: string;
  initial?: StudentFormValues;
}) {
  const router = useRouter();
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [name, setName] = useState(initial?.name ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [batchId, setBatchId] = useState(initial?.batchId ?? "");
  const startPlan = initial ? (QUICK.includes(String(initial.classesPerCycle)) ? String(initial.classesPerCycle) : "other") : "4";
  const [plan, setPlan] = useState(startPlan);
  const [custom, setCustom] = useState(initial && startPlan === "other" ? String(initial.classesPerCycle) : "");
  const [classesDone, setClassesDone] = useState(String(initial?.classesDone ?? 0));
  const [feePaid, setFeePaid] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Batch[]>("/api/batches").then(setBatches).catch((e) => setError(e.message));
  }, []);

  const perCycle = Number(plan === "other" ? custom : plan);

  async function save(again: boolean) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const payload = { name, phone, batchId, classesPerCycle: perCycle, classesDone: Number(classesDone || 0) };
      if (mode === "new") {
        await post("/api/students", { ...payload, feePaid });
        if (again) {
          // Keep batch and plan, so the next student takes seconds to enter.
          setNotice(`Added ${name.trim()}. Next student:`);
          setName("");
          setPhone("");
          setClassesDone("0");
          setFeePaid(false);
          setBusy(false);
          window.scrollTo({ top: 0 });
          return;
        }
      } else {
        await api(`/api/students/${studentId}`, { method: "PATCH", body: JSON.stringify(payload) });
      }
      router.push("/students");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    save(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      {notice && <p role="status" className="rounded-xl bg-[var(--ok-soft)] p-3 font-semibold text-[var(--ok)]">{notice}</p>}

      <div>
        <label htmlFor="name" className="label">Name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" required className="field" />
      </div>

      <div>
        <label htmlFor="phone" className="label">Phone</label>
        <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" autoComplete="off" required className="field" />
        <p className="hint mt-1">A 10-digit number gets +91 added. For another country, type the + and the code.</p>
      </div>

      <div>
        <label htmlFor="batchId" className="label">Batch</label>
        {batches && batches.length === 0 && (
          <p className="card hint mb-2">
            No batches yet. <Link href="/batches/new" className="font-semibold underline">Create one first</Link>, or save without a batch.
          </p>
        )}
        <select id="batchId" value={batchId} onChange={(e) => setBatchId(e.target.value)} className="field">
          <option value="">No batch yet</option>
          {(batches ?? []).map((b) => (
            <option key={b.id} value={b.id}>{b.name} · {b.days.join(" ")} {b.time}</option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className="label">Classes per fee</legend>
        <div className="grid grid-cols-4 gap-2">
          {[...QUICK, "other"].map((v) => (
            <button key={v} type="button" aria-pressed={plan === v} onClick={() => setPlan(v)}
              className={`btn ${plan === v ? "btn-primary" : ""}`}>
              {v === "other" ? "Other" : v}
            </button>
          ))}
        </div>
        {plan === "other" && (
          <div className="mt-3">
            <label htmlFor="custom" className="label">How many classes?</label>
            <input id="custom" type="number" inputMode="numeric" min={1} max={100} value={custom}
              onChange={(e) => setCustom(e.target.value)} required className="field" />
          </div>
        )}
        <p className="hint mt-2">The fee comes due after this many classes are attended, however many days that takes.</p>
      </fieldset>

      <div>
        <label htmlFor="done" className="label">{mode === "new" ? "Classes already done this cycle" : "Classes done this cycle"}</label>
        <input id="done" type="number" inputMode="numeric" min={0} max={200} value={classesDone}
          onChange={(e) => setClassesDone(e.target.value)} className="field" />
        <p className="hint mt-1">
          {mode === "new"
            ? "Moving over from paper? If they have done 3 of their 4 classes, enter 3."
            : "Change this to correct the counter, for example after a missed or wrongly marked class."}
        </p>
      </div>

      {mode === "new" && (
        <fieldset>
          <legend className="label">Fee paid for this cycle?</legend>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" aria-pressed={feePaid} onClick={() => setFeePaid(true)} className={`btn ${feePaid ? "btn-primary" : ""}`}>Yes, paid</button>
            <button type="button" aria-pressed={!feePaid} onClick={() => setFeePaid(false)} className={`btn ${!feePaid ? "btn-primary" : ""}`}>Not yet</button>
          </div>
        </fieldset>
      )}

      {error && <p role="alert" className="error">{error}</p>}

      <button disabled={busy} className="btn btn-primary">{busy ? "Saving…" : mode === "new" ? "Save student" : "Save changes"}</button>
      {mode === "new" && (
        <button type="button" disabled={busy} onClick={() => save(true)} className="btn">Save and add another</button>
      )}
    </form>
  );
}
