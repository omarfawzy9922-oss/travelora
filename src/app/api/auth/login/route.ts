import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, setSessionCookie, sanitizeUser, isEmail } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");

    if (!isEmail(email) || !password)
      return NextResponse.json({ error: "Please enter your email and password." }, { status: 400 });

    const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (!user || !verifyPassword(password, user.password))
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });

    const res = NextResponse.json({ user: sanitizeUser(user) });
    setSessionCookie(res, { id: user.id, email: user.email, role: user.role, name: user.name });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
