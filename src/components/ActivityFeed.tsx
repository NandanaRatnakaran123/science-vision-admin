import Link from "next/link";
import type { Activity, ActivityType } from "@/types";
import { timeAgo } from "@/lib/dates";
import { cn } from "@/lib/utils";

const TYPE: Record<ActivityType, { label: string; tone: string }> = {
  class: { label: "Class", tone: "text-cyan-700" },
  exam: { label: "Exam", tone: "text-violet-700" },
  event: { label: "Event", tone: "text-rose-700" },
  admission: { label: "Admission", tone: "text-emerald-700" },
  payment: { label: "Payment", tone: "text-amber-700" },
  attendance: { label: "Attendance", tone: "text-sky-700" },
  notice: { label: "Notice", tone: "text-slate-700" },
};
export const ACTIVITY_TYPES = Object.entries(TYPE).map(([value, t]) => ({ value, label: t.label }));

export function ActivityFeed({ items, moreHref }: { items: Activity[]; moreHref?: string }) {
  if (items.length === 0) return <p className="py-4 text-center text-sm text-slate-400">No activity yet</p>;
  return (
    <>
      <ol className="space-y-4">
        {items.map((a) => (
          <li key={a.id} className="flex gap-3">
            <span className={cn("mt-0.5 w-20 shrink-0 text-xs font-semibold", TYPE[a.type].tone)}>{TYPE[a.type].label}</span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-800">{a.title}</p>
              <p className="text-sm text-slate-500">{a.detail}</p>
              <p className="mt-0.5 text-xs text-slate-400">{a.actor} · {timeAgo(a.at)}</p>
            </div>
          </li>
        ))}
      </ol>
      {moreHref && <Link href={moreHref} className="mt-4 inline-block text-sm font-semibold text-brand">View all activities →</Link>}
    </>
  );
}
