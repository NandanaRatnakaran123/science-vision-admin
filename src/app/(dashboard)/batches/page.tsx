import Link from "next/link";
import { AddBatchButton, BatchCardActions, type BatchFormOptions } from "@/components/forms/BatchActions";
import { Icon } from "@/components/ui/Icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCard } from "@/components/ui/StatCard";
import { requireUser } from "@/lib/auth";
import { formatTime, WEEKDAYS } from "@/lib/dates";
import { initials } from "@/lib/subjectTone";
import { cn, formatINR } from "@/lib/utils";
import { batchSummary } from "@/services/attendance";
import { listBatches, listCourses, listStaff, listStudents } from "@/services/people";

/** One header gradient per course, all in the brand's blue family. */
const COURSE_BG = [
  "from-cyan-700 via-cyan-600 to-sky-500",
  "from-sky-700 via-sky-600 to-cyan-500",
  "from-teal-700 via-teal-600 to-cyan-500",
  "from-blue-700 via-blue-600 to-sky-500",
  "from-indigo-700 via-indigo-600 to-sky-500",
];
function courseBg(slug: string, slugs: string[]) {
  const i = slugs.indexOf(slug);
  return COURSE_BG[(i < 0 ? 0 : i) % COURSE_BG.length];
}

/** Attendance as a small ring: green / amber / rose like the progress bars. */
function Ring({ value }: { value: number }) {
  const colour = value >= 85 ? "#10b981" : value >= 75 ? "#f59e0b" : "#f43f5e";
  return (
    <div className="relative grid size-14 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(${colour} ${value * 3.6}deg, #e2e8f0 0deg)` }} role="img" aria-label={`Attendance ${value}%`}>
      <div className="grid size-11 place-items-center rounded-full bg-white text-xs font-bold tabular-nums text-slate-800">{value}%</div>
    </div>
  );
}

export default async function BatchesPage() {
  const user = await requireUser(["admin", "staff"]);
  const isAdmin = user.role === "admin";
  const [batches, courses, staff] = await Promise.all([listBatches(user.role === "staff" ? user.refId : undefined), listCourses(), listStaff()]);
  const slugs = courses.map((c) => c.slug);
  const cards = await Promise.all(batches.map(async (b) => ({
    b, course: courses.find((c) => c.slug === b.courseSlug), tutor: staff.find((s) => s.id === b.staffId),
    count: (await listStudents({ batchId: b.id })).length, att: await batchSummary(b.id),
  })));
  const options: BatchFormOptions = {
    courses: courses.map((c) => ({ slug: c.slug, title: c.title })),
    tutors: staff.map((s) => ({ id: s.id, name: s.name, subject: s.subject })),
  };
  const totalStudents = cards.reduce((n, c) => n + c.count, 0);
  const avgAtt = cards.length ? Math.round(cards.reduce((n, c) => n + c.att.percent, 0) / cards.length) : 0;

  return (
    <>
      <PageHeader title={isAdmin ? "Batches" : "My batches"} subtitle="Courses follow the Science Vision website." action={isAdmin ? <AddBatchButton options={options} /> : undefined} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Batches" value={cards.length} hint={`${new Set(batches.map((b) => b.courseSlug)).size} courses`} />
        <StatCard label="Students enrolled" value={totalStudents} tone="green" />
        <StatCard label="Avg attendance" value={`${avgAtt}%`} tone="amber" hint="Last 30 days" />
      </div>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ b, course, tutor, count, att }) => (
          <article key={b.id} className="group flex flex-col overflow-hidden rounded-2xl border border-brand/10 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
            <header className={cn("relative overflow-hidden bg-gradient-to-br p-5 text-white", courseBg(b.courseSlug, slugs))}>
              <div aria-hidden className="absolute -top-10 -right-10 size-32 rounded-full bg-white/10" />
              <div aria-hidden className="absolute -bottom-12 left-1/3 size-24 rounded-full bg-white/10" />
              <div className="relative flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold tracking-wide text-white/80 uppercase">{course?.title ?? "Course"}</p>
                  <h3 className="mt-1 truncate text-xl font-bold">{b.name}</h3>
                  <p className="text-sm text-white/80">{course?.classes}</p>
                </div>
                {isAdmin && <BatchCardActions batch={b} options={options} />}
              </div>
              <div className="relative mt-4 flex gap-1" aria-label={`Meets on ${b.days.map((d) => WEEKDAYS[d]).join(", ")}`}>
                {WEEKDAYS.map((d, i) => (
                  <span key={d} className={cn("grid size-8 place-items-center rounded-full text-[11px] font-semibold", b.days.includes(i) ? "bg-white text-brand-dark shadow" : "bg-white/10 text-white/60")}>{d.slice(0, 2)}</span>
                ))}
              </div>
            </header>

            <div className="flex flex-1 flex-col gap-4 p-5">
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5"><Icon name="clock" className="size-4 text-brand" />{formatTime(b.start)} – {formatTime(b.end)}</span>
                <span className="inline-flex items-center gap-1.5"><Icon name="pin" className="size-4 text-brand" />{b.room}</span>
              </div>

              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-full bg-brand-soft text-sm font-bold text-brand-dark">{tutor ? initials(tutor.name) : "?"}</span>
                <div className="min-w-0 text-sm">
                  <p className="font-semibold text-slate-800">{tutor?.name ?? "No tutor"}</p>
                  <p className="text-xs text-slate-500">{tutor?.subject ?? "Assign one with Edit"}</p>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-3">
                <Link href={`/students?batch=${b.id}`} className="text-center hover:text-brand">
                  <p className="text-xl font-bold text-brand-dark">{count}</p>
                  <p className="text-xs text-slate-500">Students</p>
                </Link>
                {isAdmin && (
                  <div className="text-center">
                    <p className="text-xl font-bold text-slate-800">{formatINR(b.monthlyFee)}</p>
                    <p className="text-xs text-slate-500">Per month</p>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <Ring value={att.percent} />
                  <p className="text-xs leading-tight text-slate-500">Attendance<br />30 days</p>
                </div>
              </div>
            </div>
          </article>
        ))}
        {cards.length === 0 && <p className="text-slate-400">No batches yet.</p>}
      </div>
    </>
  );
}
