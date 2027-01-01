import type { Metadata } from "next";
import ConsultationPackages from "@/components/ConsultationPackages";
import { bookingFlowReady } from "@/lib/booking";

export const metadata: Metadata = {
  title: "Consultation | Arab Nurse Mentor",
  description: "1:1 online consultation for Arab nurses who want to work in Ireland: a quick call, Basic, Standard, Premium and Full Year mentorship.",
};

export default function ConsultationPage() {
  // Use the booking form only when its settings exist in Vercel;
  // otherwise the buttons go straight to the Ziina payment links.
  return <ConsultationPackages flowReady={bookingFlowReady()} />;
}
