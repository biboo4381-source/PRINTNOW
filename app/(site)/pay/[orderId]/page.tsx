import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { Clock, TriangleAlert } from "lucide-react";
import { OrderNotFound } from "@/components/OrderNotFound";
import { OrderSummary } from "@/components/OrderSummary";
import { STEP, Stepper } from "@/components/Stepper";
import { ButtonLink, Card, Container, PageTitle } from "@/components/ui";
import { loadCustomerOrder } from "@/lib/order-page";
import { formatRupiah } from "@/lib/pricing";
import { PayActions } from "./PayActions";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("meta.pay"), robots: { index: false } };
}
export const dynamic = "force-dynamic";

export default async function PayPage({ params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  const { t, rich } = await getI18n();
  const order = await loadCustomerOrder(orderId);
  if (!order) return <OrderNotFound />;
  if (order.paymentStatus === "PAID") redirect(`/order/${order.id}`);

  if (order.status !== "PENDING_PAYMENT") {
    return (
      <Container className="max-w-xl py-12">
        <Card className="p-8 text-center">
          <Clock className="mx-auto h-12 w-12 text-warning" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-extrabold">
            {order.status === "CANCELLED" ? t("pay.cancelled") : t("pay.expired")}
          </h1>
          <p className="mt-2 text-ink-muted">{t("pay.unpaidKept")}</p>
          <ButtonLink href="/print" className="mt-6">{t("orderNotFound.newOrder")}</ButtonLink>
        </Card>
      </Container>
    );
  }

  // Illustrative QR only: it encodes a harmless demo string, NOT a real QRIS payload.
  const qrSvg = await QRCode.toString(`PRINTNOW DEMO PAYMENT | ${order.orderRef} | NOT A REAL TRANSACTION`, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#0C2C55", light: "#FFFFFF" },
  });

  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <Stepper current={STEP.pay} />

      <div
        role="note"
        className="mb-6 flex items-center gap-3 rounded-2xl border-2 border-warning/40 bg-warning-50 px-4 py-3 font-bold text-warning"
        data-testid="demo-banner"
      >
        <TriangleAlert className="h-6 w-6 shrink-0" aria-hidden="true" />
        {t("pay.demoBanner")}
      </div>

      <PageTitle title={t("pay.title")} subtitle={rich("pay.orderRef", { ref: <span className="font-mono font-semibold text-navy">{order.orderRef}</span> })} />

      <div className="grid grid-cols-1 gap-5 md:grid-cols-[1fr_1.1fr]">
        <Card className="flex flex-col items-center p-6 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-ink-muted">{t("pay.amount")}</p>
          <p className="font-display text-4xl font-extrabold" data-testid="pay-amount">{formatRupiah(order.totalPrice)}</p>
          <div className="relative mt-5 w-full max-w-[260px] rounded-2xl border-2 border-line p-3">
            <div className="[&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: qrSvg }} aria-hidden="true" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-12 rounded-lg border-2 border-danger bg-white/95 px-3 py-1 font-display text-2xl font-extrabold tracking-widest text-danger">
              DEMO
            </span>
          </div>
          <p className="mt-3 text-sm text-ink-muted">{t("pay.qrNote")}</p>
        </Card>

        <Card className="p-5 sm:p-6">
          <h2 className="mb-2 text-lg font-bold">{t("settings.summaryTitle")}</h2>
          <OrderSummary order={order} />
        </Card>
      </div>

      <PayActions orderId={order.id} />
    </Container>
  );
}
