import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { destinations, tours } from "@/db/schema";
import { eq, ilike, or, and, sql, SQL } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

/* GET /api/destinations?q= — with tours count & starting price */
export async function GET(req: NextRequest) {
  try {
    const q = req.nextUrl.searchParams.get("q")?.trim();
    const conds: SQL[] = [];
    if (q) conds.push(or(ilike(destinations.name, `%${q}%`), ilike(destinations.country, `%${q}%`))!);

    const rows = await db
      .select({
        d: destinations,
        toursCount: sql<number>`(SELECT COUNT(*) FROM tours WHERE tours.destination_id = destinations.id)`,
        startingPrice: sql<number>`COALESCE((SELECT MIN(price) FROM tours WHERE tours.destination_id = destinations.id), 0)`,
      })
      .from(destinations)
      .where(conds.length ? and(...conds) : undefined)
      .orderBy(destinations.name);

    return NextResponse.json({
      destinations: rows.map((r) => ({
        ...r.d,
        rating: Number(r.d.rating),
        toursCount: Number(r.toursCount),
        startingPrice: Number(r.startingPrice),
      })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}

/* POST /api/destinations — admin create */
export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  try {
    const b = await req.json();
    if (!b.name || !b.country) return NextResponse.json({ error: "Name and country are required." }, { status: 400 });
    const [created] = await db
      .insert(destinations)
      .values({ name: String(b.name), country: String(b.country), description: String(b.description || ""), image: String(b.image || ""), rating: "4.8" })
      .returning();
    return NextResponse.json({ destination: created }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
