"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { post } from "@/lib/api";

const TABS = [
  { href: "/", label: "Home", icon: "M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" },
  {
    href: "/students",
    label: "Students",
    icon: "M16 11a4 4 0 10-8 0 4 4 0 008 0zM4 21a8 8 0 0116 0",
  },
  {
    href: "/batches",
    label: "Batches",
    icon: "M4 5h16v14H4zM4 10h16M9 5v14",
  },
];

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/login" || pathname.startsWith("/auth/")) return <>{children}</>;

  async function signOut() {
    await post("/api/auth/logout", {}).catch(() => {});
    // A full page load on purpose: it sends the new or cleared login cookie.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/login";
  }

  return (
    <>
      <header className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--card)] px-4 py-3">
        <Link href="/" className="text-lg font-bold">
          Dance Class Helper
        </Link>
        <button onClick={signOut} className="min-h-11 px-2 text-sm font-semibold text-[var(--muted)]">
          Sign out
        </button>
      </header>

      <div className="mx-auto w-full max-w-2xl flex-1 px-4 pb-28 pt-5">{children}</div>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-10 flex border-t border-[var(--line)] bg-[var(--card)] pb-[env(safe-area-inset-bottom)]"
      >
        {TABS.map((t) => {
          const active = t.href === "/" ? pathname === "/" : pathname.startsWith(t.href);
          return (
            <Link
              key={t.href}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                active ? "text-[var(--accent)]" : "text-[var(--muted)]"
              }`}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={t.icon} />
              </svg>
              {t.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
