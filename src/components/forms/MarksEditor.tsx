"use client";
import { useState, useTransition } from "react";
import { saveMarksAction } from "@/app/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { cn } from "@/lib/utils";

export function MarksEditor({ examId, maxMarks, students, initial }: {
  examId: string; maxMarks: number; students: { id: string; name: string }[]; initial: Record<string, number>;
}) {
  const [marks, setMarks] = useState<Record<string, string>>(() => Object.fromEntries(students.map((s) => [s.id, initial[s.id]?.toString() ?? ""])));
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  function save() {
    const entries = students.filter((s) => marks[s.id] !== "").map((s) => ({ studentId: s.id, marks: Number(marks[s.id]) }));
    start(async () => {
      const res = await saveMarksAction(examId, entries);
      setMsg(res.ok ? { ok: true, text: "Marks saved." } : { ok: false, text: res.error ?? "Could not save." });
    });
  }

  return (
    <div className="rounded-xl border border-brand/10 bg-white shadow-sm">
      <ul className="divide-y divide-slate-100">
        {students.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
            <label htmlFor={`m-${s.id}`} className="text-sm font-medium">{s.name}</label>
            <span className="flex items-center gap-2 text-sm text-slate-500">
              <Input id={`m-${s.id}`} type="number" min={0} max={maxMarks} value={marks[s.id]} onChange={(e) => { setMarks((p) => ({ ...p, [s.id]: e.target.value })); setMsg(null); }} className="w-24 text-right" />
              / {maxMarks}
            </span>
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-3 border-t border-slate-100 p-4">
        <Button type="button" onClick={save} disabled={pending}>{pending ? "Saving…" : "Save marks"}</Button>
        {msg && <p role="status" className={cn("text-sm", msg.ok ? "text-emerald-700" : "text-rose-600")}>{msg.text}</p>}
      </div>
    </div>
  );
}
