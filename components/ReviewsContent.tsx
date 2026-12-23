"use client";

import Link from "next/link";
import { useTranslations } from "@/lib/translations";
import { TESTIMONIALS } from "@/lib/testimonials";

export default function ReviewsContent() {
  const { t, lang } = useTranslations();
  const isRtl = lang === "ar";
  return (
    <div dir={isRtl ? "rtl" : "ltr"}>
      <section className="bg-linear-to-br from-teal-50 to-slate-50 py-14">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h1 className="text-4xl md:text-5xl font-semibold text-teal-900">{t("reviewsTitle")}</h1>
          <p className="mt-4 text-lg text-slate-600">{t("reviewsDesc")}</p>
        </div>
      </section>
      <section className="max-w-3xl mx-auto px-6 py-12 space-y-8">
        {TESTIMONIALS.map((r, i) => (
          <figure key={i} className="bg-white border border-teal-100 rounded-2xl p-6 md:p-8 shadow-sm">
            <div className="text-5xl leading-none text-teal-300" aria-hidden="true">&ldquo;</div>
            <blockquote dir="auto" className="mt-2 text-slate-700 text-lg leading-relaxed whitespace-pre-line">
              {r.text}
            </blockquote>
            <figcaption dir="auto" className="mt-6 font-semibold text-teal-800">— {r.name}</figcaption>
          </figure>
        ))}
        <div className="text-center pt-4">
          <Link href="/consultation" className="inline-block bg-teal-600 text-white px-8 py-3 rounded-lg font-medium hover:bg-teal-700 transition">
            {t("reviewsCta")}
          </Link>
        </div>
      </section>
    </div>
  );
}
