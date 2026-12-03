import { cookies, headers } from "next/headers";
import { LOCALE_COOKIE, type Locale, resolveLocale } from "./config";
import { type Translator, makeTranslator } from "./translate";

/** Language for this request (server components): saved choice, else the browser's language. */
export async function getLocale(): Promise<Locale> {
  const [c, h] = await Promise.all([cookies(), headers()]);
  return resolveLocale({ cookie: c.get(LOCALE_COOKIE)?.value, acceptLanguage: h.get("accept-language") });
}

export async function getI18n(): Promise<Translator> {
  return makeTranslator(await getLocale());
}
