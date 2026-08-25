import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { bookings, tours, users } from "@/db/schema";
import { and, eq, ilike, or, desc, SQL } from "drizzle-orm";
import { getSessionUser, bookingNumber } from "@/lib/auth";

/* GET /api/bookings — own bookings; admins with ?scope=all get everything */
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  try {
    const p = req.nextUrl.searchParams;
    const scopeAll = user.role === "admin" && p.get("scope") === "all";
    const q = p.get("q")?.trim();
    const status = p.get("status");

    const conds: SQL[] = [];
    if (!scopeAll) conds.push(eq(bookings.userId, user.id));
    if (status && status !== "all") conds.push(eq(bookings.status, status));
    if (q && scopeAll)
      conds.push(
        or(
          ilike(bookings.bookingNumber, `%${q}%`),
          ilike(bookings.name, `%${q}%`),
          ilike(bookings.email, `%${q}%`),
          ilike(tours.title, `%${q}%`)
        )!
      );

    const rows = await db
      .select({
        booking: bookings,
        tour: { id: tours.id, title: tours.title, image: tours.image, durationDays: tours.durationDays },
        userName: users.name,
      })
      .from(bookings)
      .leftJoin(tours, eq(bookings.tourId, tours.id))
      .leftJoin(users, eq(bookings.userId, users.id))
      .where(conds.length ? and(...conds) : undefined)
      .orderBy(desc(bookings.createdAt))
      .limit(200);

    return NextResponse.json({
      bookings: rows.map((r) => ({ ...r.booking, tour: r.tour, userName: r.userName ?? r.booking.name })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/* POST /api/bookings — create a booking (auth required) */
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in to complete your booking." }, { status: 401 });
  try {
    const b = await req.json();
    const tourId = Number(b.tourId || 0);
    const people = Math.max(1, Math.min(20, Number(b.people || 1)));
    const travelDate = new Date(b.travelDate);
    const name = String(b.name || "").trim();
    const email = String(b.email || "").trim();
    const phone = String(b.phone || "").trim();
    const country = String(b.country || "").trim();
    const specialRequests = String(b.specialRequests || "").trim();

    if (!tourId || !name || !email || isNaN(travelDate.getTime()))
      return NextResponse.json({ error: "Please complete all required fields." }, { status: 400 });

    const [tour] = await db.select().from(tours).where(eq(tours.id, tourId)).limit(1);
    if (!tour) return NextResponse.json({ error: "Tour not found." }, { status: 404 });
    if (people > tour.availableSeats)
      return NextResponse.json({ error: `Only ${tour.availableSeats} seats left on this tour.` }, { status: 400 });

    const [created] = await db
      .insert(bookings)
      .values({
        bookingNumber: bookingNumber(),
        userId: user.id,
        tourId,
        travelDate,
        people,
        totalPrice: tour.price * people,
        status: "pending",
        name,
        email,
        phone,
        country,
        specialRequests,
      })
      .returning();

    return NextResponse.json({ booking: created }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
