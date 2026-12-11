"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AddStaffButton } from "@/components/forms/StaffActions";
import { Select } from "@/components/ui/Field";
import { SearchInput } from "@/components/ui/SearchInput";
import { useDebounce } from "@/hooks/useDebounce";

/** Same pattern as StudentFilters: filters as you type, state lives in the URL. */
export function StaffFilters({ q = "", status = "", subjects }: { q?: string; status?: string; subjects: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [pending, start] = useTransition();
  const [search, setSearch] = useState(q);
  const [st, setSt] = useState(status);
  const debounced = useDebounce(search, 300);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const sp = new URLSearchParams();
    if (debounced.trim()) sp.set("q", debounced.trim());
    if (st) sp.set("status", st);
    const qs = sp.toString();
    start(() => router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  }, [debounced, st, pathname, router]);

  return (
    <div className="mb-4 flex flex-wrap items-end gap-4">
      <div className="flex flex-1 flex-wrap items-end gap-4" role="search">
        <SearchInput value={search} onChange={setSearch} placeholder="Search name, subject, email, phone" label="Search staff" />
        <label className="text-sm font-medium">
          <span className="sr-only">Status</span>
          <Select value={st} onChange={(e) => setSt(e.target.value)} className="w-44">
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="on-leave">On leave</option>
          </Select>
        </label>
        {(search || st) && (
          <button type="button" onClick={() => { setSearch(""); setSt(""); }} className="cursor-pointer pb-2 text-sm font-semibold text-brand">Clear</button>
        )}
        <span aria-live="polite" className="pb-2 text-xs text-slate-400">{pending ? "Updating…" : ""}</span>
      </div>
      <AddStaffButton subjects={subjects} />
    </div>
  );
}
