/** A fee is due once a student has attended at least as many classes as one fee cycle covers. */
export function isFeeDue(classesAttended: number, classesPerCycle: number): boolean {
  return classesAttended >= classesPerCycle;
}
