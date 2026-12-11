import Link from "next/link";
import { ActivityFeed } from "@/components/ActivityFeed";
import { BarChart } from "@/components/ui/BarChart";
import { Card } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { centreSummary, dailyTrend, lowAttendance, pendingToday, staffAttendanceOn } from "@/services/attendance";
import { listActivities, listEnquiries } from "@/services/comms";
import { listStaff, listStudents } from "@/services/people";
import { monthlyCollection, paymentSummary } from "@/services/payments";
import { todayISO } from "@/lib/dates";
import { formatINR } from "@/lib/utils";

export async function AdminDashboard() {
  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const [students, staff, att, trend, fees, collection, pending, low, activities, enquiries, staffToday] = await Promise.all([
    listStudents(), listStaff(), centreSummary(30), dailyTrend(14), paymentSummary(thisMonth), monthlyCollection(),
    pendingToday(today), lowAttendance(75), listActivities({ limit: 6 }), listEnquiries(), staffAttendanceOn(today),
  ]);
  const allFees = await paymentSummary();
  const newEnquiries = enquiries.filter((e) => e.status === "new");
  const staffPresent = staffToday.filter((s) => s.status === "present").length;

  return (
    <>
      <PageHeader title="Dashboard" subtitle="How the centre is doing today." />
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Active students" value={students.filter((s) => s.status === "active").length} hint={`${staff.length} staff members`} />
        <StatCard label="Attendance (30 days)" value={`${att.percent}%`} hint={`${att.absent} absences recorded`} tone="green" />
        <StatCard label="Collected this month" value={formatINR(fees.collected)} hint={`${formatINR(fees.outstanding)} still to collect`} tone="amber" />
        <StatCard label="Overdue fees" value={formatINR(allFees.overdueAmount)} hint={`${allFees.overdueCount} invoices`} tone="rose" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Student attendance, last 14 class days (%)" className="lg:col-span-2"><BarChart data={trend} /></Card>
        <Card title="Needs attention">
          <ul className="space-y-3 text-sm">
            <li className="flex justify-between gap-2"><span>Batches with attendance not marked today</span><Link href="/attendance" className="font-bold text-rose-600">{pending.length}</Link></li>
            <li className="flex justify-between gap-2"><span>Students below 75% attendance</span><Link href="/attendance" className="font-bold text-rose-600">{low.length}</Link></li>
            <li className="flex justify-between gap-2"><span>Overdue fee invoices</span><Link href="/payments?status=overdue" className="font-bold text-rose-600">{allFees.overdueCount}</Link></li>
            <li className="flex justify-between gap-2"><span>New admission enquiries</span><Link href="/enquiries" className="font-bold text-rose-600">{newEnquiries.length}</Link></li>
            <li className="flex justify-between gap-2"><span>Staff present today</span><Link href="/attendance" className="font-bold text-slate-700">{staffToday.length ? `${staffPresent}/${staff.length}` : "not marked"}</Link></li>
          </ul>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <Card title="Fees collected per month (₹ thousand)">
          <BarChart data={collection.map((c) => ({ label: c.label, value: Math.round(c.collected / 1000) }))} max={Math.max(1, ...collection.map((c) => Math.round(c.billed / 1000)))} unit="k" />
          <p className="mt-2 text-xs text-slate-400">Bars scale to the amount billed.</p>
        </Card>
        <Card title="Lowest attendance">
          {low.length === 0 ? <p className="text-sm text-slate-400">Everyone is above 75%.</p> : (
            <ul className="space-y-2 text-sm">
              {low.slice(0, 5).map(({ student, summary }) => (
                <li key={student.id} className="flex items-center justify-between gap-2">
                  <Link href={`/students/${student.id}`} className="font-medium hover:text-brand">{student.name}</Link>
                  <Badge value="absent" label={`${summary.percent}%`} />
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Recent activities"><ActivityFeed items={activities} moreHref="/activities" /></Card>
      </div>
    </>
  );
}
