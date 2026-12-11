import Link from "next/link";
import { ActivityFeed } from "@/components/ActivityFeed";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { centreSummary, lowAttendance, pendingToday, staffSummary } from "@/services/attendance";
import { listActivities, listAnnouncements } from "@/services/comms";
import { listExams } from "@/services/exams";
import { listBatches, listStudents } from "@/services/people";
import { formatTime, todayISO, WEEKDAYS } from "@/lib/dates";
import { formatDate } from "@/lib/utils";

export async function StaffDashboard({ staffId, name }: { staffId: string; name: string }) {
  const today = todayISO();
  const weekday = new Date().getDay();
  const batches = await listBatches(staffId);
  const ids = batches.map((b) => b.id);
  const [students, att, mine, pending, low, exams, activities, notices] = await Promise.all([
    listStudents({ staffId }), centreSummary(30, ids), staffSummary(staffId), pendingToday(today, staffId),
    lowAttendance(75, ids), listExams({ batchIds: ids }), listActivities({ limit: 6, batchIds: ids }), listAnnouncements("staff"),
  ]);
  const todays = batches.filter((b) => b.days.includes(weekday));
  const upcoming = exams.filter((e) => e.date >= today).reverse().slice(0, 4);

  return (
    <>
      <PageHeader title={`Welcome, ${name.split(" ")[0]}`} subtitle={`${WEEKDAYS[weekday]}, ${formatDate(today)}`} />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="My batches" value={batches.length} hint={`${students.length} students`} />
        <StatCard label="Class attendance (30 days)" value={`${att.percent}%`} tone="green" />
        <StatCard label="My attendance (30 days)" value={`${mine.percent}%`} hint={`${mine.leave} leave, ${mine.absent} absent`} tone="amber" />
        <StatCard label="To mark today" value={pending.length} hint="attendance pending" tone="rose" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Today's classes" className="lg:col-span-2" action={<Link href="/attendance" className="text-sm font-semibold text-brand">Mark attendance →</Link>}>
          {todays.length === 0 ? <p className="text-sm text-slate-400">No classes scheduled today.</p> : (
            <ul className="divide-y divide-slate-100">
              {todays.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-semibold">{b.name}</p>
                    <p className="text-sm text-slate-500">{formatTime(b.start)} – {formatTime(b.end)} · {b.room}</p>
                  </div>
                  {pending.some((p) => p.id === b.id) ? <Badge value="pending" label="Attendance pending" /> : <Badge value="present" label="Marked" />}
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Upcoming exams">
          {upcoming.length === 0 ? <p className="text-sm text-slate-400">None scheduled.</p> : (
            <ul className="space-y-2 text-sm">
              {upcoming.map((e) => (
                <li key={e.id} className="flex justify-between gap-2"><Link href={`/exams/${e.id}`} className="font-medium hover:text-brand">{e.title}</Link><span className="text-slate-500">{formatDate(e.date)}</span></li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Students below 75% attendance">
          {low.length === 0 ? <p className="text-sm text-slate-400">Everyone is above 75%.</p> : (
            <ul className="space-y-2 text-sm">
              {low.map(({ student, summary }) => (
                <li key={student.id} className="flex items-center justify-between gap-2"><Link href={`/students/${student.id}`} className="font-medium hover:text-brand">{student.name}</Link><Badge value="absent" label={`${summary.percent}%`} /></li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Announcements">
          <ul className="space-y-3 text-sm">
            {notices.slice(0, 3).map((n) => (<li key={n.id}><p className="font-semibold">{n.title}</p><p className="text-slate-500">{n.body}</p></li>))}
          </ul>
        </Card>
        <Card title="Batch activity"><ActivityFeed items={activities} moreHref="/activities" /></Card>
      </div>
    </>
  );
}
