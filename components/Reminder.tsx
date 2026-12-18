import { whatsappLink } from "@/lib/phone";
import { reminderMessage } from "@/lib/whatsapp";
import type { Student } from "@/lib/types";

/** Opens WhatsApp with the reminder already typed. The teacher edits it if needed and taps Send. */
export default function Reminder({ student, className = "" }: { student: Student; className?: string }) {
  if (student.status === "ok") return null;
  const href = whatsappLink(student.phone, reminderMessage(student.name, student.classesPerCycle, student.status));
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`btn btn-small ${className}`}>
      WhatsApp reminder
    </a>
  );
}
