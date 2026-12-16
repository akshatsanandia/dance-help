import { getSupabase } from "@/lib/supabase";

export async function GET() {
  try {
    const { data, error } = await getSupabase()
      .from("batches")
      .select("id, name")
      .order("name");
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json(data);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const time = String(body?.time ?? "");
  const days: string[] = Array.isArray(body?.days)
    ? body.days.filter((d: unknown) => typeof d === "string" && DAYS.includes(d))
    : [];

  if (!name) return Response.json({ error: "Batch name is required" }, { status: 400 });
  if (days.length === 0) {
    return Response.json({ error: "Pick at least one day" }, { status: 400 });
  }
  if (!/^\d{2}:\d{2}$/.test(time)) {
    return Response.json({ error: "Class time is required" }, { status: 400 });
  }

  try {
    const { error } = await getSupabase().from("batches").insert({ name, days, time });
    if (error) {
      const dup = error.code === "23505";
      return Response.json(
        { error: dup ? "A batch with that name already exists" : error.message },
        { status: dup ? 409 : 500 },
      );
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
