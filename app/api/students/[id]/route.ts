import type { SupabaseClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";
import { parseStudentInput } from "@/lib/validate";
import {
  markedSinceCycleStart,
  shapeStudent,
  STUDENT_SELECT,
  type StudentRow,
} from "@/lib/server/students";

type Ctx = { params: Promise<{ id: string }> };

async function load(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("students")
    .select(STUDENT_SELECT)
    .eq("id", id)
    .single()
    .overrideTypes<StudentRow, { merge: false }>();
  return { row: error ? null : data };
}

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  try {
    const { row } = await load(auth.supabase, id);
    if (!row) return fail("Student not found", 404);
    return Response.json(shapeStudent(row));
  } catch (e) {
    return serverError(e);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { id } = await ctx.params;

  const parsed = parseStudentInput(await request.json().catch(() => null));
  if ("error" in parsed) return fail(parsed.error, 400);
  const v = parsed.value;

  try {
    const { row } = await load(auth.supabase, id);
    if (!row) return fail("Student not found", 404);

    // "Classes done this cycle" is what the teacher sees. Store the difference
    // between that and the classes actually marked since the cycle began.
    const opening = v.classesDone - markedSinceCycleStart(row);

    const { error } = await auth.supabase
      .from("students")
      .update({
        name: v.name,
        phone: v.phone,
        batch_id: v.batchId,
        classes_per_cycle: v.classesPerCycle,
        cycle_opening_classes: opening,
      })
      .eq("id", id);
    if (error) return fail(error.message);
    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  try {
    const { error } = await auth.supabase.from("students").delete().eq("id", id);
    if (error) return fail(error.message);
    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
