import { getSupabase } from "@/lib/supabase";

// Marks a student present today. The database's unique (student_id, date)
// rule rejects a second mark on the same day.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const studentId = String(body?.studentId ?? "");
  if (!studentId) {
    return Response.json({ error: "studentId is required" }, { status: 400 });
  }
  try {
    const { error } = await getSupabase()
      .from("attendance")
      .insert({ student_id: studentId });
    if (error) {
      const already = error.code === "23505";
      return Response.json(
        { error: already ? "Already marked present today" : error.message },
        { status: already ? 409 : 500 },
      );
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
