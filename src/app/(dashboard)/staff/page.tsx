import { StaffFilters } from "@/components/forms/StaffFilters";
import { StaffRowActions, StaffStatusSelect } from "@/components/forms/StaffActions";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StatCard } from "@/components/ui/StatCard";
import { requireUser } from "@/lib/auth";
import { initials, subjectTone } from "@/lib/subjectTone";
import { cn, formatDate } from "@/lib/utils";
import { staffSummary } from "@/services/attendance";
import { listMasters } from "@/services/masters";
import { listBatches, listStaff } from "@/services/people";

export default async function StaffPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  await requireUser(["admin"]);
  const { q, status } = await searchParams;
  const [allStaff, staff, batches, masters] = await Promise.all([listStaff(), listStaff({ q, status }), listBatches(), listMasters()]);
  const rows = await Promise.all(staff.map(async (s) => ({ ...s, summary: await staffSummary(s.id), batches: batches.filter((b) => b.staffId === s.id) })));

  // Subject suggestions: the "Subjects" master list plus anything already in use.
  const subjectMaster = masters.find((m) => m.name.toLowerCase() === "subjects")?.items.map((i) => i.name) ?? [];
  const subjects = [...new Set([...subjectMaster, ...allStaff.map((s) => s.subject)])].sort();

  const all = await Promise.all(allStaff.map((s) => staffSummary(s.id)));
  const avg = all.length ? Math.round(all.reduce((n, s) => n + s.percent, 0) / all.length) : 0;
  const active = allStaff.filter((s) => s.status === "active").length;

  return (
    <>
      <PageHeader title="Staff" subtitle="Your teaching team. Mark daily staff attendance on the Attendance page." />
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Teachers" value={allStaff.length} hint={`${new Set(allStaff.map((s) => s.subject)).size} subjects covered`} />
        <StatCard label="Active" value={active} tone="green" hint="Teaching this week" />
        <StatCard label="On leave" value={allStaff.length - active} tone="amber" />
        <StatCard label="Avg attendance" value={`${avg}%`} tone="rose" hint="Last 30 days" />
      </div>
      <StaffFilters q={q} status={status} subjects={subjects} />
      <DataTable
        rows={rows}
        empty="No teachers match your search"
        columns={[
          {
            header: "Teacher",
            cell: (s) => (
              <div className="flex items-center gap-3">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-full bg-gradient-to-br text-sm font-bold text-white shadow-sm", subjectTone(s.subject).avatar)}>{initials(s.name)}</span>
                <span>
                  <span className="block font-semibold text-slate-800">{s.name}</span>
                  <span className="block text-xs text-slate-500">Since {formatDate(s.joinedAt)}</span>
                </span>
              </div>
            ),
          },
          { header: "Subject", cell: (s) => <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1", subjectTone(s.subject).chip)}>{s.subject}</span> },
          {
            header: "Batches",
            cell: (s) => s.batches.length
              ? <div className="flex flex-wrap gap-1">{s.batches.map((b) => <span key={b.id} className="rounded-md bg-slate-100 px-2 py-0.5 text-xs text-slate-700">{b.name}</span>)}</div>
              : <span className="text-slate-400">—</span>,
          },
          { header: "Contact", cell: (s) => <>{s.email}<span className="block text-xs text-slate-500">{s.phone}</span></> },
          { header: "Attendance (30 days)", cell: (s) => <ProgressBar value={s.summary.percent} />, className: "min-w-40" },
          { header: "Status", cell: (s) => <StaffStatusSelect id={s.id} status={s.status} /> },
          { header: "Actions", cell: (s) => <StaffRowActions staff={{ id: s.id, name: s.name, subject: s.subject, email: s.email, phone: s.phone, status: s.status, joinedAt: s.joinedAt }} subjects={subjects} /> },
        ]}
      />
    </>
  );
}
