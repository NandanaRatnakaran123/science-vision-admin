import Link from "next/link";
import { cn } from "@/lib/utils";

/** Server-rendered filter pills driven by a query-string param. */
export function FilterPills({ basePath, param, current, options, extra = {} }: {
  basePath: string; param: string; current?: string; options: { value: string; label: string }[]; extra?: Record<string, string | undefined>;
}) {
  const href = (value: string) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(extra)) if (v) sp.set(k, v);
    if (value) sp.set(param, value);
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Link key={o.value} href={href(o.value)} className={cn("rounded-full border px-3 py-1 text-sm font-medium", (current ?? "") === o.value ? "border-brand bg-brand text-white" : "border-brand/20 bg-white text-brand hover:bg-brand-soft")}>
          {o.label}
        </Link>
      ))}
    </div>
  );
}
