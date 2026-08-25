import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser, sanitizeUser, hashPassword } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  return NextResponse.json({ user });
}

export async function PUT(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const country = String(body.country || "").trim();
    const newPassword = String(body.newPassword || "");

    if (name.length < 2) return NextResponse.json({ error: "Name is too short." }, { status: 400 });

    const patch: Partial<typeof users.$inferInsert> = { name, phone, country };
    if (newPassword) {
      if (newPassword.length < 6)
        return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
      patch.password = hashPassword(newPassword);
    }

    const [updated] = await db.update(users).set(patch).where(eq(users.id, session.id)).returning();
    return NextResponse.json({ user: sanitizeUser(updated) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
