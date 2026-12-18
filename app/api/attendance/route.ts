import { requireUser } from "@/lib/supabase/server";
import { fail, isIsoDate, serverError } from "@/lib/api-helpers";

// GET ?batchId=...&date=YYYY-MM-DD
// The students of one batch, and whether each is marked present on that date.
export async function GET(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  const { searchParams } = new URL(request.url);
  const batchId = searchParams.get("batchId") ?? "";
  const date = searchParams.get("date");
  if (!batchId) return fail("batchId is required", 400);
  if (!isIsoDate(date)) return fail("date must look like 2026-12-18", 400);

  try {
    const { data: batch, error: batchError } = await auth.supabase
      .from("batches")
      .select("id, name, days, time")
      .eq("id", batchId)
      .single();
    if (batchError || !batch) return fail("Batch not found", 404);

    const { data: students, error } = await auth.supabase
      .from("students")
      .select("id, name")
      .eq("batch_id", batchId)
      .order("name");
    if (error) return fail(error.message);

    const ids = students.map((s) => s.id);
    let present = new Set<string>();
    if (ids.length > 0) {
      const { data: marks, error: markError } = await auth.supabase
        .from("attendance")
        .select("student_id")
        .eq("date", date)
        .in("student_id", ids);
      if (markError) return fail(markError.message);
      present = new Set(marks.map((m) => m.student_id));
    }

    return Response.json({
      batch: { id: batch.id, name: batch.name, days: batch.days, time: batch.time.slice(0, 5) },
      students: students.map((s) => ({ id: s.id, name: s.name, present: present.has(s.id) })),
    });
  } catch (e) {
    return serverError(e);
  }
}

// POST { batchId, date, presentIds }
// Makes that day's attendance for the batch match the ticked list exactly.
export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  const body = await request.json().catch(() => null);
  const batchId = String(body?.batchId ?? "");
  const date = body?.date;
  const presentIds: string[] = Array.isArray(body?.presentIds)
    ? body.presentIds.map(String)
    : [];
  if (!batchId) return fail("batchId is required", 400);
  if (!isIsoDate(date)) return fail("date must look like 2026-12-18", 400);

  try {
    const { data: students, error } = await auth.supabase
      .from("students")
      .select("id")
      .eq("batch_id", batchId);
    if (error) return fail(error.message);

    const all = students.map((s) => s.id);
    const present = presentIds.filter((id) => all.includes(id));
    const absent = all.filter((id) => !present.includes(id));

    if (absent.length > 0) {
      const { error: delError } = await auth.supabase
        .from("attendance")
        .delete()
        .eq("date", date)
        .in("student_id", absent);
      if (delError) return fail(delError.message);
    }
    if (present.length > 0) {
      // Existing marks are left alone, so their original timestamps stay put.
      const { error: insError } = await auth.supabase
        .from("attendance")
        .upsert(
          present.map((student_id) => ({ student_id, date })),
          { onConflict: "student_id,date", ignoreDuplicates: true },
        );
      if (insError) return fail(insError.message);
    }
    return Response.json({ ok: true, present: present.length });
  } catch (e) {
    return serverError(e);
  }
}
