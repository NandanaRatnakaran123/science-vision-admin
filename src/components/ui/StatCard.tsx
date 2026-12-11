import { cn } from "@/lib/utils";

const tones = {
  brand: "from-cyan-700 to-cyan-500",
  rose: "from-rose-600 to-rose-400",
  green: "from-emerald-600 to-emerald-400",
  amber: "from-amber-500 to-amber-400",
} as const;

export function StatCard({ label, value, hint, tone = "brand" }: { label: string; value: string | number; hint?: string; tone?: keyof typeof tones }) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-brand/10 bg-white p-5 shadow-sm">
      <div className={cn("absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b", tones[tone])} />
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-bold text-slate-900">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}
