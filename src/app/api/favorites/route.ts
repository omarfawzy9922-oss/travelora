import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { favorites, tours, destinations } from "@/db/schema";
import { and, eq, desc } from "drizzle-orm";
import { getSessionUser } from "@/lib/auth";

/* GET /api/favorites  → full tours |  GET /api/favorites?ids=1 → [tourId...] */
export async function GET(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  try {
    if (req.nextUrl.searchParams.get("ids")) {
      const rows = await db.select({ tourId: favorites.tourId }).from(favorites).where(eq(favorites.userId, user.id));
      return NextResponse.json({ ids: rows.map((r) => r.tourId) });
    }
    const rows = await db
      .select({ tour: tours, dest: { name: destinations.name, country: destinations.country } })
      .from(favorites)
      .innerJoin(tours, eq(favorites.tourId, tours.id))
      .leftJoin(destinations, eq(tours.destinationId, destinations.id))
      .where(eq(favorites.userId, user.id))
      .orderBy(desc(favorites.createdAt));

    return NextResponse.json({
      favorites: rows.map((r) => ({
        ...r.tour,
        rating: Number(r.tour.rating),
        destinationName: r.dest?.name ?? "",
        country: r.dest?.country ?? "",
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/* POST /api/favorites {tourId} → toggle */
export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Please sign in to save favorites." }, { status: 401 });
  try {
    const { tourId } = await req.json();
    const id = Number(tourId);
    const [existing] = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.userId, user.id), eq(favorites.tourId, id)))
      .limit(1);

    if (existing) {
      await db.delete(favorites).where(eq(favorites.id, existing.id));
      return NextResponse.json({ favorited: false });
    }
    await db.insert(favorites).values({ userId: user.id, tourId: id });
    return NextResponse.json({ favorited: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
