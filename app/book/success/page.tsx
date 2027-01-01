import type { Metadata } from "next";
import BookingResult from "@/components/BookingResult";
import { bookingFlowReady } from "@/lib/booking";
import { writeClient, finalizeBooking, type Booking } from "@/lib/bookingServer";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Booking | Arab Nurse Mentor",
  robots: { index: false },
};

export default async function BookingSuccessPage({ searchParams }: { searchParams: Promise<{ b?: string }> }) {
  const { b } = await searchParams;
  let paid = false;
  if (b && b.startsWith("bookings.") && bookingFlowReady()) {
    try {
      const booking = await writeClient().getDocument<Booking>(b);
      if (booking) paid = (await finalizeBooking(booking)) === "paid";
    } catch (err) {
      console.error("Booking check failed:", err);
    }
  }
  return <BookingResult paid={paid} />;
}
