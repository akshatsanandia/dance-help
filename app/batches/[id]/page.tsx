"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import BatchForm from "@/components/BatchForm";
import DeleteBox from "@/components/DeleteBox";
import type { Batch } from "@/lib/types";

export default function EditBatchPage() {
  const { id } = useParams<{ id: string }>();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Batch>(`/api/batches/${id}`).then(setBatch).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p role="alert" className="error">{error}</p>;
  if (!batch) return <p className="hint">Loading…</p>;

  const n = batch.studentCount;
  return (
    <div className="flex flex-col gap-5">
      <Link href="/batches" className="min-h-11 text-sm font-semibold text-[var(--muted)]">← Batches</Link>
      <h1 className="text-2xl font-bold">Edit batch</h1>
      <Link href={`/attendance/${batch.id}`} className="btn">Take attendance</Link>
      <BatchForm mode="edit" batchId={batch.id} initial={{ name: batch.name, days: batch.days, time: batch.time }} />
      <hr className="border-[var(--line)]" />
      <DeleteBox
        label="Delete this batch"
        warning={
          n === 0
            ? `Delete the batch ${batch.name}?`
            : `Delete the batch ${batch.name}? Its ${n} ${n === 1 ? "student stays" : "students stay"} in the app but will have no batch.`
        }
        endpoint={`/api/batches/${batch.id}`}
        backTo="/batches"
      />
    </div>
  );
}
