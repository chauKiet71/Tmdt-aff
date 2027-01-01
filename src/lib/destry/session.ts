import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "destry-admin";
const DAYS = 7;
const MAX_FAILURES = 10;
const WINDOW = 10 * 60 * 1000;

export const loginIsSetUp = () => Boolean(process.env.ADMIN_PASSWORD);

const digest = (text: string) => createHash("sha256").update(text).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));

/** Signed with the password itself, so changing the password ends every open session. */
const sign = (expires: string) => createHmac("sha256", process.env.ADMIN_PASSWORD ?? "").update(`${COOKIE}:${expires}`).digest("hex");

export async function isAdmin() {
  const [expires = "", signature = ""] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return loginIsSetUp() && Number(expires) > Date.now() && same(signature, sign(expires));
}

/** For pages. Actions and route handlers check isAdmin() themselves, because they can be called without a page. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}

const shared = globalThis as typeof globalThis & { adminFailures?: number[] };

/** Counts for everybody together: the visitor's address can be faked, and there is only one password to guess. */
export function tooManyFailures() {
  shared.adminFailures = (shared.adminFailures ?? []).filter((time) => time > Date.now() - WINDOW);
  return shared.adminFailures.length >= MAX_FAILURES;
}

export async function signIn(password: string) {
  if (!loginIsSetUp() || !same(password, process.env.ADMIN_PASSWORD!)) {
    shared.adminFailures = [...(shared.adminFailures ?? []), Date.now()];
    return false;
  }
  const maxAge = DAYS * 24 * 60 * 60;
  const expires = String(Date.now() + maxAge * 1000);
  (await cookies()).set(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge,
  });
  return true;
}

export const signOut = async () => (await cookies()).delete({ name: COOKIE, path: "/admin" });
