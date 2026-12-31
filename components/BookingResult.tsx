"use client";

import Link from "next/link";
import { useTranslations } from "@/lib/translations";

export default function BookingResult({ paid }: { paid: boolean }) {
  const { t, lang } = useTranslations();
  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="max-w-xl mx-auto px-6 py-20 text-center">
      <h1 className="text-3xl font-semibold text-teal-900">{paid ? t("bookSuccessTitle") : t("bookPendingTitle")}</h1>
      <p className="mt-4 text-lg text-slate-700">{paid ? t("bookSuccessDesc") : t("bookPendingDesc")}</p>
      <Link href="/consultation" className="mt-8 inline-block border border-teal-600 text-teal-700 px-6 py-3 rounded-lg font-medium hover:bg-teal-600 hover:text-white transition">
        {t("bookBack")}
      </Link>
    </div>
  );
}
