"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";

/** A Delete button that asks "are you sure?" first, and says what will be lost. */
export default function DeleteBox({
  label,
  warning,
  endpoint,
  backTo,
}: {
  label: string;
  warning: string;
  endpoint: string;
  backTo: string;
}) {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await api(endpoint, { method: "DELETE" });
      router.push(backTo);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  if (!asking) {
    return (
      <button type="button" onClick={() => setAsking(true)} className="btn text-[var(--danger)]">
        {label}
      </button>
    );
  }
  return (
    <div role="alertdialog" aria-label="Confirm delete" className="card flex flex-col gap-3 border-[var(--danger)]">
      <p className="font-semibold">{warning}</p>
      <p className="hint">This cannot be undone.</p>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" onClick={() => setAsking(false)} disabled={busy} className="btn">Cancel</button>
        <button type="button" onClick={remove} disabled={busy} className="btn bg-[var(--danger)] text-white">
          {busy ? "Deleting…" : "Yes, delete"}
        </button>
      </div>
    </div>
  );
}
