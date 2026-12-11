"use client";
import { useState, useTransition } from "react";
import { deleteStudentAction } from "@/app/actions";
import { StudentForm } from "@/components/forms/StudentForm";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import type { Student } from "@/types";

type BatchOption = { id: string; name: string };

export function AddStudentButton({ batches }: { batches: BatchOption[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5"><Icon name="plus" className="size-4" />Add student</Button>
      {open && <Modal title="Add a student" onClose={() => setOpen(false)}><StudentForm batches={batches} onDone={() => setOpen(false)} /></Modal>}
    </>
  );
}

/** Edit (popup form) and delete (with confirmation) for one table row. */
export function StudentRowActions({ student, batches }: { student: Student; batches: BatchOption[] }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();

  const remove = () => {
    if (!confirm(`Delete ${student.name}? Their attendance, fee and result records will be removed too. This cannot be undone.`)) return;
    start(async () => {
      const res = await deleteStudentAction(student.id);
      setError(res.error);
    });
  };

  const iconBtn = "cursor-pointer rounded-full p-1.5 transition disabled:opacity-50";
  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${student.name}`} title="Edit" className={`${iconBtn} text-brand hover:bg-brand-soft`}><Icon name="pencil" className="size-4" /></button>
      <button type="button" onClick={remove} disabled={pending} aria-label={`Delete ${student.name}`} title="Delete" className={`${iconBtn} text-rose-600 hover:bg-rose-50`}><Icon name="trash" className="size-4" /></button>
      {error && <span role="alert" className="text-xs text-rose-600">{error}</span>}
      {editing && <Modal title={`Edit ${student.name}`} onClose={() => setEditing(false)}><StudentForm student={student} batches={batches} onDone={() => setEditing(false)} /></Modal>}
    </div>
  );
}
