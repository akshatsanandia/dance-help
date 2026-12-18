import { requireUser } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";
import { classesSincePayment, isFeeDue, latestPayment } from "@/lib/fees";

type Row = {
  id: string;
  name: string;
  phone: string;
  batch_id: string | null;
  classes_per_cycle: number;
  batches: { name: string } | null;
  payments: { paid_at: string }[];
  attendance: { created_at: string }[];
};

export async function GET() {
  const auth = await requireUser();
  if (auth.response) return auth.response;
  try {
    const { data, error } = await auth.supabase
      .from("students")
      .select(
        "id, name, phone, batch_id, classes_per_cycle, batches(name), payments(paid_at), attendance(created_at)",
      )
      .order("name")
      .overrideTypes<Row[], { merge: false }>();
    if (error) return fail(error.message);

    return Response.json(
      data.map((s) => {
        const lastPaidAt = latestPayment(s.payments.map((p) => p.paid_at));
        const attended = classesSincePayment(
          s.attendance.map((a) => a.created_at),
          lastPaidAt,
        );
        return {
          id: s.id,
          name: s.name,
          phone: s.phone,
          batchId: s.batch_id,
          batchName: s.batches?.name ?? "",
          classesPerCycle: s.classes_per_cycle,
          classesAttended: attended,
          lastPaidAt,
          feeDue: isFeeDue(attended, s.classes_per_cycle),
        };
      }),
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
  const phone = String(body?.phone ?? "").trim();
  const classesPerCycle = Number(body?.classesPerCycle);
  const batchId = body?.batchId ? String(body.batchId) : null;
  const feePaid = body?.feePaid === true;

  if (!name || !phone) return fail("Name and phone are required", 400);
  if (!Number.isInteger(classesPerCycle) || classesPerCycle < 1 || classesPerCycle > 100) {
    return fail("Classes per cycle must be a whole number from 1 to 100", 400);
  }

  try {
    const { data, error } = await auth.supabase
      .from("students")
      .insert({ name, phone, batch_id: batchId, classes_per_cycle: classesPerCycle })
      .select("id")
      .single();
    if (error) return fail(error.message);

    if (feePaid) {
      const { error: payError } = await auth.supabase
        .from("payments")
        .insert({ student_id: data.id, classes_covered: classesPerCycle });
      if (payError) return fail(`Student saved, but the payment was not: ${payError.message}`);
    }
    return Response.json({ ok: true }, { status: 201 });
  } catch (e) {
    return serverError(e);
  }
}
