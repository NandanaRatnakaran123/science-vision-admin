"use client";
import { addStudentAction, updateStudentAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/ActionForm";
import { Field, Input, Select } from "@/components/ui/Field";
import type { Student } from "@/types";

type BatchOption = { id: string; name: string };

/** Add form when `student` is omitted, edit form (with status) when given. */
export function StudentForm({ student, batches, onDone }: { student?: Student; batches: BatchOption[]; onDone: () => void }) {
  return (
    <ActionForm
      action={student ? updateStudentAction : addStudentAction}
      submitLabel={student ? "Save changes" : "Add student"}
      onSuccess={onDone}
      onCancel={onDone}
      className="grid gap-3 sm:grid-cols-2"
    >
      {student && <input type="hidden" name="id" value={student.id} />}
      <Field label="Student name" name="name"><Input name="name" required defaultValue={student?.name} autoFocus /></Field>
      <Field label="Class" name="grade"><Input name="grade" required placeholder="e.g. 9" defaultValue={student?.grade} /></Field>
      <Field label="Batch" name="batchId">
        <Select name="batchId" required defaultValue={student?.batchId ?? ""}>
          <option value="" disabled>Choose…</option>
          {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
      </Field>
      <Field label="Guardian" name="guardian"><Input name="guardian" required defaultValue={student?.guardian} /></Field>
      <Field label="Phone" name="phone"><Input name="phone" required inputMode="tel" defaultValue={student?.phone} /></Field>
      {student && (
        <Field label="Status" name="status">
          <Select name="status" defaultValue={student.status}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </Field>
      )}
    </ActionForm>
  );
}
