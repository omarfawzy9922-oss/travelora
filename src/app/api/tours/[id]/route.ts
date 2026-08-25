import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tours, destinations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

type Ctx = { params: Promise<{ id: string }> };

/* GET /api/tours/:id */
export async function GET(_req: NextRequest, { params }: Ctx) {
  try {
    const id = Number((await params).id);
    const [row] = await db
      .select({ tour: tours, dest: { id: destinations.id, name: destinations.name, country: destinations.country } })
      .from(tours)
      .leftJoin(destinations, eq(tours.destinationId, destinations.id))
      .where(eq(tours.id, id))
      .limit(1);
    if (!row) return NextResponse.json({ error: "Tour not found." }, { status: 404 });
    return NextResponse.json({
      tour: { ...row.tour, rating: Number(row.tour.rating), destinationName: row.dest?.name ?? "", country: row.dest?.country ?? "" },
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/* PUT /api/tours/:id — admin update */
export async function PUT(req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  try {
    const id = Number((await params).id);
    const b = await req.json();
    const patch: Partial<typeof tours.$inferInsert> = {};
    const fields = ["title", "description", "category", "image", "hotel", "transportation", "guide"] as const;
    for (const f of fields) if (b[f] !== undefined) patch[f] = String(b[f]);
    if (b.destinationId !== undefined) patch.destinationId = Number(b.destinationId);
    if (b.price !== undefined) patch.price = Number(b.price);
    if (b.durationDays !== undefined) patch.durationDays = Number(b.durationDays);
    if (b.availableSeats !== undefined) patch.availableSeats = Number(b.availableSeats);
    if (b.rating !== undefined) patch.rating = String(b.rating);
    if (b.featured !== undefined) patch.featured = Boolean(b.featured);
    if (Array.isArray(b.gallery)) patch.gallery = b.gallery;
    if (Array.isArray(b.includes)) patch.includes = b.includes;
    if (Array.isArray(b.notIncluded)) patch.notIncluded = b.notIncluded;
    if (Array.isArray(b.itinerary)) patch.itinerary = b.itinerary;

    const [updated] = await db.update(tours).set(patch).where(eq(tours.id, id)).returning();
    if (!updated) return NextResponse.json({ error: "Tour not found." }, { status: 404 });
    return NextResponse.json({ tour: updated });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/* DELETE /api/tours/:id — admin */
export async function DELETE(_req: NextRequest, { params }: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  try {
    const id = Number((await params).id);
    await db.delete(tours).where(eq(tours.id, id));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
