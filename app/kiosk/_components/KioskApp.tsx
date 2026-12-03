"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { DEFAULT_LOCALE, type Locale } from "@/lib/i18n/config";
import { I18nProvider, useI18n } from "@/lib/i18n/client";
import { LoaderCircle, Wrench, X } from "lucide-react";
import type { KioskOrder, PrintJob } from "@/lib/kiosk/types";
import { KioskApiError, kioskApi, setKioskApiLocale } from "./api";
import { type PrintOutcome, PrintingScreen } from "./PrintingScreen";
import { CodeScreen, ConfirmScreen, DoneScreen, FailedScreen, HomeScreen, MessageScreen, RecoveryScreen, UploadScreen } from "./screens";
import { KButton, KioskHeader, useIdleTimer, useWakeLock } from "./ui";

type Screen =
  | { name: "home" }
  | { name: "upload" }
  | { name: "code"; digits: string }
  | { name: "checking"; digits: string }
  | { name: "message"; code: string; digits: string }
  | { name: "confirm"; order: KioskOrder; digits: string }
  | { name: "printing"; order: KioskOrder; digits: string }
  | { name: "done"; job: PrintJob }
  | { name: "failed"; retryable: boolean; reference?: string; detail?: string }
  | { name: "recovery"; order: KioskOrder };

const IDLE_SCREENS = new Set<Screen["name"]>(["upload", "code", "message", "confirm", "failed"]);

type KioskProps = { kioskId: string; uploadUrl: string; qrSvg: string; idleSeconds: number };

/**
 * The kiosk is a shared device: the language is chosen per customer (EN | ID in the header),
 * kept in memory only, and goes back to English when a customer finishes or walks away.
 */
export function KioskApp(props: KioskProps) {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
  useEffect(() => {
    setKioskApiLocale(locale);
    document.documentElement.lang = locale;
  }, [locale]);
  const resetLocale = useCallback(() => setLocale(DEFAULT_LOCALE), []);
  return (
    <I18nProvider locale={locale} onChange={setLocale}>
      <KioskScreens {...props} onSessionEnd={resetLocale} />
    </I18nProvider>
  );
}

function KioskScreens({ kioskId, uploadUrl, qrSvg, idleSeconds, onSessionEnd }: KioskProps & { onSessionEnd: () => void }) {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [offline, setOffline] = useState(false);
  const [staffOpen, setStaffOpen] = useState(false);
  const [simulateJam, setSimulateJam] = useState(false);
  const home = useCallback(() => setScreen({ name: "home" }), []);
  /** Customer finished or walked away: home screen in the default language. */
  const endSession = useCallback(() => {
    onSessionEnd();
    setScreen({ name: "home" });
  }, [onSessionEnd]);

  useWakeLock();
  // The home screen has nothing to clear, except a language the last customer chose.
  const idleOnHome = screen.name === "home" && locale !== DEFAULT_LOCALE;
  const idleCountdown = useIdleTimer((IDLE_SCREENS.has(screen.name) || idleOnHome) && !staffOpen, idleSeconds, endSession);
  const idleLeft = screen.name === "home" ? null : idleCountdown;

  // Recovery: did this kiosk stop in the middle of a print?
  useEffect(() => {
    kioskApi
      .activeJob()
      .then((order) => order && setScreen({ name: "recovery", order }))
      .catch(() => undefined);
  }, []);

  // Heartbeat: shows an offline banner and keeps the database warm.
  useEffect(() => {
    const ping = () =>
      kioskApi
        .status()
        .then(() => setOffline(false))
        .catch((e) => setOffline(e instanceof KioskApiError && e.code === "OFFLINE"));
    const t = setInterval(ping, 4 * 60_000);
    window.addEventListener("online", ping);
    return () => {
      clearInterval(t);
      window.removeEventListener("online", ping);
    };
  }, []);

  async function verify(digits: string) {
    setScreen({ name: "checking", digits });
    try {
      const order = await kioskApi.lookup(`PN${digits}`);
      setScreen({ name: "confirm", order, digits });
    } catch (err) {
      setScreen({ name: "message", code: err instanceof KioskApiError ? err.code : "INTERNAL_ERROR", digits });
    }
  }

  const onPrinted = useCallback((o: PrintOutcome) => {
    if (o.ok) setScreen({ name: "done", job: o.job });
    else if (o.kind === "rejected") setScreen({ name: "message", code: o.code, digits: "" });
    else setScreen({ name: "failed", retryable: o.retryable, reference: o.reference, detail: o.detail });
  }, []);

  async function resolveRecovery(order: KioskOrder, action: "release" | "complete") {
    try {
      if (action === "release") await kioskApi.fail(order.orderId, "Kiosk stopped during printing; released by staff", true);
      else await kioskApi.complete(order.orderId);
    } finally {
      home();
    }
  }

  let body: React.ReactNode;
  switch (screen.name) {
    case "home":
      body = <HomeScreen onUpload={() => setScreen({ name: "upload" })} onCode={() => setScreen({ name: "code", digits: "" })} />;
      break;
    case "upload":
      body = <UploadScreen qrSvg={qrSvg} uploadUrl={uploadUrl} onHome={home} />;
      break;
    case "code":
      body = (
        <CodeScreen
          digits={screen.digits}
          onChange={(digits) => setScreen({ name: "code", digits })}
          onSubmit={() => verify(screen.digits)}
          onHome={home}
        />
      );
      break;
    case "checking":
      body = (
        <div className="flex flex-1 flex-col items-center justify-center gap-[var(--k-gap)]" role="status">
          <LoaderCircle className="size-[var(--k-icon-box)] animate-spin text-brand" aria-hidden="true" />
          <p className="text-[length:var(--k-h1)] font-bold">{t("kiosk.checking")}</p>
        </div>
      );
      break;
    case "message":
      body = <MessageScreen code={screen.code} onRetry={() => setScreen({ name: "code", digits: screen.digits })} onHome={home} />;
      break;
    case "confirm":
      body = (
        <ConfirmScreen
          order={screen.order}
          code={`PN${screen.digits}`}
          onCancel={() => setScreen({ name: "code", digits: "" })}
          onConfirm={() => setScreen({ name: "printing", order: screen.order, digits: screen.digits })}
        />
      );
      break;
    case "printing":
      body = <PrintingScreen order={screen.order} code={`PN${screen.digits}`} simulateJam={simulateJam} onFinished={(o) => { setSimulateJam(false); onPrinted(o); }} />;
      break;
    case "done":
      body = <DoneScreen job={screen.job} onHome={endSession} />;
      break;
    case "failed":
      body = <FailedScreen retryable={screen.retryable} reference={screen.reference} detail={screen.detail} onHome={endSession} />;
      break;
    case "recovery":
      body = (
        <RecoveryScreen
          order={screen.order}
          onRelease={() => resolveRecovery(screen.order, "release")}
          onComplete={() => resolveRecovery(screen.order, "complete")}
        />
      );
      break;
  }

  return (
    <div className="flex min-h-dvh flex-col" data-testid="kiosk" data-screen={screen.name}>
      <KioskHeader onStaff={() => setStaffOpen(true)} offline={offline} />
      <main className="flex flex-1 flex-col">{body}</main>
      <footer className="flex min-h-[clamp(2.5rem,5.5vmin,3.5rem)] shrink-0 items-center justify-between gap-4 border-t border-line bg-white px-[var(--k-pad)] text-[length:var(--k-small)] text-ink-muted">
        <span>{t("kiosk.needHelp")}</span>
        {idleLeft !== null ? (
          <span className="font-bold text-warning" role="status">
            {t("kiosk.idle", { n: idleLeft })}
          </span>
        ) : (
          <span className="hidden sm:inline">{t("kiosk.kioskName", { id: kioskId })}</span>
        )}
      </footer>

      {staffOpen && (
        <div role="dialog" aria-modal="true" aria-label={t("kiosk.staff.title")} className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-6">
          <div className="w-full max-w-lg rounded-[var(--k-radius)] bg-white p-[var(--k-pad)] shadow-[var(--shadow-lift)]">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-3 text-[length:var(--k-h1)] font-extrabold">
                <Wrench className="size-[0.9em] text-brand" aria-hidden="true" /> {t("kiosk.staff.title")}
              </h2>
              <button type="button" onClick={() => setStaffOpen(false)} className="flex h-14 w-14 items-center justify-center rounded-2xl hover:bg-surface" aria-label={t("kiosk.staff.close")}>
                <X className="h-8 w-8" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-[length:var(--k-small)] text-ink-muted">{t("kiosk.staff.info", { id: kioskId })}</p>
            <label className="mt-6 flex cursor-pointer items-center justify-between gap-4 rounded-2xl bg-surface p-5 text-[length:var(--k-body)] font-semibold">
              {t("kiosk.staff.jam")}
              <input type="checkbox" className="h-8 w-8 accent-[var(--color-brand)]" checked={simulateJam} onChange={(e) => setSimulateJam(e.target.checked)} />
            </label>
            <div className="mt-6 grid grid-cols-2 gap-4">
              <KButton tone="secondary" className="text-[length:var(--k-small)]" onClick={() => window.location.reload()}>{t("kiosk.staff.reload")}</KButton>
              <KButton tone="secondary" className="text-[length:var(--k-small)]" onClick={() => router.push("/kiosk/setup")}>{t("kiosk.staff.setup")}</KButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
