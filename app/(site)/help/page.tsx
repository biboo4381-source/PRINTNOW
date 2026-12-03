import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { Keyboard, ListChecks, MapPin, Printer, Smartphone } from "lucide-react";
import { Faq } from "@/components/Faq";
import { ButtonLink, Card, Container, PageTitle } from "@/components/ui";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await getI18n()).t("meta.help") };
}

const kioskSteps = [
  { icon: MapPin, text: "help.k1" },
  { icon: Smartphone, text: "help.k2" },
  { icon: Keyboard, text: "help.k3" },
  { icon: ListChecks, text: "help.k4" },
  { icon: Printer, text: "help.k5" },
] as const;

export default async function HelpPage() {
  const { t } = await getI18n();
  return (
    <Container className="py-8 sm:py-12">
      <PageTitle eyebrow={t("help.eyebrow")} title={t("help.title")} subtitle={t("help.subtitle")} />

      <Card className="mb-8 p-6 sm:p-8">
        <h2 className="text-2xl font-extrabold">{t("help.kioskTitle")}</h2>
        <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-5">
          {kioskSteps.map((s, i) => (
            <li key={s.text} className="flex gap-3 rounded-2xl bg-surface p-4 sm:flex-col">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand shadow-sm">
                <s.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <p>
                <span className="font-bold">{i + 1}. </span>
                {t(s.text)}
              </p>
            </li>
          ))}
        </ol>
      </Card>

      <h2 className="mb-4 text-2xl font-extrabold">{t("help.faqTitle")}</h2>
      <Faq />

      <div className="mt-8 text-center">
        <ButtonLink href="/print" size="lg">
          <Printer className="h-6 w-6" aria-hidden="true" /> {t("common.startPrinting")}
        </ButtonLink>
      </div>
    </Container>
  );
}
