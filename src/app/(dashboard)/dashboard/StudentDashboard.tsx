import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { studentSummary } from "@/services/attendance";
import { listAnnouncements } from "@/services/comms";
import { listExams, studentResults } from "@/services/exams";
import { getBatch, getStudent } from "@/services/people";
import { listInvoices } from "@/services/payments";
import { formatTime, monthLabel, todayISO, WEEKDAYS } from "@/lib/dates";
import { formatDate, formatINR, pct } from "@/lib/utils";

export async function StudentDashboard({ studentId, name }: { studentId: string; name: string }) {
  const student = await getStudent(studentId);
  if (!student) return <p>Student record not found.</p>;
  const today = todayISO();
  const [batch, att, invoices, results, exams, notices] = await Promise.all([
    getBatch(student.batchId), studentSummary(studentId), listInvoices({ studentId }), studentResults(studentId),
    listExams({ batchIds: [student.batchId] }), listAnnouncements("student"),
  ]);
  const due = invoices.filter((i) => i.due > 0);
  const dueTotal = due.reduce((s, i) => s + i.due, 0);
  const next = exams.filter((e) => e.date >= today).pop();
  const latest = results[0];

  return (
    <>
      <PageHeader title={`Hi, ${name.split(" ")[0]}`} subtitle={`${batch?.name ?? ""} · Class ${student.grade}`} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="My attendance" value={`${att.percent}%`} hint={`${att.absent} absences`} tone={att.percent >= 75 ? "green" : "rose"} />
        <StatCard label="Fees due" value={dueTotal ? formatINR(dueTotal) : "All paid"} hint={due.length ? `${due.length} invoice(s)` : undefined} tone={dueTotal ? "rose" : "green"} />
        <StatCard label="Latest result" value={latest ? `${pct(latest.marks, latest.exam.maxMarks)}%` : "—"} hint={latest?.exam.title} />
        <StatCard label="Next exam" value={next ? formatDate(next.date) : "None"} hint={next?.title} tone="amber" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="My class schedule" className="lg:col-span-2">
          {batch && (
            <p className="text-sm">
              <span className="font-semibold">{batch.days.map((d) => WEEKDAYS[d]).join(", ")}</span> · {formatTime(batch.start)} – {formatTime(batch.end)} · {batch.room}
            </p>
          )}
          <Link href="/timetable" className="mt-3 inline-block text-sm font-semibold text-brand">Open timetable →</Link>
        </Card>
        <Card title="Fees" action={<Link href="/payments" className="text-sm font-semibold text-brand">All payments →</Link>}>
          {invoices.slice(0, 3).map((i) => (
            <div key={i.id} className="flex items-center justify-between py-1.5 text-sm">
              <span>{monthLabel(i.month)}</span>
              <Badge value={i.overdue ? "overdue" : i.status} />
            </div>
          ))}
        </Card>
      </div>

      <Card title="Announcements" className="mt-6">
        <ul className="space-y-3 text-sm">
          {notices.slice(0, 3).map((n) => (<li key={n.id}><p className="font-semibold">{n.title} <span className="font-normal text-slate-400">· {formatDate(n.publishedAt)}</span></p><p className="text-slate-500">{n.body}</p></li>))}
        </ul>
      </Card>
    </>
  );
}
