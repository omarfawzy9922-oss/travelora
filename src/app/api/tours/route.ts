import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { tours, destinations } from "@/db/schema";
import { and, or, eq, ilike, gte, lte, desc, asc, SQL } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

function shape(rows: Array<{ tour: typeof tours.$inferSelect; dest: { id: number; name: string; country: string } | null }>) {
  return rows.map((r) => ({
    ...r.tour,
    rating: Number(r.tour.rating),
    destinationName: r.dest?.name ?? "",
    country: r.dest?.country ?? "",
  }));
}

/* GET /api/tours — list with search & filters
   q, category, destinationId, minPrice, maxPrice, maxDays, minRating, featured, sort, limit */
export async function GET(req: NextRequest) {
  try {
    const p = req.nextUrl.searchParams;
    const q = p.get("q")?.trim();
    const category = p.get("category");
    const destinationId = Number(p.get("destinationId") || 0);
    const minPrice = Number(p.get("minPrice") || 0);
    const maxPrice = Number(p.get("maxPrice") || 0);
    const maxDays = Number(p.get("maxDays") || 0);
    const minRating = Number(p.get("minRating") || 0);
    const featured = p.get("featured") === "1";
    const sort = p.get("sort") || "popular";
    const limit = Math.min(Number(p.get("limit") || 60), 100);

    const conds: SQL[] = [];
    if (q)
      conds.push(
        or(
          ilike(tours.title, `%${q}%`),
          ilike(tours.description, `%${q}%`),
          ilike(tours.category, `%${q}%`),
          ilike(destinations.name, `%${q}%`),
          ilike(destinations.country, `%${q}%`)
        )!
      );
    if (category && category !== "all") conds.push(eq(tours.category, category));
    if (destinationId) conds.push(eq(tours.destinationId, destinationId));
    if (minPrice) conds.push(gte(tours.price, minPrice));
    if (maxPrice) conds.push(lte(tours.price, maxPrice));
    if (maxDays) conds.push(lte(tours.durationDays, maxDays));
    if (minRating) conds.push(gte(tours.rating, String(minRating)));
    if (featured) conds.push(eq(tours.featured, true));

    const orderBy =
      sort === "price-asc" ? asc(tours.price)
      : sort === "price-desc" ? desc(tours.price)
      : sort === "duration" ? asc(tours.durationDays)
      : sort === "newest" ? desc(tours.createdAt)
      : desc(tours.featured);

    const rows = await db
      .select({ tour: tours, dest: { id: destinations.id, name: destinations.name, country: destinations.country } })
      .from(tours)
      .leftJoin(destinations, eq(tours.destinationId, destinations.id))
      .where(conds.length ? and(...conds) : undefined)
      .orderBy(orderBy, desc(tours.rating))
      .limit(limit);

    return NextResponse.json({ tours: shape(rows) });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/* POST /api/tours — admin create */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  try {
    const b = await req.json();
    if (!b.title || !b.destinationId || !b.price)
      return NextResponse.json({ error: "Title, destination and price are required." }, { status: 400 });

    const [created] = await db
      .insert(tours)
      .values({
        destinationId: Number(b.destinationId),
        title: String(b.title),
        description: String(b.description || ""),
        price: Number(b.price),
        durationDays: Number(b.durationDays || 5),
        category: String(b.category || "adventure"),
        image: String(b.image || ""),
        gallery: Array.isArray(b.gallery) ? b.gallery : [],
        availableSeats: Number(b.availableSeats || 20),
        rating: String(b.rating || "4.8"),
        hotel: String(b.hotel || ""),
        transportation: String(b.transportation || ""),
        guide: String(b.guide || ""),
        includes: Array.isArray(b.includes) ? b.includes : [],
        notIncluded: Array.isArray(b.notIncluded) ? b.notIncluded : [],
        itinerary: Array.isArray(b.itinerary) ? b.itinerary : [],
        featured: Boolean(b.featured),
      })
      .returning();
    return NextResponse.json({ tour: created }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
