import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

/* PATCH /api/users/:id {role} — admin */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  try {
    const id = Number((await params).id);
    const { role } = await req.json();
    if (!["user", "admin"].includes(role)) return NextResponse.json({ error: "Invalid role." }, { status: 400 });
    if (id === admin.id && role !== "admin")
      return NextResponse.json({ error: "You cannot remove your own admin role." }, { status: 400 });

    const [updated] = await db.update(users).set({ role }).where(eq(users.id, id)).returning();
    if (!updated) return NextResponse.json({ error: "User not found." }, { status: 404 });
    const { password: _pw, ...safe } = updated;
    return NextResponse.json({ user: safe });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/* DELETE /api/users/:id — admin */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  try {
    const id = Number((await params).id);
    if (id === admin.id) return NextResponse.json({ error: "You cannot delete your own account." }, { status: 400 });
    await db.delete(users).where(eq(users.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
