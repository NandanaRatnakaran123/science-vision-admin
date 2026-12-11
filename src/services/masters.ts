import { seedMasters, store } from "@/data/store";
import type { MasterItem, MasterList } from "@/types";
import { toISO } from "@/lib/dates";

/** The demo store may predate Masters (it survives hot reloads), so create the lists on first use. */
function lists(): MasterList[] {
  return (store.masters ??= seedMasters());
}
const nextId = (prefix: string) => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export const listMasters = async (): Promise<MasterList[]> => lists();
export const getMaster = async (id: string) => lists().find((m) => m.id === id);

export type MasterResult<T> = { ok: true; value: T } | { ok: false; error: string };

export async function saveMasterList(input: { id?: string; name: string; description?: string }): Promise<MasterResult<MasterList>> {
  if (lists().some((m) => m.id !== input.id && same(m.name, input.name))) return { ok: false, error: `A list called "${input.name}" already exists.` };
  if (input.id) {
    const list = lists().find((m) => m.id === input.id);
    if (!list) return { ok: false, error: "List not found." };
    list.name = input.name;
    list.description = input.description;
    return { ok: true, value: list };
  }
  const list: MasterList = { id: nextId("m"), name: input.name, description: input.description, items: [], createdAt: toISO(new Date()) };
  lists().push(list);
  return { ok: true, value: list };
}

export async function deleteMasterList(id: string) {
  const list = lists().find((m) => m.id === id);
  if (list) store.masters = lists().filter((m) => m.id !== id);
  return list;
}

export async function saveMasterItem(input: { listId: string; id?: string; name: string; note?: string }): Promise<MasterResult<MasterItem>> {
  const list = lists().find((m) => m.id === input.listId);
  if (!list) return { ok: false, error: "List not found." };
  if (list.items.some((i) => i.id !== input.id && same(i.name, input.name))) return { ok: false, error: `"${input.name}" is already in ${list.name}.` };
  if (input.id) {
    const item = list.items.find((i) => i.id === input.id);
    if (!item) return { ok: false, error: "Item not found." };
    item.name = input.name;
    item.note = input.note;
    return { ok: true, value: item };
  }
  const item: MasterItem = { id: nextId("mi"), name: input.name, note: input.note };
  list.items.push(item);
  return { ok: true, value: item };
}

export async function deleteMasterItem(listId: string, itemId: string) {
  const list = lists().find((m) => m.id === listId);
  const item = list?.items.find((i) => i.id === itemId);
  if (list && item) list.items = list.items.filter((i) => i.id !== itemId);
  return item;
}
