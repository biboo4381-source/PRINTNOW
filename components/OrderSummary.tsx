import { FileText, ImageIcon } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import { formatRupiah } from "@/lib/pricing";
import type { OrderView } from "@/lib/services/orders";

export async function OrderSummary({ order }: { order: OrderView }) {
  const { t, plural } = await getI18n();
  return (
    <div>
      <ul className="divide-y divide-line">
        {order.items.map((item) => {
          const Icon = item.format === "PDF" ? FileText : ImageIcon;
          return (
            <li key={item.fileId} className="flex gap-3 py-3" data-testid="summary-line">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold" title={item.name}>{item.name}</p>
                <p className="text-sm text-ink-muted">
                  {item.colorMode === "COLOR" ? t("common.color") : t("common.blackWhite")} · {plural("common.copies", item.copies)} ·{" "}
                  {item.format === "PDF"
                    ? item.pageSelection === "all"
                      ? t("summary.pagesAll", { n: item.pageCount })
                      : t("summary.pagesSome", { pages: item.pageSelection })
                    : item.imageAdjusted
                      ? t("summary.imageAdjusted")
                      : t("summary.fitted")}{" "}
                  · A4
                </p>
                <p className="text-sm text-ink-muted">
                  {t("summary.printedTimes", { n: item.printedPages, price: formatRupiah(item.pricePerPage) })}
                </p>
              </div>
              <p className="font-semibold">{formatRupiah(item.subtotal)}</p>
            </li>
          );
        })}
      </ul>
      <div className="mt-2 flex items-center justify-between border-t-2 border-navy/10 pt-3">
        <p className="font-semibold">
          {t("common.total")} <span className="font-normal text-ink-muted">· {plural("common.printedPages", order.totalPrintedPages)}</span>
        </p>
        <p className="font-display text-2xl font-extrabold" data-testid="summary-total">{formatRupiah(order.totalPrice)}</p>
      </div>
    </div>
  );
}
