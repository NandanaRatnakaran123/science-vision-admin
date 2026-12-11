import Link from "next/link";
import { addExamAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/ActionForm";
import { Badge } from "@/components/ui/Badge";
import { DataTable } from "@/components/ui/DataTable";
import { Field, Input, Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { formatDate, pct } from "@/lib/utils";
import { listExams, studentResults } from "@/services/exams";
import { getStudent, listBatches } from "@/services/people";
import { todayISO } from "@/lib/dates";

export default async function ExamsPage() {
  const user = await requireUser();
  if (user.role === "student") return <StudentExams studentId={user.refId!} />;
  const batches = await listBatches(user.role === "staff" ? user.refId : undefined);
  const exams = await listExams({ batchIds: batches.map((b) => b.id) });
  const batchName = (id: string) => batches.find((b) => b.id === id)?.name ?? id;
  return (
    <>
      <PageHeader title="Exams" subtitle="Schedule tests and enter marks." />
      <DataTable rows={exams} columns={[
        { header: "Exam", cell: (e) => <Link href={`/exams/${e.id}`} className="font-medium text-brand hover:underline">{e.title}</Link> },
        { header: "Batch", cell: (e) => batchName(e.batchId) },
        { header: "Date", cell: (e) => formatDate(e.date) },
        { header: "Max marks", cell: (e) => e.maxMarks },
        { header: "Average", cell: (e) => e.avg === null ? <Badge value="upcoming" label={e.date >= todayISO() ? "Upcoming" : "No marks yet"} /> : `${e.avg} (${e.avgPercent}%)` },
      ]} />
      <details className="mt-8 rounded-xl border border-brand/10 bg-white p-5 shadow-sm">
        <summary className="cursor-pointer font-semibold text-brand-dark">Schedule an exam</summary>
        <ActionForm action={addExamAction} submitLabel="Schedule" className="mt-4 grid max-w-xl gap-3 sm:grid-cols-2">
          <>
            <>
              <Field label="Title" name="title"><Input name="title" required placeholder="e.g. Unit Test 3" /></Field>
              <Field label="Batch" name="batchId"><Select name="batchId" required defaultValue=""><option value="" disabled>Choose…</option>{batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select></Field>
              <Field label="Date" name="date"><Input name="date" type="date" required /></Field>
              <Field label="Max marks" name="maxMarks"><Input name="maxMarks" type="number" min={1} defaultValue={50} required /></Field>
            </>
          </>
        </ActionForm>
      </details>
    </>
  );
}

async function StudentExams({ studentId }: { studentId: string }) {
  const student = await getStudent(studentId);
  const [results, exams] = await Promise.all([studentResults(studentId), listExams({ batchIds: student ? [student.batchId] : [] })]);
  const upcoming = exams.filter((e) => e.date >= todayISO() && e.resultCount === 0);
  return (
    <>
      <PageHeader title="Exams & results" />
      <h2 className="mb-2 text-lg font-semibold text-brand-dark">Upcoming</h2>
      <DataTable rows={upcoming} empty="No exams scheduled" columns={[
        { header: "Exam", cell: (e) => <span className="font-medium">{e.title}</span> },
        { header: "Date", cell: (e) => formatDate(e.date) },
        { header: "Max marks", cell: (e) => e.maxMarks },
      ]} />
      <h2 className="mb-2 mt-8 text-lg font-semibold text-brand-dark">My results</h2>
      <DataTable rows={results.map((r) => ({ ...r, id: r.examId }))} columns={[
        { header: "Exam", cell: (r) => <span className="font-medium">{r.exam.title}</span> },
        { header: "Date", cell: (r) => formatDate(r.exam.date) },
        { header: "Marks", cell: (r) => `${r.marks} / ${r.exam.maxMarks}` },
        { header: "Percent", cell: (r) => `${pct(r.marks, r.exam.maxMarks)}%` },
      ]} />
    </>
  );
}
