import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };
const STATUSES = ["pending", "confirmed", "cancelled", "completed"];

/* PATCH /api/bookings/:id — admin sets any status; owner may cancel their own */
export async function PATCH(req: NextRequest, { params }: Ctx) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  try {
    const id = Number((await params).id);
    const { status } = await req.json();
    if (!STATUSES.includes(status))
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });

    const [existing] = await db.select().from(bookings).where(eq(bookings.id, id)).limit(1);
    if (!existing) return NextResponse.json({ error: "Booking not found." }, { status: 404 });

    const isAdmin = user.role === "admin";
    const isOwner = existing.userId === user.id;
    if (!isAdmin && !(isOwner && status === "cancelled" && ["pending", "confirmed"].includes(existing.status)))
      return NextResponse.json({ error: "Unauthorized." }, { status: 403 });

    const [updated] = await db.update(bookings).set({ status }).where(eq(bookings.id, id)).returning();
    return NextResponse.json({ booking: updated });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
