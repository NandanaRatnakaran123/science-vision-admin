import { cn } from "@/lib/utils";

const tones: Record<string, string> = {
  paid: "bg-emerald-100 text-emerald-700",
  present: "bg-emerald-100 text-emerald-700",
  active: "bg-emerald-100 text-emerald-700",
  enrolled: "bg-emerald-100 text-emerald-700",
  partial: "bg-amber-100 text-amber-700",
  late: "bg-amber-100 text-amber-700",
  leave: "bg-amber-100 text-amber-700",
  "on-leave": "bg-amber-100 text-amber-700",
  contacted: "bg-sky-100 text-sky-700",
  upcoming: "bg-sky-100 text-sky-700",
  pending: "bg-slate-200 text-slate-700",
  new: "bg-rose-100 text-rose-700",
  absent: "bg-rose-100 text-rose-700",
  overdue: "bg-rose-100 text-rose-700",
  inactive: "bg-slate-200 text-slate-600",
  closed: "bg-slate-200 text-slate-600",
};

export function Badge({ value, label }: { value: string; label?: string }) {
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize", tones[value] ?? "bg-slate-100 text-slate-700")}>{label ?? value.replace("-", " ")}</span>;
}
