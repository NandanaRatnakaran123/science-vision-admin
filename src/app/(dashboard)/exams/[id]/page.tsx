import Link from "next/link";
import { notFound } from "next/navigation";
import { MarksEditor } from "@/components/forms/MarksEditor";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { examResults, getExam } from "@/services/exams";
import { getBatch, listStudents } from "@/services/people";

export default async function ExamDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["admin", "staff"]);
  const { id } = await params;
  const exam = await getExam(id);
  if (!exam) notFound();
  const batch = await getBatch(exam.batchId);
  if (user.role === "staff" && batch?.staffId !== user.refId) notFound();
  const [students, results] = await Promise.all([listStudents({ batchId: exam.batchId }), examResults(id)]);
  return (
    <>
      <PageHeader title={exam.title} subtitle={`${batch?.name} · ${formatDate(exam.date)} · out of ${exam.maxMarks}`} action={<Link href="/exams" className="text-sm font-semibold text-brand">← All exams</Link>} />
      <MarksEditor examId={exam.id} maxMarks={exam.maxMarks} students={students.map((s) => ({ id: s.id, name: s.name }))} initial={Object.fromEntries(results.map((r) => [r.studentId, r.marks]))} />
    </>
  );
}
