import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { requireUser } from "@/lib/auth";
import { monthLabel } from "@/lib/dates";
import { formatDate, formatINR, pct } from "@/lib/utils";
import { studentRecords, studentSummary } from "@/services/attendance";
import { studentResults } from "@/services/exams";
import { listInvoices } from "@/services/payments";
import { getBatch, getStudent } from "@/services/people";

export default async function StudentDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser(["admin", "staff"]);
  const { id } = await params;
  const student = await getStudent(id);
  if (!student) notFound();
  const batch = await getBatch(student.batchId);
  if (user.role === "staff" && batch?.staffId !== user.refId) notFound();
  const [att, recs, results, invoices] = await Promise.all([
    studentSummary(id), studentRecords(id), studentResults(id), user.role === "admin" ? listInvoices({ studentId: id }) : Promise.resolve([]),
  ]);

  return (
    <>
      <PageHeader title={student.name} subtitle={`Class ${student.grade} · ${batch?.name} · joined ${formatDate(student.joinedAt)}`} action={<Link href="/students" className="text-sm font-semibold text-brand">← All students</Link>} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Attendance" value={`${att.percent}%`} tone={att.percent >= 75 ? "green" : "rose"} hint={`${att.absent} absent, ${att.late} late`} />
        <StatCard label="Guardian" value={student.guardian} hint={student.phone} />
        <StatCard label="Status" value={student.status === "active" ? "Active" : "Inactive"} tone={student.status === "active" ? "green" : "amber"} />
        <StatCard label="Exams taken" value={results.length} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Exam results">
          <ul className="space-y-2 text-sm">
            {results.length === 0 && <li className="text-slate-400">No results yet.</li>}
            {results.map((r) => (<li key={r.examId} className="flex justify-between"><span>{r.exam.title} <span className="text-slate-400">· {formatDate(r.exam.date)}</span></span><span className="font-semibold">{r.marks}/{r.exam.maxMarks} ({pct(r.marks, r.exam.maxMarks)}%)</span></li>))}
          </ul>
        </Card>
        <Card title="Recent attendance">
          <ul className="space-y-1.5 text-sm">
            {recs.slice(0, 8).map((r) => (<li key={r.date} className="flex justify-between"><span>{formatDate(r.date)}</span><Badge value={r.status} /></li>))}
          </ul>
        </Card>
      </div>
      {user.role === "admin" && (
        <>
          <h2 className="mb-2 mt-8 text-lg font-semibold text-brand-dark">Fees</h2>
          <DataTable rows={invoices} columns={[
            { header: "Month", cell: (i) => monthLabel(i.month) },
            { header: "Amount", cell: (i) => formatINR(i.amount) },
            { header: "Paid", cell: (i) => formatINR(i.paid) },
            { header: "Status", cell: (i) => <Badge value={i.overdue ? "overdue" : i.status} /> },
            { header: "Receipt", cell: (i) => i.receiptNo ?? "—" },
          ]} />
        </>
      )}
    </>
  );
}
