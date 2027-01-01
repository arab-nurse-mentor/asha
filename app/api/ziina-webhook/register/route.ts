import { NextRequest, NextResponse } from "next/server";
import { ZIINA_API } from "@/lib/bookingServer";

// Open once: /api/ziina-webhook/register?key=<ZIINA_WEBHOOK_SECRET>
// It tells Ziina where to send payment updates.
export async function GET(request: NextRequest) {
  const secret = process.env.ZIINA_WEBHOOK_SECRET;
  if (!secret || request.nextUrl.searchParams.get("key") !== secret || !process.env.ZIINA_API_TOKEN) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }
  const origin = process.env.NEXT_PUBLIC_SITE_URL || request.nextUrl.origin;
  const res = await fetch(`${ZIINA_API}/webhook`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.ZIINA_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ url: `${origin}/api/ziina-webhook`, secret }),
  });
  return NextResponse.json({ ok: res.ok, status: res.status });
}
