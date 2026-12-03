import type { Metadata } from "next";
import { intlLocale } from "@/lib/i18n/config";
import { getI18n } from "@/lib/i18n/server";
import type { Translator } from "@/lib/i18n/translate";
import { redirect } from "next/navigation";
import { CircleCheck, CircleX, Clock, Keyboard, ListChecks, LoaderCircle, MapPin, Printer, Smartphone } from "lucide-react";
import { OrderNotFound } from "@/components/OrderNotFound";
import { OrderSummary } from "@/components/OrderSummary";
import { STEP, Stepper } from "@/components/Stepper";
import { ButtonLink, Card, Container } from "@/components/ui";
import { SUPPORT_CONTACT } from "@/lib/config";
import { loadCustomerOrder } from "@/lib/order-page";
import type { OrderView } from "@/lib/services/orders";
import { CollectionCode } from "./CollectionCode";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("meta.order"), robots: { index: false } };
}
export const dynamic = "force-dynamic";

const dateFormat = (locale: string) =>
  new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });

export default async function OrderPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const i18n = await getI18n();
  const { t, rich } = i18n;
  const dateFmt = dateFormat(intlLocale(i18n.locale));
  const order = await loadCustomerOrder(orderId);
  if (!order) return <OrderNotFound />;
  if (order.status === "PENDING_PAYMENT") redirect(`/pay/${order.id}`);

  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <Stepper current={order.status === "COMPLETED" ? STEP.done : STEP.collect} />
      <StatusHeader order={order} t={t} />

      {order.status === "PAID" && order.collectionCode && (
        <>
          <CollectionCode code={order.collectionCode} />
          <p className="mt-3 flex items-center justify-center gap-2 text-center text-sm text-ink-muted">
            <Clock className="h-4 w-4" aria-hidden="true" /> {t("order.validUntil", { date: dateFmt.format(new Date(order.expiresAt)) })}
          </p>
          <KioskSteps t={t} />
        </>
      )}

      <Card className="mt-6 p-5 sm:p-6">
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold">{t("order.details")}</h2>
          <p className="text-sm text-ink-muted">
            {rich("order.reference", { ref: <span className="font-mono font-semibold text-navy" data-testid="order-ref">{order.orderRef}</span> })}
          </p>
        </div>
        {order.paidAt && <p className="text-sm text-ink-muted">{t("order.paidOn", { date: dateFmt.format(new Date(order.paidAt)) })}</p>}
        <OrderSummary order={order} />
      </Card>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <ButtonLink href="/print" variant="secondary">{t("order.printElse")}</ButtonLink>
        <ButtonLink href="/help" variant="ghost">{t("order.needHelp")}</ButtonLink>
      </div>
    </Container>
  );
}

function StatusHeader({ order, t }: { order: OrderView; t: Translator["t"] }) {
  const states: Record<string, { icon: typeof CircleCheck; color: string; title: string; text: string }> = {
    PAID: { icon: CircleCheck, color: "text-green", title: t("order.paidTitle"), text: t("order.paidText") },
    PROCESSING: { icon: LoaderCircle, color: "text-brand", title: t("order.processingTitle"), text: t("order.processingText") },
    COMPLETED: { icon: Printer, color: "text-green", title: t("order.completedTitle"), text: t("order.completedText") },
    EXPIRED: { icon: Clock, color: "text-warning", title: t("order.expiredTitle"), text: t("order.expiredText") },
    FAILED: { icon: CircleX, color: "text-danger", title: t("order.failedTitle"), text: t("order.failedText", { email: SUPPORT_CONTACT.email }) },
    CANCELLED: { icon: CircleX, color: "text-ink-muted", title: t("order.cancelledTitle"), text: t("order.cancelledText") },
  };
  const s = states[order.status] ?? states.PAID;
  return (
    <div className="mb-6 text-center" data-testid="order-status" data-status={order.status}>
      <s.icon className={`mx-auto h-14 w-14 ${s.color}`} aria-hidden="true" />
      <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">{s.title}</h1>
      <p className="mx-auto mt-2 max-w-lg text-lg text-ink-muted">{s.text}</p>
    </div>
  );
}

function KioskSteps({ t }: { t: Translator["t"] }) {
  const steps = [
    { icon: MapPin, text: t("order.k1") },
    { icon: Smartphone, text: t("order.k2") },
    { icon: Keyboard, text: t("order.k3") },
    { icon: ListChecks, text: t("order.k4") },
    { icon: Printer, text: t("order.k5") },
  ];
  return (
    <Card className="mt-6 p-5 sm:p-6">
      <h2 className="text-lg font-bold">{t("order.howToCollect")}</h2>
      <ol className="mt-3 space-y-3">
        {steps.map((s, i) => (
          <li key={s.text} className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand">
              <s.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="text-lg">
              <span className="font-bold">{i + 1}.</span> {s.text}
            </span>
          </li>
        ))}
      </ol>
    </Card>
  );
}
