import { NextResponse } from "next/server";
import { db } from "@/db";
import { sql } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

/* GET /api/admin/stats — dashboard analytics */
export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Unauthorized." }, { status: 403 });
  try {
    const totals = await db.execute(sql`
      SELECT
        (SELECT COUNT(*) FROM users)::int AS total_users,
        (SELECT COUNT(*) FROM tours)::int AS total_tours,
        (SELECT COUNT(*) FROM bookings)::int AS total_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'pending')::int AS pending_bookings,
        (SELECT COUNT(*) FROM bookings WHERE status = 'confirmed')::int AS confirmed_bookings,
        (SELECT COALESCE(SUM(total_price),0) FROM bookings WHERE status IN ('confirmed','completed'))::int AS total_revenue,
        (SELECT COUNT(*) FROM reviews)::int AS total_reviews,
        (SELECT COUNT(*) FROM newsletter_subscribers)::int AS subscribers
    `);

    const monthly = await db.execute(sql`
      SELECT TO_CHAR(date_trunc('month', created_at), 'Mon') AS month,
             COUNT(*)::int AS bookings,
             COALESCE(SUM(CASE WHEN status IN ('confirmed','completed') THEN total_price ELSE 0 END), 0)::int AS revenue
      FROM bookings
      WHERE created_at > NOW() - INTERVAL '8 months'
      GROUP BY 1, date_trunc('month', created_at)
      ORDER BY date_trunc('month', created_at)
    `);

    const byStatus = await db.execute(sql`
      SELECT status, COUNT(*)::int AS count FROM bookings GROUP BY status
    `);

    const byCategory = await db.execute(sql`
      SELECT t.category, COUNT(b.id)::int AS bookings
      FROM tours t LEFT JOIN bookings b ON b.tour_id = t.id
      GROUP BY t.category ORDER BY bookings DESC
    `);

    const recent = await db.execute(sql`
      SELECT b.id, b.booking_number AS number, b.status, b.people, b.total_price AS total,
             b.created_at, u.name AS user_name, t.title AS tour_title
      FROM bookings b
      JOIN users u ON u.id = b.user_id
      JOIN tours t ON t.id = b.tour_id
      ORDER BY b.created_at DESC LIMIT 8
    `);

    const topTours = await db.execute(sql`
      SELECT t.title, t.price, COUNT(b.id)::int AS bookings,
             COALESCE(SUM(CASE WHEN b.status IN ('confirmed','completed') THEN b.total_price ELSE 0 END),0)::int AS revenue
      FROM tours t LEFT JOIN bookings b ON b.tour_id = t.id
      GROUP BY t.id ORDER BY bookings DESC LIMIT 5
    `);

    return NextResponse.json({
      totals: totals.rows[0],
      monthly: monthly.rows,
      byStatus: byStatus.rows,
      byCategory: byCategory.rows,
      recent: recent.rows,
      topTours: topTours.rows,
    });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
