import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { contactMessages } from "@/db/schema";
import { isEmail } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const b = await req.json();
    const name = String(b.name || "").trim();
    const email = String(b.email || "").trim();
    const subject = String(b.subject || "").trim();
    const message = String(b.message || "").trim();

    if (name.length < 2) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
    if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
    if (message.length < 10) return NextResponse.json({ error: "Message must be at least 10 characters." }, { status: 400 });

    const [saved] = await db.insert(contactMessages).values({ name, email, subject, message }).returning();
    return NextResponse.json({ ok: true, id: saved.id }, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
