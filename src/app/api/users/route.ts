import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { or, ilike, sql, and, SQL } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

/* GET /api/users?q= — admin */
export async function GET(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  try {
    const q = req.nextUrl.searchParams.get("q")?.trim();
    const conds: SQL[] = [];
    if (q) conds.push(or(ilike(users.name, `%${q}%`), ilike(users.email, `%${q}%`))!);

    const rows = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        phone: users.phone,
        role: users.role,
        country: users.country,
        createdAt: users.createdAt,
        bookingsCount: sql<number>`(SELECT COUNT(*) FROM bookings WHERE bookings.user_id = users.id)`,
        totalSpent: sql<number>`COALESCE((SELECT SUM(total_price) FROM bookings WHERE bookings.user_id = users.id AND bookings.status IN ('confirmed','completed')), 0)`,
      })
      .from(users)
      .where(conds.length ? and(...conds) : undefined)
      .orderBy(users.id);

    return NextResponse.json({
      users: rows.map((r) => ({ ...r, bookingsCount: Number(r.bookingsCount), totalSpent: Number(r.totalSpent) })),
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
