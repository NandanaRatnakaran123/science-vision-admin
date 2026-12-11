"use client";
import { useTransition } from "react";
import { setStaffAttendanceAction } from "@/app/actions";
import { cn } from "@/lib/utils";
import type { StaffAttendanceStatus } from "@/types";

const OPTIONS: { value: StaffAttendanceStatus; label: string; on: string }[] = [
  { value: "present", label: "Present", on: "bg-emerald-600 text-white" },
  { value: "leave", label: "Leave", on: "bg-amber-500 text-white" },
  { value: "absent", label: "Absent", on: "bg-rose-600 text-white" },
];

export function StaffAttendanceButtons({ staffId, date, current }: { staffId: string; date: string; current?: StaffAttendanceStatus }) {
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label="Staff attendance" className="flex gap-1">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          disabled={pending}
          aria-pressed={current === o.value}
          onClick={() => start(async () => { await setStaffAttendanceAction(date, staffId, o.value); })}
          className={cn("cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold disabled:opacity-50", current === o.value ? `${o.on} border-transparent` : "border-slate-200 text-slate-500 hover:bg-slate-50")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
