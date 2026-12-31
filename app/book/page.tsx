import type { Metadata } from "next";
import { redirect } from "next/navigation";
import BookingForm from "@/components/BookingForm";
import { isPackageId, bookingFlowReady, fallbackLink } from "@/lib/booking";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book | Arab Nurse Mentor",
  robots: { index: false },
};

export default async function BookPage({ searchParams }: { searchParams: Promise<{ pkg?: string }> }) {
  const { pkg } = await searchParams;
  if (!isPackageId(pkg)) redirect("/consultation");
  // Until the booking flow is set up in Vercel, go straight to the Ziina link.
  if (!bookingFlowReady()) redirect(fallbackLink(pkg));
  return <BookingForm pkg={pkg} />;
}
