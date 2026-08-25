import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, setSessionCookie, sanitizeUser, isEmail } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim();
    const password = String(body.password || "");
    const confirm = String(body.confirmPassword || body.confirm || "");

    if (name.length < 2) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    if (password.length < 6) return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    if (password !== confirm) return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });

    const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existing) return NextResponse.json({ error: "This email is already registered. Try signing in." }, { status: 409 });

    const [created] = await db
      .insert(users)
      .values({ name, email, phone, password: hashPassword(password), role: "user" })
      .returning();

    const res = NextResponse.json({ user: sanitizeUser(created) }, { status: 201 });
    setSessionCookie(res, { id: created.id, email: created.email, role: created.role, name: created.name });
    return res;
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
