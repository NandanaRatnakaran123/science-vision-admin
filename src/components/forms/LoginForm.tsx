"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Field, Input } from "@/components/ui/Field";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

// DEMO: one-click sign-in. Each role's account is preset and the password is sent for the user.
const ROLES: { value: Role; label: string; email: string; password: string }[] = [
  { value: "admin", label: "Admin", email: "fullstacksolutions@gmail.com", password: "admin123" },
  { value: "staff", label: "Staff", email: "asha@sciencevision.test", password: "staff123" },
  { value: "student", label: "Student", email: "anil@example.com", password: "student123" },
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
      body: JSON.stringify({ ...data, password: current.password, role }),
    });
    setLoading(false);
    if (!res.ok) return setError("Could not sign in. Please try again.");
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
      <Field label="Email"><Input key={role} name="email" type="email" defaultValue={current.email} readOnly /></Field>
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      <Button type="submit" disabled={loading}>{loading ? "Signing in…" : `Sign in as ${current.label}`}</Button>
    </form>
  );
}
