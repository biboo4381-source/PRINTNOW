"use client";

import clsx from "clsx";
import { useI18n } from "@/lib/i18n/client";
import { Check } from "lucide-react";

const STEPS = ["upload", "adjust", "settings", "pay", "collect"] as const;

/** Progress indicator. `current` is 0-based; use STEPS.length when everything is done. */
export function Stepper({ current }: { current: number }) {
  const { t } = useI18n();
  return (
    <nav aria-label={t("stepper.label")} className="mb-6">
      <ol className="flex items-center gap-1 sm:gap-2">
        {STEPS.map((label, i) => {
          const done = i < current;
          const active = i === current;
          return (
            <li key={label} className="flex flex-1 items-center gap-1 last:flex-none sm:gap-2" aria-current={active ? "step" : undefined}>
              <span
                className={clsx(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                  done && "bg-green text-white",
                  active && "bg-brand text-white ring-4 ring-brand-100",
                  !done && !active && "bg-white text-ink-muted ring-1 ring-line",
                )}
              >
                {done ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
              </span>
              <span className={clsx("text-sm font-semibold", active ? "text-navy" : "hidden text-ink-muted md:inline")}>
                {t(`stepper.${label}`)}
                {done && <span className="sr-only"> ({t("common.done")})</span>}
              </span>
              {i < STEPS.length - 1 && <span className={clsx("h-0.5 min-w-2 flex-1 rounded", done ? "bg-green" : "bg-line")} aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export const STEP = { upload: 0, adjust: 1, settings: 2, pay: 3, collect: 4, done: 5 } as const;
