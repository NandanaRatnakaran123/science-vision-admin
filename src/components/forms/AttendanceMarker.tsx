"use client";
import { useState, useTransition } from "react";
import { saveAttendanceAction } from "@/app/actions";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { StudentAttendanceStatus } from "@/types";

const OPTIONS: { value: StudentAttendanceStatus; label: string; on: string }[] = [
  { value: "present", label: "Present", on: "bg-emerald-600 text-white" },
  { value: "late", label: "Late", on: "bg-amber-500 text-white" },
  { value: "absent", label: "Absent", on: "bg-rose-600 text-white" },
];

export function AttendanceMarker({ batchId, date, students, initial, alreadySaved }: {
  batchId: string; date: string; students: { id: string; name: string }[]; initial: Record<string, StudentAttendanceStatus>; alreadySaved: boolean;
}) {
  const [status, setStatus] = useState<Record<string, StudentAttendanceStatus>>(() => Object.fromEntries(students.map((s) => [s.id, initial[s.id] ?? "present"])));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const counts = OPTIONS.map((o) => ({ ...o, n: students.filter((s) => status[s.id] === o.value).length }));

  function save() {
    start(async () => {
      const res = await saveAttendanceAction(batchId, date, students.map((s) => ({ studentId: s.id, status: status[s.id] })));
      setMsg(res.ok ? { ok: true, text: "Attendance saved." } : { ok: false, text: res.error ?? "Could not save." });
    });
  }

  return (
    <div className="rounded-xl border border-brand/10 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <p className="text-sm text-slate-600">
          {alreadySaved ? "Attendance already saved for this date. Changes will overwrite it." : "Not marked yet. Everyone starts as present."}
          <span className="ml-2 font-medium">{counts.map((c) => `${c.n} ${c.label.toLowerCase()}`).join(" · ")}</span>
        </p>
        <Button variant="outline" type="button" onClick={() => setStatus(Object.fromEntries(students.map((s) => [s.id, "present"])))}>All present</Button>
      </div>
      <ul className="divide-y divide-slate-100">
        {students.map((s) => (
          <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5">
            <span className="text-sm font-medium">{s.name}</span>
            <div role="group" aria-label={`Attendance for ${s.name}`} className="flex gap-1">
              {OPTIONS.map((o) => (
                <button
                  key={o.value}
                  type="button"
                  aria-pressed={status[s.id] === o.value}
                  onClick={() => { setStatus((p) => ({ ...p, [s.id]: o.value })); setMsg(null); }}
                  className={cn("cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold", status[s.id] === o.value ? `${o.on} border-transparent` : "border-slate-200 text-slate-500 hover:bg-slate-50")}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </li>
        ))}
        {students.length === 0 && <li className="p-6 text-center text-sm text-slate-400">No students in this batch.</li>}
      </ul>
      <div className="flex items-center gap-3 border-t border-slate-100 p-4">
        <Button type="button" onClick={save} disabled={pending || students.length === 0}>{pending ? "Saving…" : "Save attendance"}</Button>
        {msg && <p role="status" className={cn("text-sm", msg.ok ? "text-emerald-700" : "text-rose-600")}>{msg.text}</p>}
      </div>
    </div>
  );
}
