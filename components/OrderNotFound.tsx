import { SearchX } from "lucide-react";
import { getI18n } from "@/lib/i18n/server";
import { ButtonLink, Card, Container } from "./ui";

export async function OrderNotFound() {
  const { t } = await getI18n();
  return (
    <Container className="max-w-xl py-12">
      <Card className="p-8 text-center">
        <SearchX className="mx-auto h-12 w-12 text-brand" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-extrabold">{t("orderNotFound.title")}</h1>
        <p className="mt-2 text-ink-muted">{t("orderNotFound.text")}</p>
        <ButtonLink href="/print" className="mt-6">{t("orderNotFound.newOrder")}</ButtonLink>
      </Card>
    </Container>
  );
}
