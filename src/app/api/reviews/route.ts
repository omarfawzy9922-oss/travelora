import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { reviews, bookings, tours, users } from "@/db/schema";
import { and, eq, ne, desc, sql } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

/* GET /api/reviews?tourId= or all (latest) */
export async function GET(req: NextRequest) {
  try {
    const tourId = Number(req.nextUrl.searchParams.get("tourId") || 0);
    const rows = await db
      .select({ review: reviews, userName: users.name, tourTitle: tours.title })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .leftJoin(tours, eq(reviews.tourId, tours.id))
      .where(tourId ? eq(reviews.tourId, tourId) : undefined)
      .orderBy(desc(reviews.createdAt))
      .limit(60);

    return NextResponse.json({
      reviews: rows.map((r) => ({ ...r.review, userName: r.userName ?? "Traveler", tourTitle: r.tourTitle ?? "" })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/* POST /api/reviews — create/update own review (requires a non-cancelled booking) */
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in to write a review." }, { status: 401 });
  try {
    const b = await req.json();
    const tourId = Number(b.tourId || 0);
    const rating = Math.max(1, Math.min(5, Number(b.rating || 5)));
    const comment = String(b.comment || "").trim();
    if (!tourId || comment.length < 4)
      return NextResponse.json({ error: "Please write a short review (at least 4 characters)." }, { status: 400 });

    const [tour] = await db.select().from(tours).where(eq(tours.id, tourId)).limit(1);
    if (!tour) return NextResponse.json({ error: "Tour not found." }, { status: 404 });

    if (user.role !== "admin") {
      const owned = await db
        .select({ id: bookings.id })
        .from(bookings)
        .where(and(eq(bookings.userId, user.id), eq(bookings.tourId, tourId), ne(bookings.status, "cancelled")))
        .limit(1);
      if (!owned.length)
        return NextResponse.json(
          { error: "You can review this tour once you have a booking for it." },
          { status: 403 }
        );
    }

    const [existing] = await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.userId, user.id), eq(reviews.tourId, tourId)))
      .limit(1);

    let saved;
    if (existing) {
      [saved] = await db.update(reviews).set({ rating, comment }).where(eq(reviews.id, existing.id)).returning();
    } else {
      [saved] = await db.insert(reviews).values({ userId: user.id, tourId, rating, comment }).returning();
    }

    // refresh aggregate rating on the tour
    await db.execute(sql`
      UPDATE tours SET
        reviews_count = (SELECT COUNT(*) FROM reviews WHERE tour_id = ${tourId}),
        rating = ROUND(COALESCE((SELECT AVG(rating) FROM reviews WHERE tour_id = ${tourId}), 4.8)::numeric, 1)
      WHERE id = ${tourId}
    `);

    return NextResponse.json({ review: saved }, { status: existing ? 200 : 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
