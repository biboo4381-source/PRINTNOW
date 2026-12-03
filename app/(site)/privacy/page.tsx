import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { Card, Container, PageTitle } from "@/components/ui";
import { EXPIRY, SUPPORT_CONTACT } from "@/lib/config";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("meta.privacy") };
}

export default async function PrivacyPage() {
  const { t, rich } = await getI18n();
  const email = (
    <a className="font-semibold text-brand underline" href={`mailto:${SUPPORT_CONTACT.email}`}>
      {SUPPORT_CONTACT.email}
    </a>
  );
  const vars = { hours: String(EXPIRY.fileRetentionHours), unpaid: String(EXPIRY.unpaidHours), days: String(EXPIRY.paidDays) };
  return (
    <Container className="py-8 sm:py-12">
      <PageTitle eyebrow={t("privacy.eyebrow")} title={t("privacy.title")} />
      <Card className="space-y-5 p-6 text-lg text-ink-muted sm:p-8 [&_strong]:text-navy">
        <p>{rich("privacy.p1")}</p>
        <p>{rich("privacy.p2", vars)}</p>
        <p>{rich("privacy.p3")}</p>
        <p>{rich("privacy.p4")}</p>
        <p>{rich("privacy.p5", { email })}</p>
      </Card>
    </Container>
  );
}
