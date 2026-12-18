import { requireUser } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";
import { parseBatchInput } from "@/lib/validate";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  try {
    const { data, error } = await auth.supabase
      .from("batches")
      .select("id, name, days, time, students(count)")
      .eq("id", id)
      .single();
    if (error || !data) return fail("Batch not found", 404);
    const b = data as unknown as {
      id: string; name: string; days: string[]; time: string; students: { count: number }[];
    };
    return Response.json({
      id: b.id, name: b.name, days: b.days, time: b.time.slice(0, 5),
      studentCount: b.students[0]?.count ?? 0,
    });
  } catch (e) {
    return serverError(e);
  }
}

export async function PATCH(request: Request, ctx: Ctx) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { id } = await ctx.params;

  const parsed = parseBatchInput(await request.json().catch(() => null));
  if ("error" in parsed) return fail(parsed.error, 400);

  try {
    const { error } = await auth.supabase.from("batches").update(parsed.value).eq("id", id);
    if (error) {
      return error.code === "23505"
        ? fail("A batch with that name already exists", 409)
        : fail(error.message);
    }
    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}

// Students in the batch are kept; they simply have no batch afterwards.
export async function DELETE(_req: Request, ctx: Ctx) {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  const { id } = await ctx.params;
  try {
    const { error } = await auth.supabase.from("batches").delete().eq("id", id);
    if (error) return fail(error.message);
    return Response.json({ ok: true });
  } catch (e) {
    return serverError(e);
  }
}
