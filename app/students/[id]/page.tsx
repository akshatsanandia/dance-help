"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import StudentForm from "@/components/StudentForm";
import DeleteBox from "@/components/DeleteBox";
import Reminder from "@/components/Reminder";
import type { Student } from "@/lib/types";

export default function EditStudentPage() {
  const { id } = useParams<{ id: string }>();
  const [student, setStudent] = useState<Student | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Student>(`/api/students/${id}`).then(setStudent).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p role="alert" className="error">{error}</p>;
  if (!student) return <p className="hint">Loading…</p>;

  return (
    <div className="flex flex-col gap-5">
      <Link href="/students" className="min-h-11 text-sm font-semibold text-[var(--muted)]">← Students</Link>
      <h1 className="text-2xl font-bold">Edit student</h1>
      <Reminder student={student} className="btn-primary" />
      <StudentForm
        mode="edit"
        studentId={student.id}
        initial={{
          name: student.name,
          phone: student.phone,
          batchId: student.batchId ?? "",
          classesPerCycle: student.classesPerCycle,
          classesDone: student.classesAttended,
        }}
      />
      <hr className="border-[var(--line)]" />
      <DeleteBox
        label="Delete this student"
        warning={`Delete ${student.name}? Their attendance and payment history will be deleted too.`}
        endpoint={`/api/students/${student.id}`}
        backTo="/students"
      />
    </div>
  );
}
