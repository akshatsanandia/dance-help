import { requireUser } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";

// "Mark paid": records the payment and starts a fresh fee cycle, so the counter
// goes back to 0 and only classes marked from now on count.
export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  const body = await request.json().catch(() => null);
  const studentId = String(body?.studentId ?? "");
  if (!studentId) return fail("studentId is required", 400);

  try {
    const { data: student, error: findError } = await auth.supabase
      .from("students")
      .select("classes_per_cycle")
      .eq("id", studentId)
      .single();
    if (findError || !student) return fail("Student not found", 404);

    const { error } = await auth.supabase
      .from("payments")
      .insert({ student_id: studentId, classes_covered: student.classes_per_cycle });
    if (error) return fail(error.message);

    const { error: cycleError } = await auth.supabase
      .from("students")
      .update({ cycle_started_at: new Date().toISOString(), cycle_opening_classes: 0 })
      .eq("id", studentId);
    if (cycleError) return fail(`Payment saved, but the counter was not reset: ${cycleError.message}`);

    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
