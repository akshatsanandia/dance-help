"use client";

import { useState } from "react";
import { post } from "@/lib/api";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      await post("/api/auth/login", {
        email: data.get("email"),
        password: data.get("password"),
      });
      // A full page load, so the new login cookie is sent with the request.
      // A full page load on purpose: it sends the new or cleared login cookie.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/";
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center gap-6 px-5 py-10">
      <div>
        <h1 className="text-3xl font-bold">Dance Class Helper</h1>
        <p className="mt-1 text-[var(--muted)]">Sign in to manage your batches, students and fees.</p>
      </div>

      <form onSubmit={signIn} className="card flex flex-col gap-4">
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required className="field" />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
        </div>
        {error && <p role="alert" className="error">{error}</p>}
        <button disabled={busy} className="btn btn-primary">
          {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="hint">
        Only invited teachers can sign in. Student names and phone numbers are visible to signed-in teachers only.
      </p>
    </main>
  );
}
