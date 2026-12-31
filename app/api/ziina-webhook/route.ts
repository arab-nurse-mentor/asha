import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { writeClient, finalizeBooking, type Booking } from "@/lib/bookingServer";

// Ziina calls this when a payment status changes.
// finalizeBooking() always re-checks the payment with Ziina before sending emails.
export async function POST(request: NextRequest) {
  const raw = await request.text();
  const secret = process.env.ZIINA_WEBHOOK_SECRET;
  if (secret) {
    const given = request.headers.get("x-hmac-signature") || "";
    const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
    const a = Buffer.from(given);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return NextResponse.json({ ok: false }, { status: 401 });
    }
  }
  let event: { event?: string; data?: { id?: string; status?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const piId = event.data?.id;
  if (event.event === "payment_intent.status.updated" && piId && event.data?.status === "completed") {
    const booking = await writeClient().fetch<Booking | null>(`*[_type == "booking" && piId == $piId][0]`, { piId });
    if (booking) await finalizeBooking(booking);
  }
  return NextResponse.json({ ok: true });
}
