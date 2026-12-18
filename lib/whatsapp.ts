import type { FeeStatus } from "./fees";

/** The first draft of the reminder. The teacher can edit it in WhatsApp before sending. */
export function reminderMessage(name: string, classesPerCycle: number, status: FeeStatus): string {
  const first = name.trim().split(/\s+/)[0] || name;
  if (status === "due") {
    return `Hi ${first}, your ${classesPerCycle} classes for this fee cycle are done, so the next fee is due. Please let me know once it's paid. Thank you!`;
  }
  return `Hi ${first}, just a reminder: you have 1 class left in this fee cycle, and the next fee will be due after that. Thank you!`;
}
