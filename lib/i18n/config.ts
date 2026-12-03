/**
 * Languages of the PRINTNOW interface. English is the default; Bahasa Indonesia is optional.
 * The choice is stored in a cookie (no locale in the URL), so existing links and the kiosk's
 * permanent QR code (…/print) keep working.
 */
export const LOCALES = ["en", "id"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "pn_lang";
/** Header the kiosk sends with each API call, because its language is chosen per customer. */
export const LOCALE_HEADER = "x-pn-lang";

export const LOCALE_LABELS: Record<Locale, { short: string; name: string }> = {
  en: { short: "EN", name: "English" },
  id: { short: "ID", name: "Bahasa Indonesia" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Explicit choice (header) > saved choice (cookie) > browser language > English. */
export function resolveLocale(opts: { explicit?: string | null; cookie?: string | null; acceptLanguage?: string | null }): Locale {
  if (isLocale(opts.explicit)) return opts.explicit;
  if (isLocale(opts.cookie)) return opts.cookie;
  const first = (opts.acceptLanguage ?? "")
    .split(",")
    .map((part) => part.split(";")[0].trim().toLowerCase())
    .find(Boolean);
  if (first && (first === "id" || first.startsWith("id-") || first === "in")) return "id";
  return DEFAULT_LOCALE;
}

/** Locale for Intl date/number formatting. */
export const intlLocale = (locale: Locale) => (locale === "id" ? "id-ID" : "en-GB");

/** Reads one cookie value from a raw Cookie header. */
export function cookieFromHeader(header: string | null, name: string): string | null {
  if (!header) return null;
  for (const part of header.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return decodeURIComponent(v.join("="));
  }
  return null;
}

export function localeFromRequest(request: Request): Locale {
  return resolveLocale({
    explicit: request.headers.get(LOCALE_HEADER),
    cookie: cookieFromHeader(request.headers.get("cookie"), LOCALE_COOKIE),
    acceptLanguage: request.headers.get("accept-language"),
  });
}
