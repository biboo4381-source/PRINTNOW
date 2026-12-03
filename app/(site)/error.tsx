"use client";

import { useI18n } from "@/lib/i18n/client";
import { RefreshCw, TriangleAlert } from "lucide-react";
import { Button, ButtonLink, Card, Container } from "@/components/ui";
import { SUPPORT_CONTACT } from "@/lib/config";

/** Friendly fallback when a page fails on the server (e.g. database temporarily unavailable). */
export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t, rich } = useI18n();
  const email = <a className="font-semibold text-brand underline" href={`mailto:${SUPPORT_CONTACT.email}`}>{SUPPORT_CONTACT.email}</a>;
  return (
    <Container className="max-w-xl py-16">
      <Card className="p-8 text-center">
        <TriangleAlert className="mx-auto h-12 w-12 text-warning" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-extrabold">{t("errorPage.title")}</h1>
        <p className="mt-2 text-ink-muted">
          {rich("errorPage.text", { email })}
        </p>
        {error.digest && <p className="mt-2 font-mono text-xs text-ink-muted">{t("errorPage.errorId", { id: error.digest })}</p>}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button onClick={reset}>
            <RefreshCw className="h-5 w-5" aria-hidden="true" /> {t("common.tryAgain")}
          </Button>
          <ButtonLink href="/" variant="secondary">{t("common.goHome")}</ButtonLink>
        </div>
      </Card>
    </Container>
  );
}
