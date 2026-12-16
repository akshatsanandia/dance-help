"use client";

import { useState } from "react";
import { isFeeDue } from "@/lib/fees";

type Student = {
  id: number;
  name: string;
  phone: string;
  batch: string;
  classesPerCycle: number;
  classesAttended: number;
};

export default function StudentsPage() {
  // In-memory only: this array lives in the browser tab's JavaScript memory.
  const [students, setStudents] = useState<Student[]>([]);
  const [nextId, setNextId] = useState(1);

  function addStudent(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setStudents([
      ...students,
      {
        id: nextId,
        name: String(data.get("name")).trim(),
        phone: String(data.get("phone")).trim(),
        batch: String(data.get("batch")).trim(),
        classesPerCycle: Number(data.get("classesPerCycle")),
        classesAttended: 0,
      },
    ]);
    setNextId(nextId + 1);
    form.reset();
  }

  function markAttended(id: number) {
    setStudents(
      students.map((s) =>
        s.id === id ? { ...s, classesAttended: s.classesAttended + 1 } : s,
      ),
    );
  }

  const input = "rounded border border-zinc-400 px-2 py-1 bg-transparent";

  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-3xl font-semibold">Students</h1>

      <form onSubmit={addStudent} className="mb-8 grid gap-3 sm:grid-cols-2">
        <input name="name" placeholder="Name" required className={input} />
        <input name="phone" placeholder="Phone" required className={input} />
        <input name="batch" placeholder="Batch" required className={input} />
        <input
          name="classesPerCycle"
          type="number"
          min={1}
          placeholder="Classes per fee cycle"
          required
          className={input}
        />
        <button className="rounded bg-foreground px-3 py-1 text-background sm:col-span-2">
          Add student
        </button>
      </form>

      {students.length === 0 ? (
        <p className="text-zinc-500">No students yet.</p>
      ) : (
        <table className="w-full text-left">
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
                  <button onClick={() => markAttended(s.id)} className="underline">
                    +1 class
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}
