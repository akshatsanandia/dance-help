import Link from "next/link";
import BatchForm from "@/components/BatchForm";

export default function NewBatchPage() {
  return (
    <div className="flex flex-col gap-5">
      <Link href="/batches" className="min-h-11 text-sm font-semibold text-[var(--muted)]">← Batches</Link>
      <h1 className="text-2xl font-bold">New batch</h1>
      <BatchForm mode="new" />
    </div>
  );
}
