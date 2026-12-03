import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { getI18n } from "@/lib/i18n/server";
import { ButtonLink, Card, Container } from "@/components/ui";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Container className="max-w-xl py-16">
          <Card className="p-8 text-center">
            <p className="font-display text-5xl font-extrabold text-brand">404</p>
            <h1 className="mt-2 text-2xl font-extrabold">{t("errorPage.notFoundTitle")}</h1>
            <p className="mt-2 text-ink-muted">{t("errorPage.notFoundText")}</p>
            <ButtonLink href="/" className="mt-6">{t("common.goHome")}</ButtonLink>
          </Card>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
