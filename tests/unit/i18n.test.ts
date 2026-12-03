import { describe, expect, it } from "vitest";
import { cookieFromHeader, localeFromRequest, resolveLocale } from "@/lib/i18n/config";
import { en } from "@/lib/i18n/messages/en";
import { id } from "@/lib/i18n/messages/id";
import { localizeErrorResponse, translateServerMessage } from "@/lib/i18n/server-errors";
import { interpolate, makeTranslator, translate } from "@/lib/i18n/translate";

/** All dotted keys of a nested dictionary. */
function keys(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) => (typeof v === "string" ? [`${prefix}${k}`] : keys(v as object, `${prefix}${k}.`)));
}
const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
const leaf = (obj: object, key: string) => key.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], obj) as string;

describe("dictionaries", () => {
  it("English and Indonesian have exactly the same keys", () => {
    expect(keys(id).sort()).toEqual(keys(en).sort());
  });

  it("every Indonesian text keeps the same {placeholders} as English", () => {
    for (const key of keys(en)) expect(placeholders(leaf(id, key)), key).toEqual(placeholders(leaf(en, key)));
  });

  it("every Indonesian text is filled in", () => {
    for (const key of keys(id)) expect(leaf(id, key).trim(), key).not.toBe("");
  });

  it("is actually translated (not a copy of English)", () => {
    const same = keys(en).filter((k) => leaf(en, k) === leaf(id, k));
    // Brand names, formats and codes may stay the same, but the bulk must differ.
    expect(same.length / keys(en).length).toBeLessThan(0.05);
  });
});

describe("resolveLocale", () => {
  it("defaults to English", () => {
    expect(resolveLocale({})).toBe("en");
    expect(resolveLocale({ acceptLanguage: "fr-FR,fr;q=0.9" })).toBe("en");
  });
  it("follows an Indonesian browser", () => {
    expect(resolveLocale({ acceptLanguage: "id-ID,id;q=0.9,en;q=0.8" })).toBe("id");
    expect(resolveLocale({ acceptLanguage: "in" })).toBe("id");
  });
  it("a saved choice beats the browser, an explicit header beats both", () => {
    expect(resolveLocale({ cookie: "en", acceptLanguage: "id-ID" })).toBe("en");
    expect(resolveLocale({ cookie: "id", acceptLanguage: "en-US" })).toBe("id");
    expect(resolveLocale({ explicit: "en", cookie: "id" })).toBe("en");
    expect(resolveLocale({ explicit: "xx", cookie: "id" })).toBe("id");
  });
  it("reads the request (kiosk header, cookie, Accept-Language)", () => {
    expect(cookieFromHeader("a=1; pn_lang=id; b=2", "pn_lang")).toBe("id");
    expect(localeFromRequest(new Request("http://x", { headers: { cookie: "pn_lang=id" } }))).toBe("id");
    expect(localeFromRequest(new Request("http://x", { headers: { "x-pn-lang": "id", cookie: "pn_lang=en" } }))).toBe("id");
    expect(localeFromRequest(new Request("http://x"))).toBe("en");
  });
});

describe("translate", () => {
  it("interpolates and pluralises", () => {
    expect(interpolate("Page {n} of {total}", { n: 2, total: 5 })).toBe("Page 2 of 5");
    const enT = makeTranslator("en");
    const idT = makeTranslator("id");
    expect(enT.plural("common.copies", 1)).toBe("1 copy");
    expect(enT.plural("common.copies", 3)).toBe("3 copies");
    expect(idT.plural("common.copies", 3)).toBe("3 salinan");
    expect(idT.t("kiosk.collectionCode")).toBe("KODE PENGAMBILAN");
  });
  it("falls back to the key for unknown keys", () => {
    expect(translate("id", "nope.missing")).toBe("nope.missing");
  });
});

describe("server error messages", () => {
  it("keeps English for English requests", () => {
    expect(translateServerMessage("en", "Order not found.")).toBe("Order not found.");
  });
  it("translates exact and numbered messages", () => {
    expect(translateServerMessage("id", "Order not found.")).toBe("Pesanan tidak ditemukan.");
    expect(translateServerMessage("id", "This file is larger than 20 MB.")).toBe("File ini lebih besar dari 20 MB.");
    expect(translateServerMessage("id", "Page 9 doesn't exist. This document has 3 pages.")).toBe("Halaman 9 tidak ada. Dokumen ini berisi 3 halaman.");
    expect(translateServerMessage("id", "Some brand new message.")).toBe("Some brand new message.");
  });
  it("rewrites JSON error responses but keeps the code and status", async () => {
    const res = Response.json({ error: { code: "ORDER_NOT_FOUND", message: "Order not found." } }, { status: 404 });
    const out = await localizeErrorResponse(res, "id");
    expect(out.status).toBe(404);
    expect(await out.json()).toEqual({ error: { code: "ORDER_NOT_FOUND", message: "Pesanan tidak ditemukan." } });
  });
});
