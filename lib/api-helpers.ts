export function fail(message: string, status = 500) {
  return Response.json({ error: message }, { status });
}

export function serverError(e: unknown) {
  return fail(e instanceof Error ? e.message : "Something went wrong", 500);
}

export function isIsoDate(s: unknown): s is string {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}
