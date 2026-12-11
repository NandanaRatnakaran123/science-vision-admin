import Link from "next/link";
import { AddMasterItemForm, DeleteMasterListButton, MasterItemActions, MasterListButton } from "@/components/forms/MasterControls";
import { Card } from "@/components/ui/Card";
import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/ui/PageHeader";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/utils";
import { listMasters } from "@/services/masters";

export default async function MastersPage({ searchParams }: { searchParams: Promise<{ list?: string }> }) {
  await requireUser(["admin"]);
  const { list: listId } = await searchParams;
  const masters = await listMasters();
  const selected = masters.find((m) => m.id === listId) ?? masters[0];

  return (
    <>
      <PageHeader title="Masters" subtitle="Your own lists for the centre: subjects, classes, fee types, holidays or anything else you need." />
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_1fr]">
        <Card title="Lists">
          <nav className="mb-4 grid gap-1" aria-label="Master lists">
            {masters.map((m) => (
              <Link
                key={m.id}
                href={`/masters?list=${m.id}`}
                aria-current={m.id === selected?.id ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium",
                  m.id === selected?.id ? "bg-brand text-white" : "text-slate-700 hover:bg-brand-soft",
                )}
              >
                {m.name}
                <span className={cn("text-xs", m.id === selected?.id ? "text-cyan-100" : "text-slate-400")}>{m.items.length}</span>
              </Link>
            ))}
            {masters.length === 0 && <p className="px-3 py-2 text-sm text-slate-400">No lists yet.</p>}
          </nav>
          <MasterListButton />
        </Card>

        {selected ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-brand-dark">{selected.name}</h2>
                {selected.description && <p className="mt-1 text-sm text-slate-500">{selected.description}</p>}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <MasterListButton list={{ id: selected.id, name: selected.name, description: selected.description }} />
                <DeleteMasterListButton list={{ id: selected.id, name: selected.name, count: selected.items.length }} />
              </div>
            </div>
            <Card><AddMasterItemForm key={selected.id} listId={selected.id} listName={selected.name} /></Card>
            <DataTable
              rows={selected.items}
              empty={`No items in ${selected.name} yet. Add one above.`}
              columns={[
                { header: "#", cell: (i) => selected.items.indexOf(i) + 1, className: "w-12 text-slate-400" },
                { header: "Name", cell: (i) => <span className="font-medium text-slate-800">{i.name}</span> },
                { header: "Note", cell: (i) => i.note ?? <span className="text-slate-400">—</span> },
                { header: "Actions", cell: (i) => <MasterItemActions listId={selected.id} item={i} />, className: "w-28" },
              ]}
            />
          </div>
        ) : (
          <Card><p className="text-sm text-slate-500">Create your first list with <strong>New list</strong>.</p></Card>
        )}
      </div>
    </>
  );
}
