import { requireUser } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";
import { parseStudentInput } from "@/lib/validate";
import { shapeStudent, STUDENT_SELECT, type StudentRow } from "@/lib/server/students";

export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  try {
    const { data, error } = await auth.supabase
      .from("students")
      .select(STUDENT_SELECT)
      .order("name")
      .overrideTypes<StudentRow[], { merge: false }>();
    if (error) return fail(error.message);
    return Response.json(data.map(shapeStudent));
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  const body = await request.json().catch(() => null);
  const parsed = parseStudentInput(body);
  if ("error" in parsed) return fail(parsed.error, 400);
  const v = parsed.value;
  const feePaid = body?.feePaid === true;

  try {
    const { data, error } = await auth.supabase
      .from("students")
      .insert({
        name: v.name,
        phone: v.phone,
        batch_id: v.batchId,
        classes_per_cycle: v.classesPerCycle,
        cycle_opening_classes: v.classesDone,
      })
      .select("id")
      .single();
    if (error) return fail(error.message);

    if (feePaid) {
      const { error: payError } = await auth.supabase
        .from("payments")
        .insert({ student_id: data.id, classes_covered: v.classesPerCycle });
      if (payError) return fail(`Student saved, but the payment was not: ${payError.message}`);
    }
    return Response.json({ ok: true, id: data.id }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
