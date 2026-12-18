"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { Batch } from "@/lib/types";

export default function BatchesPage() {
  const [batches, setBatches] = useState<Batch[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Batch[]>("/api/batches").then(setBatches).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Batches</h1>
        <Link href="/batches/new" className="btn btn-small btn-primary">+ Add batch</Link>
      </div>

      {error && <p role="alert" className="error">{error}</p>}
      {!batches && !error && <p className="hint">Loading…</p>}

      {batches && batches.length === 0 && (
        <div className="card flex flex-col gap-3">
          <p className="font-bold">No batches yet</p>
          <p className="hint">A batch is a class group with fixed days and a start time. Create one, then add students to it.</p>
          <Link href="/batches/new" className="btn btn-primary">Create your first batch</Link>
        </div>
      )}

      {batches && batches.length > 0 && (
        <ul className="flex flex-col gap-3">
          {batches.map((b) => (
            <li key={b.id} className="card flex flex-col gap-3">
              <div>
                <p className="text-lg font-bold">{b.name}</p>
                <p className="hint">{b.days.join(", ")} · {b.time} · {b.studentCount} {b.studentCount === 1 ? "student" : "students"}</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link href={`/attendance/${b.id}`} className="btn">Take attendance</Link>
                <Link href={`/batches/${b.id}`} className="btn">Edit</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
