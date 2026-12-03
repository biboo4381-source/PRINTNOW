import { ChevronDown } from "lucide-react";
import { LIMITS, SUPPORT_CONTACT } from "@/lib/config";
import { getI18n } from "@/lib/i18n/server";
import type { MessageKey } from "@/lib/i18n/translate";

const ITEMS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export async function Faq({ count = ITEMS.length }: { count?: number }) {
  const { t, rich } = await getI18n();
  const email = (
    <a className="font-semibold text-brand underline" href={`mailto:${SUPPORT_CONTACT.email}`}>
      {SUPPORT_CONTACT.email}
    </a>
  );
  return (
    <div className="divide-y divide-line overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)]">
      {ITEMS.slice(0, count).map((n) => (
        <details key={n} className="group">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-lg font-semibold hover:bg-surface/60 [&::-webkit-details-marker]:hidden">
            {t(`faq.q${n}` as MessageKey)}
            <ChevronDown className="h-5 w-5 shrink-0 text-brand transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-5 pb-5 text-ink-muted">
            {rich(`faq.a${n}` as MessageKey, { email, mb: String(LIMITS.maxFileBytes / (1024 * 1024)) })}
          </div>
        </details>
      ))}
    </div>
  );
}
