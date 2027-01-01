// Packages, prices and payment links used by the booking flow.
// Prices are in UAE dirhams (AED).

export const OFFER_ENDS = new Date("2027-01-01T00:00:00+04:00");

export type PackageId = "basic" | "standard" | "premium" | "fullYear" | "quickCall";

type PackageInfo = {
  name: string; // shown on the Ziina payment page and in emails
  offerAed: number;
  regularAed: number;
  offerLink: string; // used if the booking flow is not set up yet
  regularLink: string;
  nameKey: "pkgBasicName" | "pkgStandardName" | "pkgPremiumName" | "fyName" | "quickCallBtn";
};

export const PACKAGES: Record<PackageId, PackageInfo> = {
  basic: {
    name: "Basic Package – Arab Nurse Mentor",
    offerAed: 225,
    regularAed: 249,
    offerLink: "https://pay.ziina.com/arabnursementor/to33a43IG",
    regularLink: "https://pay.ziina.com/arabnursementor/5yDdNFwae",
    nameKey: "pkgBasicName",
  },
  standard: {
    name: "Standard Package – Arab Nurse Mentor",
    offerAed: 299,
    regularAed: 329,
    offerLink: "https://pay.ziina.com/arabnursementor/mXhKKfTDJ",
    regularLink: "https://pay.ziina.com/arabnursementor/-isMYrzy4",
    nameKey: "pkgStandardName",
  },
  premium: {
    name: "Premium Package – Arab Nurse Mentor",
    offerAed: 375,
    regularAed: 415,
    offerLink: "https://pay.ziina.com/arabnursementor/SouHNYLT_",
    regularLink: "https://pay.ziina.com/arabnursementor/gZ899lB61",
    nameKey: "pkgPremiumName",
  },
  fullYear: {
    name: "Full Year Mentorship – Arab Nurse Mentor",
    offerAed: 2100,
    regularAed: 2330,
    offerLink: "https://pay.ziina.com/arabnursementor/X3qpVkTCL",
    regularLink: "https://pay.ziina.com/arabnursementor/VCd2W2P7Z3",
    nameKey: "fyName",
  },
  quickCall: {
    name: "Quick Call (15 minutes) – Arab Nurse Mentor",
    offerAed: 99,
    regularAed: 110,
    offerLink: "https://pay.ziina.com/arabnursementor/l1ephh7Bq",
    regularLink: "https://pay.ziina.com/arabnursementor/BJSEHWc_hm",
    nameKey: "quickCallBtn",
  },
};

export function isPackageId(value: unknown): value is PackageId {
  return typeof value === "string" && value in PACKAGES;
}

export function offerActive(now = new Date()) {
  return now < OFFER_ENDS;
}

export function priceAed(id: PackageId, now = new Date()) {
  const p = PACKAGES[id];
  return offerActive(now) ? p.offerAed : p.regularAed;
}

export function fallbackLink(id: PackageId, now = new Date()) {
  const p = PACKAGES[id];
  return offerActive(now) ? p.offerLink : p.regularLink;
}

// The booking flow is used only when all its settings exist in Vercel.
// Until then, buttons go straight to the Ziina payment links (as before).
export function bookingFlowReady() {
  return Boolean(
    process.env.ZIINA_API_TOKEN &&
      process.env.SANITY_API_WRITE_TOKEN &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
  );
}
