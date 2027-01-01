import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { PACKAGES, isPackageId, priceAed, bookingFlowReady } from "@/lib/booking";
import { writeClient, ZIINA_API } from "@/lib/bookingServer";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(request: NextRequest) {
  if (!bookingFlowReady()) {
    return NextResponse.json({ message: "Booking is not set up" }, { status: 503 });
  }
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: "Invalid request" }, { status: 400 });
  }

  const pkg = body.pkg;
  const name = clean(body.name, 100);
  const email = clean(body.email, 150);
  const phone = clean(body.phone, 30);
  const day = clean(body.day, 10);
  const note = clean(body.note, 500);
  const lang = ["en", "so", "ar"].includes(String(body.lang)) ? String(body.lang) : "en";

  if (!isPackageId(pkg) || !name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !phone || !/^\d{4}-\d{2}-\d{2}$/.test(day)) {
    return NextResponse.json({ message: "Please fill in all required fields" }, { status: 400 });
  }

  const amountAed = priceAed(pkg);
  const client = writeClient();
  // An ID with a dot ("bookings.xxx") keeps the record private: it can only be
  // read with the secret token, never through the public Sanity API.
  const booking = await client.create({
    _id: `bookings.${crypto.randomUUID()}`,
    _type: "booking",
    pkg,
    pkgName: PACKAGES[pkg].name,
    amountAed,
    name,
    email,
    phone,
    day,
    note,
    lang,
    status: "created",
    emailed: false,
    createdAt: new Date().toISOString(),
  });

  const origin = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
  const res = await fetch(`${ZIINA_API}/payment_intent`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.ZIINA_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      amount: amountAed * 100,
      currency_code: "AED",
      message: PACKAGES[pkg].name,
      success_url: `${origin}/book/success?b=${encodeURIComponent(booking._id)}`,
      cancel_url: `${origin}/consultation`,
      failure_url: `${origin}/book/success?b=${encodeURIComponent(booking._id)}`,
      test: process.env.ZIINA_TEST === "true",
    }),
  });
  if (!res.ok) {
    console.error("Ziina error:", res.status, await res.text());
    return NextResponse.json({ message: "Payment could not start" }, { status: 502 });
  }
  const intent = await res.json();
  await client.patch(booking._id).set({ piId: intent.id, status: "awaiting_payment" }).commit();
  return NextResponse.json({ redirectUrl: intent.redirect_url });
}
