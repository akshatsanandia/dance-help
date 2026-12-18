import { requireUser } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";
import { parseBatchInput } from "@/lib/validate";

export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  try {
    const { data, error } = await auth.supabase
      .from("batches")
      .select("id, name, days, time, students(count)")
      .order("name");
    if (error) return fail(error.message);
    return Response.json(
      (data as unknown as {
        id: string;
        name: string;
        days: string[];
        time: string;
        students: { count: number }[];
      }[]).map((b) => ({
        id: b.id,
        name: b.name,
        days: b.days,
        time: b.time.slice(0, 5),
        studentCount: b.students[0]?.count ?? 0,
      })),
    );
  } catch (e) {
    return serverError(e);
  }
}

export async function POST(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  const parsed = parseBatchInput(await request.json().catch(() => null));
  if ("error" in parsed) return fail(parsed.error, 400);

  try {
    const { error } = await auth.supabase.from("batches").insert(parsed.value);
    if (error) {
      return error.code === "23505"
        ? fail("A batch with that name already exists", 409)
        : fail(error.message);
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
