"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Select } from "@/components/ui/Field";
import { SearchInput } from "@/components/ui/SearchInput";
import { AddStudentButton } from "@/components/forms/StudentActions";
import { useDebounce } from "@/hooks/useDebounce";

/** Filters the list as you type or choose: no submit button. State lives in the URL. */
/** With `canAdd`, the Add student button sits at the right end of the same row. */
export function StudentFilters({ q = "", batch = "", batches, canAdd = false }: { q?: string; batch?: string; batches: { id: string; name: string }[]; canAdd?: boolean }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [search, setSearch] = useState(q);
  const [batchId, setBatchId] = useState(batch);
  const debounced = useDebounce(search, 300);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const sp = new URLSearchParams();
    if (debounced.trim()) sp.set("q", debounced.trim());
    if (batchId) sp.set("batch", batchId);
    const qs = sp.toString();
    start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }, [debounced, batchId, pathname, router]);

  return (
    <div className="mb-4 flex flex-wrap items-end gap-4">
      <div className="flex flex-1 flex-wrap items-end gap-4" role="search">
      <SearchInput value={search} onChange={setSearch} placeholder="Search name, guardian, phone, class" label="Search students" />
      <label className="text-sm font-medium">
        <span className="sr-only">Batch</span>
        <Select value={batchId} onChange={(e) => setBatchId(e.target.value)} className="w-48">
          <option value="">All batches</option>
          {batches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
        </Select>
      </label>
      {(search || batchId) && (
        <button type="button" onClick={() => { setSearch(""); setBatchId(""); }} className="cursor-pointer pb-2 text-sm font-semibold text-brand">Clear</button>
      )}
      <span aria-live="polite" className="pb-2 text-xs text-slate-400">{pending ? "Updating…" : ""}</span>
      </div>
      {canAdd && <AddStudentButton batches={batches} />}
    </div>
  );
}
