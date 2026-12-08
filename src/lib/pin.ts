import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const COOKIE = "book_session";
const MAX_AGE = 60 * 60 * 24 * 30; // stay unlocked for 30 days on that device

function config() {
  const pin = process.env.BOOK_PIN ?? "";
  const secret = process.env.SESSION_SECRET ?? "";
  if (!/^\d{6}$/.test(pin)) throw new Error("BOOK_PIN must be exactly 6 digits");
  if (secret.length < 16) throw new Error("SESSION_SECRET must be at least 16 characters");
  return { pin, secret };
}

// Changing BOOK_PIN or SESSION_SECRET signs every device out.
function token() {
  const { pin, secret } = config();
  return createHmac("sha256", secret).update(`book:${pin}`).digest("hex");
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function isUnlocked() {
  const value = (await cookies()).get(COOKIE)?.value;
  return !!value && same(value, token());
}

/** Call at the top of every page and server action that reads or changes the book. */
export async function requirePin() {
  if (!(await isUnlocked())) redirect("/login");
}

// Simple brute-force guard: 5 wrong PINs locks the form for 10 minutes (per server process).
let failures = 0;
let lockedUntil = 0;

export type PinResult = { ok: true } | { ok: false; error: "wrong" | "locked"; minutes?: number };

export async function checkPin(input: string): Promise<PinResult> {
  const now = Date.now();
  if (now < lockedUntil) return { ok: false, error: "locked", minutes: Math.ceil((lockedUntil - now) / 60000) };
  if (!same(input, config().pin)) {
    failures += 1;
    if (failures >= 5) {
      failures = 0;
      lockedUntil = now + 10 * 60 * 1000;
      return { ok: false, error: "locked", minutes: 10 };
    }
    return { ok: false, error: "wrong" };
  }
  failures = 0;
  (await cookies()).set(COOKIE, token(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
  return { ok: true };
}

export async function lock() {
  (await cookies()).delete(COOKIE);
}
