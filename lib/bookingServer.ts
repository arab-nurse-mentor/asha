// Server-only helpers for the booking flow: Sanity records, Ziina, emails.
import { createClient } from "@sanity/client";
import { sendMail } from "@/lib/smtp";

export const ZIINA_API = "https://api-v2.ziina.com/api";

export function writeClient() {
  return createClient({
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "4fnznls9",
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
    apiVersion: "2024-01-01",
    useCdn: false,
    token: process.env.SANITY_API_WRITE_TOKEN,
  });
}

export type Booking = {
  _id: string;
  _rev: string;
  pkg: string;
  pkgName: string;
  amountAed: number;
  name: string;
  email: string;
  phone: string;
  day: string;
  note?: string;
  lang: string;
  piId?: string;
  status?: string;
  emailed?: boolean;
};

export async function getIntentStatus(piId: string): Promise<string | null> {
  const res = await fetch(`${ZIINA_API}/payment_intent/${encodeURIComponent(piId)}`, {
    headers: { Authorization: `Bearer ${process.env.ZIINA_API_TOKEN}` },
    cache: "no-store",
  });
  if (!res.ok) return null;
  const data = await res.json();
  return typeof data.status === "string" ? data.status : null;
}

// Checks the payment with Ziina. If it is completed and the emails were not
// sent yet, marks the booking as paid and sends both emails (once only).
export async function finalizeBooking(booking: Booking): Promise<"paid" | "unpaid"> {
  if (booking.emailed) return "paid";
  if (!booking.piId) return "unpaid";
  const status = await getIntentStatus(booking.piId);
  if (status !== "completed") return "unpaid";

  const client = writeClient();
  try {
    // ifRevisionId makes sure only one request sends the emails.
    await client.patch(booking._id).ifRevisionId(booking._rev).set({ status: "paid", emailed: true, paidAt: new Date().toISOString() }).commit();
  } catch {
    return "paid"; // another request already handled it
  }

  const notify = process.env.NOTIFY_EMAIL || process.env.SMTP_USER || "";
  const details = [
    `Package / الباقة: ${booking.pkgName}`,
    `Amount / المبلغ: ${booking.amountAed} AED`,
    `Name / الاسم: ${booking.name}`,
    `Email / البريد: ${booking.email}`,
    `WhatsApp / الواتساب: ${booking.phone}`,
    `Preferred day / اليوم المفضل: ${booking.day}`,
    booking.note ? `Note / ملاحظة: ${booking.note}` : "",
  ].filter(Boolean).join("\n");

  const results = await Promise.allSettled([
    sendMail({
      to: booking.email,
      replyTo: notify,
      subject: "تم استلام دفعتك – Arab Nurse Mentor",
      text:
        `مرحبًا ${booking.name}،\n\n` +
        `شكرًا لك. تم استلام دفعتك بنجاح، وسأتواصل معك خلال ٢٤ ساعة لتأكيد موعد جلستك.\n\n` +
        `${details}\n\n` +
        `مع التحية،\nآشا – Arab Nurse Mentor\nwww.arabnursementor.com\n\n` +
        `———\n\n` +
        `Hello ${booking.name},\n\nThank you. Your payment was received, and I will contact you within 24 hours to confirm your session time.\n\n` +
        `Best regards,\nAsha – Arab Nurse Mentor`,
    }),
    notify
      ? sendMail({
          to: notify,
          replyTo: booking.email,
          subject: `حجز جديد مدفوع: ${booking.pkgName}`,
          text: `وصل حجز جديد مدفوع ✅\n\n${details}\n\nتواصلي مع العميل خلال ٢٤ ساعة.`,
        })
      : Promise.resolve(),
  ]);
  results.forEach((r) => r.status === "rejected" && console.error("Booking email failed:", r.reason));
  return "paid";
}
