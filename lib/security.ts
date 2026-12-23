import "server-only";
import { createHmac, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

function secret() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("SESSION_SECRET is missing. Run: npm run setup");
  return s;
}
export function sameText(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export const hmac = (key: string, data: string | Buffer) => createHmac("sha256", key).update(data).digest("hex");

export function checkPassword(password: string) {
  const [salt, hash] = (process.env.ADMIN_PASSWORD_HASH ?? "").split(":");
  if (!salt || !hash) return false;
  return sameText(scryptSync(password, salt, 64).toString("hex"), hash);
}

const COOKIE = "ppn_admin";
const HOURS = 12;
// The password hash is part of the signature, so changing the password signs everyone out.
const signSession = (expires: string) => hmac(secret(), `admin:${expires}:${process.env.ADMIN_PASSWORD_HASH}`);
export async function startSession() {
  const expires = String(Date.now() + HOURS * 3600_000);
  (await cookies()).set(COOKIE, `${expires}.${signSession(expires)}`, {
    httpOnly: true, sameSite: "strict", path: "/", maxAge: HOURS * 3600,
    secure: process.env.NODE_ENV === "production" && !process.env.ALLOW_HTTP_COOKIES,
  });
}
export const endSession = async () => (await cookies()).delete(COOKIE);
export async function isAdmin() {
  const [expires, sig] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return !!sig && Number(expires) > Date.now() && sameText(sig, signSession(expires));
}

/** The private link a buyer gets. It cannot be guessed or made without the secret. */
export const orderToken = (id: string) => `${id}.${hmac(secret(), `order:${id}`)}`;
export function readOrderToken(token: string) {
  const [id, sig] = token.split(".");
  return id && sig && sameText(sig, hmac(secret(), `order:${id}`)) ? id : null;
}

/** Rejects form posts that come from another website. */
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  try {
    return !!origin && new URL(origin).host === host;
  } catch {
    return false;
  }
}

const hits = new Map<string, { n: number; until: number }>();
export function limited(req: Request, name: string, max: number, minutes: number) {
  const ip = req.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "local";
  const now = Date.now();
  if (hits.size > 5000) for (const [k, v] of hits) if (v.until < now) hits.delete(k);
  const key = `${name}:${ip}`;
  const h = hits.get(key);
  if (!h || h.until < now) {
    hits.set(key, { n: 1, until: now + minutes * 60_000 });
    return false;
  }
  return ++h.n > max;
}
