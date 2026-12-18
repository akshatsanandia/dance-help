export type FeeStatus = "due" | "soon" | "ok";

/** A fee is due once a student has attended at least as many classes as one fee cycle covers. */
export function isFeeDue(classesAttended: number, classesPerCycle: number): boolean {
  return classesAttended >= classesPerCycle;
}

/**
 * "due": the cycle is complete. "soon": exactly one class left (only for cycles
 * longer than one class). Otherwise "ok".
 */
export function feeStatus(classesAttended: number, classesPerCycle: number): FeeStatus {
  if (isFeeDue(classesAttended, classesPerCycle)) return "due";
  if (classesPerCycle > 1 && classesPerCycle - classesAttended === 1) return "soon";
  return "ok";
}

/**
 * Classes counted in the student's current fee cycle: the classes they had
 * already done when they were added (or when the count was last corrected),
 * plus every class marked after the cycle started.
 * Timestamps are ISO strings (or anything Date can parse).
 */
export function classesInCycle(
  openingClasses: number,
  attendanceMarkedAt: string[],
  cycleStartedAt: string,
): number {
  const start = new Date(cycleStartedAt).getTime();
  const marked = attendanceMarkedAt.filter((t) => new Date(t).getTime() > start).length;
  return Math.max(0, openingClasses + marked);
}
