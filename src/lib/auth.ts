import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

export const COOKIE_NAME = "travelora_token";
const JWT_SECRET =
  process.env.JWT_SECRET || "travelora-dev-secret-change-in-production";

export type SessionPayload = { id: number; email: string; role: string; name: string };

/* ---------- passwords ---------- */
export const hashPassword = (plain: string) => bcrypt.hashSync(plain, 10);
export const verifyPassword = (plain: string, hash: string) =>
  bcrypt.compareSync(plain, hash);

/* ---------- jwt ---------- */
export function signToken(payload: SessionPayload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}
export function verifyToken(token: string): SessionPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as SessionPayload;
  } catch {
    return null;
  }
}

/* ---------- cookie helpers ---------- */
export function setSessionCookie(res: NextResponse, payload: SessionPayload) {
  res.cookies.set(COOKIE_NAME, signToken(payload), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}
export function clearSessionCookie(res: NextResponse) {
  res.cookies.set(COOKIE_NAME, "", { httpOnly: true, maxAge: 0, path: "/" });
}

/* ---------- session ---------- */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export type SafeUser = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  avatar: string | null;
  country: string | null;
  createdAt: Date;
};

export async function getSessionUser(): Promise<SafeUser | null> {
  const session = await getSession();
  if (!session) return null;
  const [u] = await db.select().from(users).where(eq(users.id, session.id)).limit(1);
  if (!u) return null;
  const { password: _pw, ...safe } = u;
  return safe;
}

export async function requireAdmin(): Promise<SafeUser | null> {
  const u = await getSessionUser();
  return u && u.role === "admin" ? u : null;
}

/* ---------- misc ---------- */
export const sanitizeUser = (u: typeof users.$inferSelect): SafeUser => {
  const { password: _pw, ...safe } = u;
  return safe;
};

export function bookingNumber() {
  return "TRV-" + Math.random().toString(36).slice(2, 8).toUpperCase();
}

export const isEmail = (v: unknown): v is string =>
  typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
