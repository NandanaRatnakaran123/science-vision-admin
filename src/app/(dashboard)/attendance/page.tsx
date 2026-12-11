import Link from "next/link";
import { AttendanceMarker } from "@/components/forms/AttendanceMarker";
import { StaffAttendanceButtons } from "@/components/forms/StaffAttendanceButtons";
import { Badge } from "@/components/ui/Badge";
import { BarChart } from "@/components/ui/BarChart";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { Input, Select } from "@/components/ui/Field";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatCard } from "@/components/ui/StatCard";
import { requireUser } from "@/lib/auth";
import { todayISO } from "@/lib/dates";
import { formatDate } from "@/lib/utils";
import {
  batchAttendanceOn, batchSummary, dailyTrend, lowAttendance, staffAttendanceOn, staffRecords,
  staffSummary, studentRecords, studentSummary,
} from "@/services/attendance";
import { getBatch, getStudent, listBatches, listStaff, listStudents } from "@/services/people";
import type { StudentAttendanceStatus } from "@/types";

type SP = Promise<{ date?: string; batch?: string }>;

export default async function AttendancePage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser();
  const sp = await searchParams;
  const date = sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date) ? sp.date : todayISO();
  if (user.role === "student") return <StudentView studentId={user.refId!} />;
  return <ManageView role={user.role} staffId={user.refId} date={date} batchParam={sp.batch} />;
}

async function DateBatchPicker({ date, batchId, batches }: { date: string; batchId?: string; batches: { id: string; name: string }[] }) {
  return (
    <form method="get" className="mb-4 flex flex-wrap items-end gap-3">
      <label className="text-sm font-medium">Date<Input type="date" name="date" defaultValue={date} className="mt-1" /></label>
      <label className="text-sm font-medium">Batch
        <Select name="batch" defaultValue={batchId ?? ""} className="mt-1"><option value="">Select a batch…</option>{batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</Select>
      </label>
      <Button type="submit" variant="outline">Open</Button>
    </form>
  );
}

async function ManageView({ role, staffId, date, batchParam }: { role: "admin" | "staff"; staffId?: string; date: string; batchParam?: string }) {
  const batches = await listBatches(role === "staff" ? staffId : undefined);
  const ids = batches.map((b) => b.id);
  const batchId = batches.find((b) => b.id === batchParam)?.id ?? (role === "staff" ? batches[0]?.id : undefined);
  const batch = batchId ? await getBatch(batchId) : undefined;
  const weekday = new Date(`${date}T12:00:00`).getDay();

  const [students, existing, trend, low, rows] = await Promise.all([
    batchId ? listStudents({ batchId }) : Promise.resolve([]),
    batchId ? batchAttendanceOn(batchId, date) : Promise.resolve([]),
    dailyTrend(14, ids),
    lowAttendance(75, ids),
    Promise.all(batches.map(async (b) => ({ id: b.id, batch: b, summary: await batchSummary(b.id), today: await batchAttendanceOn(b.id, date) }))),
  ]);
  const initial = Object.fromEntries(existing.map((r) => [r.studentId, r.status])) as Record<string, StudentAttendanceStatus>;
  const staff = role === "admin" ? await listStaff() : [];
  const staffToday = role === "admin" ? await staffAttendanceOn(date) : [];
  const mine = role === "staff" && staffId ? await staffSummary(staffId) : null;
  const myRecs = role === "staff" && staffId ? (await staffRecords(staffId)).slice(0, 10) : [];
  const staffRows = await Promise.all(staff.map(async (s) => ({ ...s, summary: await staffSummary(s.id), today: staffToday.find((r) => r.staffId === s.id)?.status })));

  return (
    <>
      <PageHeader title="Attendance" subtitle={role === "admin" ? "Student and staff attendance across the centre." : "Mark attendance for your batches."} />

      <DateBatchPicker date={date} batchId={batchId} batches={batches} />

      {batch && (
        <section className="mb-8">
          <h2 className="mb-2 text-lg font-semibold text-brand-dark">{batch.name} · {formatDate(date)}</h2>
          {!batch.days.includes(weekday) && <p className="mb-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">This batch has no class scheduled on this weekday. You can still record attendance (for example, an extra class).</p>}
          <AttendanceMarker key={`${batch.id}-${date}-${existing.length}`} batchId={batch.id} date={date} students={students.map((s) => ({ id: s.id, name: s.name }))} initial={initial} alreadySaved={existing.length > 0} />
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Attendance, last 14 class days (%)" className="lg:col-span-2"><BarChart data={trend} /></Card>
        {mine ? (
          <Card title="My attendance (30 days)">
            <p className="text-3xl font-bold">{mine.percent}%</p>
            <p className="text-sm text-slate-500">{mine.present} present · {mine.leave} leave · {mine.absent} absent</p>
            <ul className="mt-3 space-y-1 text-sm">{myRecs.map((r) => (<li key={r.date} className="flex justify-between"><span>{formatDate(r.date)}</span><Badge value={r.status} /></li>))}</ul>
          </Card>
        ) : (
          <Card title="Students below 75%">
            {low.length === 0 ? <p className="text-sm text-slate-400">None.</p> : (
              <ul className="space-y-2 text-sm">{low.slice(0, 6).map(({ student, summary }) => (<li key={student.id} className="flex items-center justify-between"><Link href={`/students/${student.id}`} className="font-medium hover:text-brand">{student.name}</Link><Badge value="absent" label={`${summary.percent}%`} /></li>))}</ul>
            )}
          </Card>
        )}
      </div>

      <h2 className="mb-2 mt-8 text-lg font-semibold text-brand-dark">Batches, last 30 days</h2>
      <DataTable
        rows={rows}
        columns={[
          { header: "Batch", cell: (r) => <Link href={`/attendance?date=${date}&batch=${r.id}`} className="font-medium text-brand hover:underline">{r.batch.name}</Link> },
          { header: "Attendance", cell: (r) => <ProgressBar value={r.summary.percent} />, className: "min-w-40" },
          { header: `On ${formatDate(date)}`, cell: (r) => r.today.length ? <Badge value="present" label={`Marked (${r.today.filter((x) => x.status !== "absent").length}/${r.today.length})`} /> : r.batch.days.includes(weekday) ? <Badge value="pending" label="Not marked" /> : <span className="text-slate-400">No class</span> },
        ]}
      />

      {role === "admin" && (
        <>
          <h2 className="mb-2 mt-8 text-lg font-semibold text-brand-dark">Staff attendance · {formatDate(date)}</h2>
          <DataTable
            rows={staffRows}
            columns={[
              { header: "Staff", cell: (r) => <><span className="font-medium">{r.name}</span><span className="block text-xs text-slate-500">{r.subject}</span></> },
              { header: "30-day", cell: (r) => <ProgressBar value={r.summary.percent} />, className: "min-w-40" },
              { header: "Mark for this date", cell: (r) => <StaffAttendanceButtons staffId={r.id} date={date} current={r.today} /> },
            ]}
          />
        </>
      )}
    </>
  );
}

async function StudentView({ studentId }: { studentId: string }) {
  const [student, summary, recs] = await Promise.all([getStudent(studentId), studentSummary(studentId), studentRecords(studentId)]);
  const batch = student ? await getBatch(student.batchId) : undefined;
  return (
    <>
      <PageHeader title="My attendance" subtitle={batch?.name} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Attendance" value={`${summary.percent}%`} tone={summary.percent >= 75 ? "green" : "rose"} hint={summary.percent < 75 ? "Below the 75% target" : "Above the 75% target"} />
        <StatCard label="Present" value={summary.present} tone="green" />
        <StatCard label="Late" value={summary.late} tone="amber" />
        <StatCard label="Absent" value={summary.absent} tone="rose" />
      </div>
      <h2 className="mb-2 mt-8 text-lg font-semibold text-brand-dark">Recent classes</h2>
      <DataTable rows={recs.slice(0, 30).map((r) => ({ ...r, id: r.date }))} columns={[
        { header: "Date", cell: (r) => formatDate(r.date) },
        { header: "Status", cell: (r) => <Badge value={r.status} /> },
      ]} />
    </>
  );
}
