import { requireUser } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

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

  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const time = String(body?.time ?? "");
  const days: string[] = Array.isArray(body?.days)
    ? body.days.filter((d: unknown) => typeof d === "string" && DAYS.includes(d))
    : [];

  if (!name) return fail("Batch name is required", 400);
  if (days.length === 0) return fail("Pick at least one day", 400);
  if (!/^\d{2}:\d{2}$/.test(time)) return fail("Class time is required", 400);

  try {
    const { error } = await auth.supabase.from("batches").insert({ name, days, time });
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
