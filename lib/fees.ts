/** A fee is due once a student has attended at least as many classes as one fee cycle covers. */
export function isFeeDue(classesAttended: number, classesPerCycle: number): boolean {
  return classesAttended >= classesPerCycle;
}

/**
 * Classes that count toward the current fee cycle: only those marked after the
 * most recent payment. With no payment yet, every class counts.
 * Timestamps are ISO strings (or anything Date can parse).
 */
export function classesSincePayment(
  attendanceMarkedAt: string[],
  lastPaidAt: string | null,
): number {
  if (!lastPaidAt) return attendanceMarkedAt.length;
  const paid = new Date(lastPaidAt).getTime();
  return attendanceMarkedAt.filter((t) => new Date(t).getTime() > paid).length;
}

/** The newest payment time from a list, or null if there are none. */
export function latestPayment(paidAt: string[]): string | null {
  if (paidAt.length === 0) return null;
  return paidAt.reduce((a, b) => (new Date(a) >= new Date(b) ? a : b));
}
