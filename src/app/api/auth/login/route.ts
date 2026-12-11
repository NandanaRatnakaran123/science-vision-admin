import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validators";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/session";
import { DEMO_USERS } from "@/lib/demo-users";
import type { SessionUser } from "@/types";

export async function POST(req: Request) {
  const parsed = loginSchema.safeParse(await req.json().catch(() => null));
  const found = parsed.success
    ? DEMO_USERS.find((u) => u.role === parsed.data.role && u.email === parsed.data.email.toLowerCase() && u.password === parsed.data.password)
    : undefined;
  if (!found) return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });

  const user: SessionUser = { id: found.id, name: found.name, email: found.email, role: found.role, refId: found.refId };
  const res = NextResponse.json({ user });
  res.cookies.set(SESSION_COOKIE, await createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
