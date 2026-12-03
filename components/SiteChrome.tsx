import Link from "next/link";
import { Mail, Phone, Printer } from "lucide-react";
import { SUPPORT_CONTACT } from "@/lib/config";
import { LanguageSwitch } from "@/lib/i18n/client";
import { getI18n } from "@/lib/i18n/server";
import { Logo } from "./Logo";
import { ButtonLink, Container } from "./ui";

export async function SiteHeader({ showCta = true }: { showCta?: boolean }) {
  const { t } = await getI18n();
  return (
    <header className="sticky top-0 z-30 border-b border-line/70 bg-white/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-2">
        <Link href="/" aria-label={t("nav.homeLabel")} className="shrink-0 rounded-xl">
          <Logo />
        </Link>
        <nav aria-label={t("nav.main")} className="flex items-center gap-1 sm:gap-2">
          <Link href="/#how-it-works" className="hidden rounded-xl px-3 py-2 font-medium text-ink-muted hover:text-brand md:block">
            {t("common.howItWorks")}
          </Link>
          <Link href="/help" className="hidden rounded-xl px-3 py-2 font-medium text-ink-muted hover:text-brand sm:block">
            {t("common.help")}
          </Link>
          <LanguageSwitch />
          {showCta && (
            <ButtonLink href="/print" className="min-h-11 px-3 sm:px-4" aria-label={t("common.startPrinting")}>
              <Printer className="h-5 w-5" aria-hidden="true" />
              <span className="sm:hidden">{t("common.print")}</span>
              <span className="hidden sm:inline">{t("common.startPrinting")}</span>
            </ButtonLink>
          )}
        </nav>
      </Container>
    </header>
  );
}

export async function SiteFooter() {
  const { t } = await getI18n();
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <Container className="grid grid-cols-1 gap-8 py-10 sm:grid-cols-3">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-ink-muted">{t("nav.footerAbout")}</p>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider">{t("nav.footerHelp")}</h2>
          <ul className="mt-3 space-y-2 text-ink-muted">
            <li><Link className="hover:text-brand" href="/help">{t("nav.footerFaq")}</Link></li>
            <li><Link className="hover:text-brand" href="/privacy">{t("nav.footerPrivacy")}</Link></li>
            <li><Link className="hover:text-brand" href="/print">{t("common.startPrinting")}</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider">{t("nav.footerContact")}</h2>
          <ul className="mt-3 space-y-2 text-ink-muted">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4" aria-hidden="true" />
              <a className="hover:text-brand" href={`mailto:${SUPPORT_CONTACT.email}`}>{SUPPORT_CONTACT.email}</a>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4" aria-hidden="true" />
              <span>{SUPPORT_CONTACT.phone}</span>
            </li>
          </ul>
        </div>
      </Container>
      <div className="border-t border-line py-4 text-center text-xs text-ink-muted">
        © {new Date().getFullYear()} PRINTNOW · {t("nav.footerNote")}
      </div>
    </footer>
  );
}
