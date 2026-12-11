"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

const ROLES: { value: Role; label: string; hint: string }[] = [
  { value: "admin", label: "Admin", hint: "admin@sciencevision.test / admin123" },
  { value: "staff", label: "Staff", hint: "asha@sciencevision.test / staff123" },
  { value: "student", label: "Student", hint: "anil@example.com / student123" },
];

export function LoginForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("admin");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, role }),
    });
    setLoading(false);
    if (!res.ok) return setError("Invalid email or password for this login type.");
    router.push("/dashboard");
    router.refresh();
  }

  const current = ROLES.find((r) => r.value === role)!;
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div role="tablist" aria-label="Login type" className="grid grid-cols-3 gap-1 rounded-full bg-brand-soft p-1">
        {ROLES.map((r) => (
          <button
            key={r.value}
            type="button"
            role="tab"
            aria-selected={role === r.value}
            onClick={() => { setRole(r.value); setError(""); }}
            className={cn("cursor-pointer rounded-full py-2 text-sm font-semibold", role === r.value ? "bg-white text-brand-dark shadow-sm" : "text-brand")}
          >
            {r.label}
          </button>
        ))}
      </div>
      <Field label="Email"><Input name="email" type="email" required autoComplete="username" /></Field>
      <Field label="Password"><Input name="password" type="password" required autoComplete="current-password" /></Field>
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      <Button type="submit" disabled={loading}>{loading ? "Signing in…" : `Sign in as ${current.label}`}</Button>
      <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
        <strong>Demo login</strong> ({current.label}): {current.hint}
      </p>
    </form>
  );
}
