import type { Metadata } from "next";
import ReviewsContent from "@/components/ReviewsContent";

export const metadata: Metadata = {
  title: "Reviews | Arab Nurse Mentor",
  description: "Real words from nurses guided by Arab Nurse Mentor.",
};

export default function ReviewsPage() {
  return <ReviewsContent />;
}
