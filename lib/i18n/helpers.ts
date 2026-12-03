import type { PageSelectionResult } from "../pages";
import type { MessageKey, Translator } from "./translate";

/** Localized message for a page-selection error from lib/pages. */
export function pageErrorText(t: Translator["t"], plural: Translator["plural"], result: Extract<PageSelectionResult, { ok: false }>): string {
  if (result.code === "notExist") {
    const total = Number(result.vars.total);
    return t("pages.notExist", { page: result.vars.page, pages: plural("common.pages", total) });
  }
  return t(`pages.${result.code}` as MessageKey, result.vars);
}
