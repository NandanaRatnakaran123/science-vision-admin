import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import type { Role, SessionUser } from "@/types";

/** For pages and server actions: returns the user or redirects. Pass roles to restrict access. */
export async function requireUser(roles?: Role[]): Promise<SessionUser> {
  const user = await getSession();
  if (!user) redirect("/login");
  if (roles && !roles.includes(user.role)) redirect("/dashboard");
  return user;
}
