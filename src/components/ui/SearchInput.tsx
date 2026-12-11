"use client";
import { Icon } from "./Icon";

/** Underlined search box with a magnifier, used above list tables. */
export function SearchInput({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label: string }) {
  return (
    <label className="flex min-w-64 flex-1 items-center gap-3 border-b border-slate-300 pb-2 text-slate-400 focus-within:border-brand focus-within:text-brand sm:max-w-md">
      <Icon name="search" />
      <span className="sr-only">{label}</span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-transparent text-base text-slate-800 outline-none placeholder:text-slate-400"
      />
    </label>
  );
}
