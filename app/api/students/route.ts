import { getSupabase } from "@/lib/supabase";

type Row = {
  id: string;
  name: string;
  phone: string;
  batch_id: string | null;
  classes_per_cycle: number;
  start_date: string;
  batches: { name: string } | null;
  attendance: { count: number }[];
};

export async function GET() {
  try {
    const { data, error } = await getSupabase()
      .from("students")
      .select(
        "id, name, phone, batch_id, classes_per_cycle, start_date, batches(name), attendance(count)",
      )
      .order("name")
      .overrideTypes<Row[], { merge: false }>();
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json(
      data.map((s) => ({
        id: s.id,
        name: s.name,
        phone: s.phone,
        batch: s.batches?.name ?? "",
        classesPerCycle: s.classes_per_cycle,
        classesAttended: s.attendance[0]?.count ?? 0,
      })),
    );
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = String(body?.name ?? "").trim();
  const phone = String(body?.phone ?? "").trim();
  const classesPerCycle = Number(body?.classesPerCycle);
  const batchId = body?.batchId ? String(body.batchId) : null;

  if (!name || !phone) {
    return Response.json({ error: "Name and phone are required" }, { status: 400 });
  }
  if (!Number.isInteger(classesPerCycle) || classesPerCycle < 1) {
    return Response.json(
      { error: "Classes per cycle must be a whole number, 1 or more" },
      { status: 400 },
    );
  }

  try {
    const { error } = await getSupabase().from("students").insert({
      name,
      phone,
      batch_id: batchId,
      classes_per_cycle: classesPerCycle,
    });
    if (error) return Response.json({ error: error.message }, { status: 500 });
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
