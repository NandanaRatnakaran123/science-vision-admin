import { cookies } from "next/headers";
import type { SessionUser } from "@/types";

export const SESSION_COOKIE = "sv_session";
export const SESSION_MAX_AGE = 60 * 60 * 8;

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET is not set");
  return s ?? "dev-only-secret-do-not-use-in-production";
}

const enc = new TextEncoder();
const b64 = (bytes: ArrayBuffer) => Buffer.from(bytes).toString("base64url");

async function hmac(payload: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", key, enc.encode(payload)));
}

/** Cookie value: base64url(JSON user) + "." + HMAC signature. */
export async function createSessionToken(user: SessionUser): Promise<string> {
  const payload = Buffer.from(JSON.stringify(user)).toString("base64url");
  return `${payload}.${await hmac(payload)}`;
}

export async function getSession(): Promise<SessionUser | null> {
  const raw = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig || (await hmac(payload)) !== sig) return null;
  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString()) as SessionUser;
  } catch {
    return null;
  }
}
