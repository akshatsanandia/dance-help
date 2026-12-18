import { requireUser } from "@/lib/supabase/server";
import { fail, serverError } from "@/lib/api-helpers";
import { toCsv } from "@/lib/csv";
import { shapeStudent, STUDENT_SELECT, type StudentRow } from "@/lib/server/students";

// GET /api/export?type=students  or  ?type=attendance  -> a CSV file for backup.
export async function GET(request: Request) {
  const auth = await requireUser();
  if (auth.response) return auth.response;

  const type = new URL(request.url).searchParams.get("type");
  const stamp = new Date().toISOString().slice(0, 10);
  const headers = (name: string) => ({
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": `attachment; filename="${name}-${stamp}.csv"`,
    "Cache-Control": "no-store",
  });

  try {
    if (type === "students") {
      const { data, error } = await auth.supabase
        .from("students")
        .select(STUDENT_SELECT)
        .order("name")
        .overrideTypes<StudentRow[], { merge: false }>();
      if (error) return fail(error.message);
      const rows = data.map((s) => {
        const x = shapeStudent(s);
        return [x.name, x.phone, x.batchName, x.classesPerCycle, x.classesAttended, x.status];
      });
      const csv = toCsv(
        ["name", "phone", "batch", "classes_per_fee", "classes_done_this_cycle", "fee_status"],
        rows,
      );
      return new Response(csv, { headers: headers("students") });
    }

    if (type === "attendance") {
      const { data, error } = await auth.supabase
        .from("attendance")
        .select("date, students(name, phone)")
        .order("date", { ascending: false });
      if (error) return fail(error.message);
      const rows = (data as unknown as { date: string; students: { name: string; phone: string } | null }[]).map(
        (a) => [a.date, a.students?.name ?? "", a.students?.phone ?? ""],
      );
      return new Response(toCsv(["date", "name", "phone"], rows), { headers: headers("attendance") });
    }

    return fail("type must be students or attendance", 400);
  } catch (e) {
    return serverError(e);
  }
}
