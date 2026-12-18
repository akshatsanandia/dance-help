"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { post } from "@/lib/api";

// The link in the email lands here. Signing in needs a tap on the button, so
// email scanners that merely open links can't use up the one-time code.
function Confirm() {
  const params = useSearchParams();
  const tokenHash = params.get("token_hash") ?? "";
  const type = params.get("type") ?? "email";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function go() {
    setBusy(true);
    setError("");
    try {
      await post("/api/auth/verify", { tokenHash, type });
      // A full page load on purpose: it sends the new login cookie.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/";
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <div>
        <h1 className="text-3xl font-bold">Dance Class Helper</h1>
        <p className="mt-1 text-[var(--muted)]">Tap the button to finish signing in.</p>
      </div>
      <div className="card flex flex-col gap-4">
        {!tokenHash && <p role="alert" className="error">This link is incomplete. Go back and ask for a new one.</p>}
        {error && <p role="alert" className="error">{error}</p>}
        <button onClick={go} disabled={busy || !tokenHash} className="btn btn-primary">
          {busy ? "Signing in…" : "Continue to the app"}
        </button>
        <Link href="/login" className="btn">Back to login</Link>
      </div>
    </main>
  );
}

export default function ConfirmPage() {
  return (
    <Suspense fallback={null}>
      <Confirm />
    </Suspense>
  );
}
