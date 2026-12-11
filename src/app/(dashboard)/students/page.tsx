import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { StudentFilters } from "@/components/forms/StudentFilters";
import { StudentRowActions } from "@/components/forms/StudentActions";
import { StudentStatusSelect } from "@/components/forms/StudentStatusSelect";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { requireUser } from "@/lib/auth";
import { studentSummary } from "@/services/attendance";
import { listInvoices } from "@/services/payments";
import { listBatches, listStudents } from "@/services/people";
import { todayISO } from "@/lib/dates";

export default async function StudentsPage({ searchParams }: { searchParams: Promise<{ q?: string; batch?: string }> }) {
  const user = await requireUser(["admin", "staff"]);
  const isAdmin = user.role === "admin";
  const { q, batch } = await searchParams;
  const staffId = user.role === "staff" ? user.refId : undefined;
  const [batches, students] = await Promise.all([listBatches(staffId), listStudents({ q, batchId: batch, staffId })]);
  const batchOptions = batches.map((b) => ({ id: b.id, name: b.name }));
  const month = todayISO().slice(0, 7);
  const rows = await Promise.all(
    students.map(async (s) => ({
      ...s,
      batchName: batches.find((b) => b.id === s.batchId)?.name ?? "—",
      att: await studentSummary(s.id),
      invoice: (await listInvoices({ studentId: s.id, month }))[0],
    })),
  );
  type Row = (typeof rows)[number];

  const columns: Column<Row>[] = [
    { header: "Name", cell: (s) => <Link href={`/students/${s.id}`} className="font-medium text-brand hover:underline">{s.name}</Link> },
    { header: "Class", cell: (s) => s.grade },
    { header: "Batch", cell: (s) => s.batchName },
    { header: "Guardian", cell: (s) => <>{s.guardian}<span className="block text-xs text-slate-500">{s.phone}</span></> },
    { header: "Attendance", cell: (s) => <ProgressBar value={s.att.percent} />, className: "min-w-36" },
  ];
  if (isAdmin) columns.push({ header: "This month's fee", cell: (s) => s.invoice ? <Badge value={s.invoice.overdue ? "overdue" : s.invoice.status} /> : <span className="text-slate-400">—</span> });
  columns.push({ header: "Status", cell: (s) => isAdmin ? <StudentStatusSelect id={s.id} status={s.status} /> : <Badge value={s.status} /> });
  if (isAdmin) columns.push({ header: "Actions", cell: (s) => <StudentRowActions student={{ id: s.id, name: s.name, grade: s.grade, batchId: s.batchId, guardian: s.guardian, phone: s.phone, status: s.status, joinedAt: s.joinedAt }} batches={batchOptions} /> });

  return (
    <>
      <PageHeader title="Students" subtitle={`${rows.length} shown`} />
      <StudentFilters q={q} batch={batch} batches={batchOptions} canAdd={isAdmin} />
      <DataTable rows={rows} columns={columns} empty="No students match your search" />
    </>
  );
}
