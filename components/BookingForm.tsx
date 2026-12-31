"use client";

import { useState } from "react";
import { useTranslations } from "@/lib/translations";
import { PACKAGES, priceAed, type PackageId } from "@/lib/booking";

const input = "w-full rounded-lg border border-slate-300 px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-teal-500";

export default function BookingForm({ pkg }: { pkg: PackageId }) {
  const { t, lang } = useTranslations();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSending(true);
    setError(false);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pkg,
          lang,
          name: form.get("name"),
          email: form.get("email"),
          phone: form.get("phone"),
          day: form.get("day"),
          note: form.get("note"),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.redirectUrl) throw new Error();
      window.location.href = data.redirectUrl;
    } catch {
      setError(true);
      setSending(false);
    }
  }

  return (
    <div dir={lang === "ar" ? "rtl" : "ltr"} className="max-w-xl mx-auto px-6 py-16">
      <h1 className="text-3xl font-semibold text-teal-900">{t("bookTitle")}</h1>
      <p className="mt-2 text-slate-600">{t("bookDesc")}</p>
      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-4 flex justify-between gap-4">
        <span className="font-medium text-teal-900">{t(PACKAGES[pkg].nameKey)}</span>
        <span className="font-semibold text-teal-700" dir="ltr">{priceAed(pkg)} AED</span>
      </div>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">{t("bookName")}</label>
          <input id="name" name="name" required maxLength={100} className={input} />
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">{t("bookEmail")}</label>
          <input id="email" name="email" type="email" required maxLength={150} className={input} dir="ltr" />
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700 mb-1">{t("bookPhone")}</label>
          <input id="phone" name="phone" type="tel" required maxLength={30} className={input} dir="ltr" placeholder="+971 50 123 4567" />
        </div>
        <div>
          <label htmlFor="day" className="block text-sm font-medium text-slate-700 mb-1">{t("bookDay")}</label>
          <input id="day" name="day" type="date" required min={tomorrow} className={input} />
          <p className="mt-1 text-xs text-slate-500">{t("bookDayHint")}</p>
        </div>
        <div>
          <label htmlFor="note" className="block text-sm font-medium text-slate-700 mb-1">{t("bookNote")}</label>
          <textarea id="note" name="note" rows={3} maxLength={500} className={input} />
        </div>
        {error && <p className="text-sm text-red-600">{t("bookError")}</p>}
        <button type="submit" disabled={sending} className="w-full bg-teal-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-teal-700 transition disabled:opacity-60">
          {sending ? t("bookPaying") : t("bookPay")}
        </button>
        <p className="text-xs text-slate-500 text-center">{t("consultAedNote")}</p>
      </form>
    </div>
  );
}
