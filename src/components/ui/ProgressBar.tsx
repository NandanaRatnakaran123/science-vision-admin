import { cn } from "@/lib/utils";

export function ProgressBar({ value, tone }: { value: number; tone?: "good" | "warn" | "bad" }) {
  const t = tone ?? (value >= 85 ? "good" : value >= 75 ? "warn" : "bad");
  return (
    <div className="flex items-center gap-2">
      <div className="h-2 w-full min-w-16 overflow-hidden rounded-full bg-slate-100">
        <div className={cn("h-full rounded-full", t === "good" && "bg-emerald-500", t === "warn" && "bg-amber-500", t === "bad" && "bg-rose-500")} style={{ width: `${Math.min(100, value)}%` }} />
      </div>
      <span className="w-10 text-right text-xs font-semibold tabular-nums">{value}%</span>
    </div>
  );
}
