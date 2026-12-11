"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteMasterItemAction, deleteMasterListAction, saveMasterItemAction, saveMasterListAction } from "@/app/actions";
import { ActionForm } from "@/components/forms/ActionForm";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import type { MasterItem } from "@/types";

const iconBtn = "cursor-pointer rounded-full p-1.5 transition disabled:opacity-50";

type ListInfo = { id: string; name: string; description?: string };

/** "New list" when `list` is omitted, otherwise an Edit button for that list. */
export function MasterListButton({ list }: { list?: ListInfo }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {list ? (
        <Button variant="outline" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5"><Icon name="pencil" className="size-4" />Edit list</Button>
      ) : (
        <Button onClick={() => setOpen(true)} className="inline-flex w-full items-center justify-center gap-1.5"><Icon name="plus" className="size-4" />New list</Button>
      )}
      {open && (
        <Modal title={list ? `Edit ${list.name}` : "New master list"} onClose={() => setOpen(false)}>
          <ActionForm action={saveMasterListAction} submitLabel={list ? "Save changes" : "Create list"} onSuccess={() => setOpen(false)} onCancel={() => setOpen(false)}>
            {list && <input type="hidden" name="id" value={list.id} />}
            <Field label="List name" name="name"><Input name="name" required defaultValue={list?.name} placeholder="e.g. Subjects, Holidays, Fee types" autoFocus /></Field>
            <Field label="Description (optional)" name="description"><Input name="description" defaultValue={list?.description} /></Field>
          </ActionForm>
        </Modal>
      )}
    </>
  );
}

export function DeleteMasterListButton({ list }: { list: ListInfo & { count: number } }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const router = useRouter();
  const remove = () => {
    if (!confirm(`Delete the "${list.name}" list and its ${list.count} item(s)? This cannot be undone.`)) return;
    start(async () => {
      const res = await deleteMasterListAction(list.id);
      if (res.error) setError(res.error);
      else router.replace("/masters");
    });
  };
  return (
    <>
      <Button variant="ghost" onClick={remove} disabled={pending} className="inline-flex items-center gap-1.5 text-rose-600 hover:bg-rose-50"><Icon name="trash" className="size-4" />Delete list</Button>
      {error && <span role="alert" className="text-xs text-rose-600">{error}</span>}
    </>
  );
}

export function AddMasterItemForm({ listId, listName }: { listId: string; listName: string }) {
  return (
    <ActionForm action={saveMasterItemAction} submitLabel="Add" className="grid items-start gap-3 sm:grid-cols-2">
      <input type="hidden" name="listId" value={listId} />
      <Field label={`New item in ${listName}`} name="name"><Input name="name" required placeholder="Name" /></Field>
      <Field label="Note (optional)" name="note"><Input name="note" /></Field>
    </ActionForm>
  );
}

export function MasterItemActions({ listId, item }: { listId: string; item: MasterItem }) {
  const [editing, setEditing] = useState(false);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const remove = () => {
    if (!confirm(`Delete "${item.name}"?`)) return;
    start(async () => setError((await deleteMasterItemAction(listId, item.id)).error));
  };
  return (
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => setEditing(true)} aria-label={`Edit ${item.name}`} title="Edit" className={`${iconBtn} text-brand hover:bg-brand-soft`}><Icon name="pencil" className="size-4" /></button>
      <button type="button" onClick={remove} disabled={pending} aria-label={`Delete ${item.name}`} title="Delete" className={`${iconBtn} text-rose-600 hover:bg-rose-50`}><Icon name="trash" className="size-4" /></button>
      {error && <span role="alert" className="text-xs text-rose-600">{error}</span>}
      {editing && (
        <Modal title={`Edit ${item.name}`} onClose={() => setEditing(false)}>
          <ActionForm action={saveMasterItemAction} submitLabel="Save changes" onSuccess={() => setEditing(false)} onCancel={() => setEditing(false)}>
            <input type="hidden" name="listId" value={listId} />
            <input type="hidden" name="id" value={item.id} />
            <Field label="Name" name="name"><Input name="name" required defaultValue={item.name} autoFocus /></Field>
            <Field label="Note (optional)" name="note"><Input name="note" defaultValue={item.note} /></Field>
          </ActionForm>
        </Modal>
      )}
    </div>
  );
}
