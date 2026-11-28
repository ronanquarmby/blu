export const storeConfig = {
  brand: {
    name: "Blu",
    slogan: "Better Living. By Blu.",
    tagline: "Thoughtfully designed water and air solutions for healthier, more comfortable homes.",
  },
  currency: {
    code: "ZAR" as const,
    locale: "en-ZA",
    symbol: "R",
  },
  /** Draft prices — replace before production. */
  pricesArePlaceholder: true,
  /** VAT rate left unset until merchant policy is confirmed. */
  vat: {
    enabled: false,
    rate: null as number | null,
    inclusiveDisplay: true,
  },
  shipping: {
    regionDefault: "ZA",
    /** Cart shows “Calculated at checkout”; checkout loads Standard / Express rates. */
    optionsConfigured: true,
    note: "Nationwide South African delivery. Choose Standard or Express at checkout.",
  },
  contact: {
    email: null as string | null,
    phone: null as string | null,
    address: null as string | null,
    note: "Contact details pending — replace in store config / admin.",
  },
  social: {
    instagram: null as string | null,
    facebook: null as string | null,
    linkedin: null as string | null,
  },
  payment: {
    provider: (process.env.PAYMENT_PROVIDER ?? "test") as "test" | "payfast" | "peach" | "stripe",
    testMode: process.env.PAYMENT_TEST_MODE !== "false",
  },
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.bluliving.co.za",
} as const;

export type StoreConfig = typeof storeConfig;

export function formatMoney(amountMinor: number, currency = storeConfig.currency) {
  const major = amountMinor / 100;
  return new Intl.NumberFormat(currency.locale, {
    style: "currency",
    currency: currency.code,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(major);
}
