"use client";
import { useTransition } from "react";
import { setStudentStatusAction } from "@/app/actions";
import { cn } from "@/lib/utils";
import type { Student } from "@/types";

export function StudentStatusSelect({ id, status }: { id: string; status: Student["status"] }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label="Student status"
      value={status}
      disabled={pending}
      onChange={(e) => start(async () => { await setStudentStatusAction(id, e.target.value as Student["status"]); })}
      className={cn(
        "cursor-pointer rounded-full border-0 py-0.5 pr-7 pl-2.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-brand/30 disabled:opacity-50",
        status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600",
      )}
    >
      <option value="active">Active</option>
      <option value="inactive">Inactive</option>
    </select>
  );
}
