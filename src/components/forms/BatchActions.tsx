"use client";
import { useContext, useState, useTransition } from "react";
import { deleteBatchAction, saveBatchAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/ActionForm";
import { Button } from "@/components/ui/Button";
import { Field, FieldErrorsContext, Input, Select } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { WEEKDAYS } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Batch } from "@/types";

export type BatchFormOptions = {
  courses: { slug: string; title: string }[];
  tutors: { id: string; name: string; subject: string }[];
};

/** Weekday toggles. A fieldset, not a Field, because each day needs its own <label>. */
function DaysPicker({ selected }: { selected: number[] }) {
  const error = useContext(FieldErrorsContext).days;
  return (
    <fieldset className="text-sm sm:col-span-2">
      <legend className="mb-1 font-medium text-slate-700">Class days</legend>
      <div className="flex flex-wrap gap-2">
        {WEEKDAYS.map((d, i) => (
          <span key={d}>
            <input type="checkbox" name="days" value={i} id={`day-${i}`} defaultChecked={selected.includes(i)} className="peer sr-only" />
            <label htmlFor={`day-${i}`} className="inline-grid size-11 cursor-pointer place-items-center rounded-full border border-slate-300 text-xs font-semibold text-slate-600 transition peer-checked:border-brand peer-checked:bg-brand peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand/30">{d}</label>
          </span>
        ))}
      </div>
      {error && <span role="alert" className="mt-1 block text-xs text-rose-600">{error}</span>}
    </fieldset>
  );
}

function BatchForm({ batch, options, onDone }: { batch?: Batch; options: BatchFormOptions; onDone: () => void }) {
  return (
    <ActionForm action={saveBatchAction} submitLabel={batch ? "Save changes" : "Create batch"} onSuccess={onDone} onCancel={onDone} className="grid gap-3 sm:grid-cols-2">
      {batch && <input type="hidden" name="id" value={batch.id} />}
      <Field label="Batch name" name="name"><Input name="name" required defaultValue={batch?.name} placeholder="e.g. Class 9 · Batch B" autoFocus /></Field>
      <Field label="Course" name="courseSlug">
        <Select name="courseSlug" required defaultValue={batch?.courseSlug ?? ""}>
          <option value="" disabled>Choose…</option>
          {options.courses.map((c) => <option key={c.slug} value={c.slug}>{c.title}</option>)}
        </Select>
      </Field>
      <DaysPicker selected={batch?.days ?? []} />
      <Field label="Starts" name="start"><Input name="start" type="time" required defaultValue={batch?.start ?? "16:30"} /></Field>
      <Field label="Ends" name="end"><Input name="end" type="time" required defaultValue={batch?.end ?? "18:00"} /></Field>
      <Field label="Room" name="room"><Input name="room" required defaultValue={batch?.room} placeholder="e.g. Room 1" /></Field>
      <Field label="Tutor" name="staffId">
        <Select name="staffId" required defaultValue={batch?.staffId ?? ""}>
          <option value="" disabled>Choose…</option>
          {options.tutors.map((t) => <option key={t.id} value={t.id}>{t.name} ({t.subject})</option>)}
        </Select>
      </Field>
      <Field label="Monthly fee (₹)" name="monthlyFee"><Input name="monthlyFee" type="number" min={1} step={1} required defaultValue={batch?.monthlyFee} /></Field>
    </ActionForm>
  );
}

export function AddBatchButton({ options }: { options: BatchFormOptions }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5"><Icon name="plus" className="size-4" />New batch</Button>
      {open && <Modal title="Create a batch" onClose={() => setOpen(false)}><BatchForm options={options} onDone={() => setOpen(false)} /></Modal>}
    </>
  );
}

/** Edit / delete buttons for the coloured card header (white on colour). */
export function BatchCardActions({ batch, options }: { batch: Batch; options: BatchFormOptions }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const remove = () => {
    if (!confirm(`Delete ${batch.name}? Its exams, results and attendance records will be removed too.`)) return;
    start(async () => setError((await deleteBatchAction(batch.id)).error));
  };
  const btn = "cursor-pointer rounded-full bg-white/15 p-1.5 text-white backdrop-blur transition hover:bg-white/30 disabled:opacity-50";
  return (
    <>
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${batch.name}`} title="Edit" className={btn}><Icon name="pencil" className="size-4" /></button>
        <button type="button" onClick={remove} disabled={pending} aria-label={`Delete ${batch.name}`} title="Delete" className={cn(btn, "hover:bg-rose-500/80")}><Icon name="trash" className="size-4" /></button>
      </div>
      {error && (
        <Modal title="Can't delete this batch" onClose={() => setError(undefined)}>
          <p role="alert" className="text-sm text-slate-600">{error}</p>
          <div className="mt-4"><Button onClick={() => setError(undefined)}>OK</Button></div>
        </Modal>
      )}
      {editing && <Modal title={`Edit ${batch.name}`} onClose={() => setEditing(false)}><BatchForm batch={batch} options={options} onDone={() => setEditing(false)} /></Modal>}
    </>
  );
}
