"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { createContext, useContext, useMemo, useTransition } from "react";
import { LOCALES, LOCALE_COOKIE, LOCALE_LABELS, type Locale } from "./config";
import { type Translator, makeTranslator } from "./translate";

interface I18nValue extends Translator {
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nValue | null>(null);

/**
 * Provides the current language to client components.
 * Website: the language is saved in a cookie and the page re-renders on the server.
 * Kiosk: pass `onChange` to keep the language in memory for the current customer only.
 */
export function I18nProvider({ locale, onChange, children }: { locale: Locale; onChange?: (l: Locale) => void; children: React.ReactNode }) {
  const router = useRouter();
  const value = useMemo<I18nValue>(
    () => ({
      ...makeTranslator(locale),
      setLocale: (next) => {
        if (onChange) return onChange(next);
        document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
        router.refresh();
      },
    }),
    [locale, onChange, router],
  );
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}

/** EN | ID switch. `size="lg"` for the kiosk. */
export function LanguageSwitch({ size = "md", className }: { size?: "md" | "lg"; className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const [pending, start] = useTransition();
  return (
    <div
      role="group"
      aria-label={t("common.language")}
      className={clsx("inline-flex shrink-0 items-center rounded-full bg-surface p-1 ring-1 ring-line", pending && "opacity-70", className)}
      data-testid="language-switch"
    >
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          aria-pressed={l === locale}
          title={LOCALE_LABELS[l].name}
          onClick={() => l !== locale && start(() => setLocale(l))}
          className={clsx(
            "rounded-full font-bold transition-colors",
            size === "lg" ? "min-h-12 min-w-14 px-4 text-[length:var(--k-small)]" : "min-h-9 min-w-9 px-2 text-sm sm:min-w-10 sm:px-2.5",
            l === locale ? "bg-brand text-white shadow-sm" : "text-ink-muted hover:text-navy",
          )}
        >
          {LOCALE_LABELS[l].short}
        </button>
      ))}
    </div>
  );
}
