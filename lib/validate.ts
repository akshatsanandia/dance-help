import { normalizePhone } from "./phone.ts";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export type StudentInput = {
  name: string;
  phone: string;
  batchId: string | null;
  classesPerCycle: number;
  classesDone: number;
};

export function parseStudentInput(body: unknown): { error: string } | { value: StudentInput } {
  const b = (body ?? {}) as Record<string, unknown>;
  const name = String(b.name ?? "").trim();
  if (!name) return { error: "Name is required" };
  if (name.length > 100) return { error: "Name is too long" };

  const phone = normalizePhone(String(b.phone ?? ""));
  if (!phone) return { error: "Enter a valid phone number, like 98765 43210 or +44 7700 900123" };

  const classesPerCycle = Number(b.classesPerCycle);
  if (!Number.isInteger(classesPerCycle) || classesPerCycle < 1 || classesPerCycle > 100) {
    return { error: "Classes per fee must be a whole number from 1 to 100" };
  }

  const rawDone = b.classesDone === undefined || b.classesDone === "" ? 0 : Number(b.classesDone);
  if (!Number.isInteger(rawDone) || rawDone < 0 || rawDone > 200) {
    return { error: "Classes already done must be a whole number, 0 or more" };
  }

  return {
    value: {
      name,
      phone,
      batchId: b.batchId ? String(b.batchId) : null,
      classesPerCycle,
      classesDone: rawDone,
    },
  };
}

export type BatchInput = { name: string; days: string[]; time: string };

export function parseBatchInput(body: unknown): { error: string } | { value: BatchInput } {
  const b = (body ?? {}) as Record<string, unknown>;
  const name = String(b.name ?? "").trim();
  const time = String(b.time ?? "").slice(0, 5);
  const days: string[] = Array.isArray(b.days)
    ? DAYS.filter((d) => (b.days as unknown[]).includes(d))
    : [];
  if (!name) return { error: "Batch name is required" };
  if (name.length > 100) return { error: "Batch name is too long" };
  if (days.length === 0) return { error: "Pick at least one day" };
  if (!/^\d{2}:\d{2}$/.test(time)) return { error: "Class time is required" };
  return { value: { name, days, time } };
}
