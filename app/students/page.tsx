"use client";

import { useEffect, useState } from "react";
import { isFeeDue } from "@/lib/fees";

type Student = {
  id: string;
  name: string;
  phone: string;
  batch: string;
  classesPerCycle: number;
  classesAttended: number;
};

type Batch = { id: string; name: string };

export default function StudentsPage() {
  // Data lives in Supabase; this page only talks to our own /api routes.
  const [students, setStudents] = useState<Student[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [error, setError] = useState("");

  async function fetchAll() {
    const [s, b] = await Promise.all([fetch("/api/students"), fetch("/api/batches")]);
    const sj = await s.json();
    const bj = await b.json();
    return { students: s.ok ? sj : null, batches: b.ok ? bj : null, error: s.ok ? (b.ok ? "" : bj.error) : sj.error };
  }

  function apply(r: Awaited<ReturnType<typeof fetchAll>>) {
    if (r.error) return setError(r.error);
    setStudents(r.students);
    setBatches(r.batches);
  }

  async function load() {
    apply(await fetchAll());
  }

  useEffect(() => {
    fetchAll().then(apply);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function addStudent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setError("");
    const res = await fetch("/api/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        phone: data.get("phone"),
        batchId: data.get("batchId"),
        classesPerCycle: Number(data.get("classesPerCycle")),
      }),
    });
    if (!res.ok) return setError((await res.json()).error);
    form.reset();
    load();
  }

  async function addBatch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setError("");
    const res = await fetch("/api/batches", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: data.get("name"),
        days: data.getAll("days"),
        time: data.get("time"),
      }),
    });
    if (!res.ok) return setError((await res.json()).error);
    form.reset();
    load();
  }

  async function markAttended(studentId: string) {
    setError("");
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId }),
    });
    if (!res.ok) return setError((await res.json()).error);
    load();
  }

  const input = "w-full rounded-lg border border-zinc-400 bg-transparent px-4 py-3 text-base";

  return (
    <main className="mx-auto w-full max-w-3xl p-4">
      <h1 className="mb-6 text-3xl font-semibold">Students</h1>

      <h2 className="mb-3 text-xl font-semibold">New batch</h2>
      <form onSubmit={addBatch} className="mb-8 flex flex-col gap-3">
        <input name="name" placeholder="Batch name" required className={input} />
        <div className="flex flex-wrap gap-2">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
            <label
              key={d}
              className="flex min-h-11 items-center gap-2 rounded-lg border border-zinc-400 px-3"
            >
              <input type="checkbox" name="days" value={d} />
              {d}
            </label>
          ))}
        </div>
        <input name="time" type="time" required className={input} />
        <button className="rounded-lg bg-foreground px-4 py-4 text-lg font-semibold text-background">
          Add batch
        </button>
      </form>

      <h2 className="mb-3 text-xl font-semibold">New student</h2>
      <form onSubmit={addStudent} className="mb-8 flex flex-col gap-3">
        <input name="name" placeholder="Name" required className={input} />
        <input name="phone" placeholder="Phone" required className={input} />
        <select name="batchId" className={input} defaultValue="">
          <option value="">No batch</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <input
          name="classesPerCycle"
          type="number"
          min={1}
          placeholder="Classes per fee cycle"
          required
          className={input}
        />
        <button className="rounded-lg bg-foreground px-4 py-4 text-lg font-semibold text-background">
          Add student
        </button>
      </form>

      {error && <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-800">{error}</p>}

      {students.length === 0 ? (
        <p className="text-zinc-500">No students yet.</p>
      ) : (
        <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Batch</th>
              <th>Attended</th>
              <th>Fee</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-t border-zinc-300">
                <td className="py-2">{s.name}</td>
                <td>{s.phone}</td>
                <td>{s.batch}</td>
                <td>
                  {s.classesAttended}/{s.classesPerCycle}
                </td>
                <td>
                  {isFeeDue(s.classesAttended, s.classesPerCycle) ? "Fee due" : "OK"}
                </td>
                <td>
                  <button onClick={() => markAttended(s.id)} className="min-h-11 whitespace-nowrap px-2 underline">
                    +1 class
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </main>
  );
}
