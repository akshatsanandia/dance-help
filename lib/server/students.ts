import { classesInCycle, feeStatus, type FeeStatus } from "@/lib/fees";

export const STUDENT_SELECT =
  "id, name, phone, batch_id, classes_per_cycle, cycle_started_at, cycle_opening_classes, batches(name), attendance(created_at)";

export type StudentRow = {
  id: string;
  name: string;
  phone: string;
  batch_id: string | null;
  classes_per_cycle: number;
  cycle_started_at: string;
  cycle_opening_classes: number;
  batches: { name: string } | null;
  attendance: { created_at: string }[];
};

/** Marked classes since the cycle began (not counting the opening classes). */
export function markedSinceCycleStart(s: StudentRow): number {
  const start = new Date(s.cycle_started_at).getTime();
  return s.attendance.filter((a) => new Date(a.created_at).getTime() > start).length;
}

export function shapeStudent(s: StudentRow) {
  const attended = classesInCycle(
    s.cycle_opening_classes,
    s.attendance.map((a) => a.created_at),
    s.cycle_started_at,
  );
  const status: FeeStatus = feeStatus(attended, s.classes_per_cycle);
  return {
    id: s.id,
    name: s.name,
    phone: s.phone,
    batchId: s.batch_id,
    batchName: s.batches?.name ?? "",
    classesPerCycle: s.classes_per_cycle,
    classesAttended: attended,
    status,
    feeDue: status === "due",
  };
}
