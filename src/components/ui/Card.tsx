import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Card({ title, action, children, className }: { title?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-xl border border-brand/10 bg-white p-5 shadow-sm", className)}>
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h2 className="text-sm font-semibold text-slate-600">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
