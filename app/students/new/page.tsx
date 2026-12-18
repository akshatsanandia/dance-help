import Link from "next/link";
import StudentForm from "@/components/StudentForm";

export default function NewStudentPage() {
  return (
    <div className="flex flex-col gap-5">
      <Link href="/students" className="min-h-11 text-sm font-semibold text-[var(--muted)]">← Students</Link>
      <h1 className="text-2xl font-bold">New student</h1>
      <StudentForm mode="new" />
    </div>
  );
}
