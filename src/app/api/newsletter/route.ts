import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { newsletterSubscribers } from "@/db/schema";
import { eq } from "drizzle-orm";
import { isEmail } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();
    const em = String(email || "").trim().toLowerCase();
    if (!isEmail(em)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });

    const [existing] = await db.select().from(newsletterSubscribers).where(eq(newsletterSubscribers.email, em)).limit(1);
    if (existing) return NextResponse.json({ error: "You are already subscribed." }, { status: 409 });

    await db.insert(newsletterSubscribers).values({ email: em });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
