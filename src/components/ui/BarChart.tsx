/** Dependency-free vertical bar chart. `value` is a % (0-100) unless `max` is given. */
export function BarChart({ data, max = 100, unit = "%", height = 140 }: { data: { label: string; value: number }[]; max?: number; unit?: string; height?: number }) {
  if (data.length === 0) return <p className="py-6 text-center text-sm text-slate-400">No data yet</p>;
  return (
    <div role="img" aria-label="Bar chart" className="flex items-end gap-1.5" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1" title={`${d.label}: ${d.value}${unit}`}>
          <span className="text-[10px] font-medium text-slate-500">{d.value}{unit}</span>
          <div className="w-full rounded-t bg-gradient-to-t from-cyan-700 to-cyan-400" style={{ height: `${Math.max(2, (d.value / max) * 100) * 0.72}%` }} />
          <span className="w-full truncate text-center text-[10px] text-slate-400">{d.label}</span>
        </div>
      ))}
    </div>
  );
}
