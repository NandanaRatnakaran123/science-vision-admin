"use client";
import { useId, useState, useTransition } from "react";
import { deleteStaffAction, saveStaffAction, setStaffStatusAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/ActionForm";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";
import type { Staff } from "@/types";

/** Add form when `staff` is omitted, edit form when given. Subjects come from Masters as suggestions. */
function StaffForm({ staff, subjects, onDone }: { staff?: Staff; subjects: string[]; onDone: () => void }) {
  const listId = useId();
  return (
    <ActionForm action={saveStaffAction} submitLabel={staff ? "Save changes" : "Add teacher"} onSuccess={onDone} onCancel={onDone} className="grid gap-3 sm:grid-cols-2">
      {staff && <input type="hidden" name="id" value={staff.id} />}
      <Field label="Name" name="name"><Input name="name" required defaultValue={staff?.name} autoFocus /></Field>
      <Field label="Subject" name="subject">
        <Input name="subject" required list={listId} defaultValue={staff?.subject} placeholder="e.g. Physics" />
        <datalist id={listId}>{subjects.map((s) => <option key={s} value={s} />)}</datalist>
      </Field>
      <Field label="Email" name="email"><Input name="email" type="email" required defaultValue={staff?.email} /></Field>
      <Field label="Phone" name="phone"><Input name="phone" required inputMode="tel" defaultValue={staff?.phone} /></Field>
      <Field label="Status" name="status">
        <Select name="status" defaultValue={staff?.status ?? "active"}>
          <option value="active">Active</option>
          <option value="on-leave">On leave</option>
        </Select>
      </Field>
    </ActionForm>
  );
}

export function AddStaffButton({ subjects }: { subjects: string[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5"><Icon name="plus" className="size-4" />Add teacher</Button>
      {open && <Modal title="Add a teacher" onClose={() => setOpen(false)}><StaffForm subjects={subjects} onDone={() => setOpen(false)} /></Modal>}
    </>
  );
}

export function StaffRowActions({ staff, subjects }: { staff: Staff; subjects: string[] }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const remove = () => {
    if (!confirm(`Remove ${staff.name}? Their staff attendance history will be deleted too.`)) return;
    start(async () => setError((await deleteStaffAction(staff.id)).error));
  };
  const iconBtn = "cursor-pointer rounded-full p-1.5 transition disabled:opacity-50";
  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${staff.name}`} title="Edit" className={`${iconBtn} text-brand hover:bg-brand-soft`}><Icon name="pencil" className="size-4" /></button>
      <button type="button" onClick={remove} disabled={pending} aria-label={`Delete ${staff.name}`} title="Delete" className={`${iconBtn} text-rose-600 hover:bg-rose-50`}><Icon name="trash" className="size-4" /></button>
      {error && <span role="alert" className="max-w-56 text-xs text-rose-600">{error}</span>}
      {editing && <Modal title={`Edit ${staff.name}`} onClose={() => setEditing(false)}><StaffForm staff={staff} subjects={subjects} onDone={() => setEditing(false)} /></Modal>}
    </div>
  );
}

export function StaffStatusSelect({ id, status }: { id: string; status: Staff["status"] }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label="Staff status"
      value={status}
      disabled={pending}
      onChange={(e) => start(async () => { await setStaffStatusAction(id, e.target.value as Staff["status"]); })}
      className={cn(
        "cursor-pointer rounded-full border-0 py-0.5 pr-7 pl-2.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-brand/30 disabled:opacity-50",
        status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700",
      )}
    >
      <option value="active">Active</option>
      <option value="on-leave">On leave</option>
    </select>
  );
}
