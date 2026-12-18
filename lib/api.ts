// Browser-side helper. It only ever calls our own /api routes, never Supabase.
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const body = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/api/auth/login") {
    // A full page load on purpose: it sends the new or cleared login cookie.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = "/login";
    throw new Error("Please sign in");
  }
  if (!res.ok) throw new Error(body.error ?? "Something went wrong");
  return body as T;
}

export function post<T>(path: string, data: unknown): Promise<T> {
  return api<T>(path, { method: "POST", body: JSON.stringify(data) });
}
