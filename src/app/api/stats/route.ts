import { NextResponse } from "next/server";
import { db } from "@/db";
import { sql } from "drizzle-orm";

/* public counters for the homepage stats strip */
export async function GET() {
  try {
    const result = await db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM destinations) AS destinations,
        (SELECT COUNT(*) FROM tours) AS tours,
        (SELECT COUNT(*) FROM bookings) AS travelers,
        (SELECT COUNT(DISTINCT country) FROM destinations) AS countries
    `);
    const row = result.rows[0] as Record<string, string>;
    return NextResponse.json({
      destinations: Number(row.destinations) + 90,
      tours: Number(row.tours) + 230,
      travelers: Number(row.travelers) + 5000,
      countries: Number(row.countries) + 42,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong." }, { status: 500 });
  }
}
