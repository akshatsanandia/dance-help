"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { post } from "@/lib/api";

const LINK_PROBLEM =
  "That sign-in link didn't work. It may have expired, been used already, or been opened in a different browser than the one you asked from. Ask for a new link here, or sign in with your password.";

function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState(params.get("error") === "link" ? LINK_PROBLEM : "");
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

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

  async function sendLink() {
    setError("");
    setSent(false);
    if (!email.trim()) {
      setError("Type your email above first, then tap the button.");
      return;
    }
    setBusy(true);
    try {
      await post("/api/auth/magic-link", { email });
      setSent(true);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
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
          <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" className="field" />
        </div>
        {error && <p role="alert" className="error">{error}</p>}
        {sent && (
          <p role="status" className="rounded-xl bg-[var(--ok-soft)] p-3 font-semibold text-[var(--ok)]">
            If that email has an account, a sign-in link is on its way. It works once and expires soon.
          </p>
        )}
        <button disabled={busy} className="btn btn-primary">
          {busy ? "Please wait…" : "Sign in"}
        </button>
        <div className="flex items-center gap-3 text-sm text-[var(--muted)]" aria-hidden="true">
          <span className="h-px flex-1 bg-[var(--line)]" />or<span className="h-px flex-1 bg-[var(--line)]" />
        </div>
        <button type="button" onClick={sendLink} disabled={busy} className="btn">
          Email me a sign-in link
        </button>
      </form>

      <p className="hint">
        Only invited teachers can sign in. Student names and phone numbers are visible to signed-in teachers only.
      </p>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
