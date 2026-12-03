"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KeyRound, LoaderCircle, MonitorSmartphone } from "lucide-react";
import { Logo } from "@/components/Logo";
import { Alert, Button } from "@/components/ui";
import { LanguageSwitch, useI18n } from "@/lib/i18n/client";

/** Staff-only: pair this device as a PRINTNOW kiosk (once). */
export function SetupForm({ pairedAs }: { pairedAs: string | null }) {
  const router = useRouter();
  const { t } = useI18n();
  const [kioskId, setKioskId] = useState("kiosk-01");
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pair(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const res = await fetch("/kiosk/api/pair", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kioskId, key }),
    }).catch(() => null);
    if (res?.ok) {
      router.push("/kiosk");
      router.refresh();
      return;
    }
    const body = await res?.json().catch(() => null);
    setError(body?.error?.message ?? t("kiosk.setup.offline"));
    setBusy(false);
  }

  async function unpair() {
    await fetch("/kiosk/api/unpair", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="w-full max-w-xl select-text rounded-[2rem] bg-white p-8 shadow-[var(--shadow-lift)] sm:p-10">
      <div className="flex items-center justify-between gap-4">
        <Logo />
        <LanguageSwitch />
      </div>
      <h1 className="mt-6 flex items-center gap-3 text-3xl font-extrabold">
        <MonitorSmartphone className="h-8 w-8 text-brand" aria-hidden="true" /> {t("kiosk.setup.title")}
      </h1>
      <p className="mt-2 text-lg text-ink-muted">{t("kiosk.setup.intro")}</p>

      {pairedAs && (
        <Alert tone="success" className="mt-6" title={t("kiosk.setup.pairedAs", { id: pairedAs })}>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button onClick={() => router.push("/kiosk")}>{t("kiosk.setup.open")}</Button>
            <Button variant="secondary" onClick={unpair}>{t("kiosk.setup.unpair")}</Button>
          </div>
        </Alert>
      )}

      <form onSubmit={pair} className="mt-6 space-y-4">
        <div>
          <label htmlFor="kiosk-id" className="mb-1 block font-semibold">{t("kiosk.setup.id")}</label>
          <input
            id="kiosk-id"
            value={kioskId}
            onChange={(e) => setKioskId(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            className="h-14 w-full rounded-2xl border-2 border-line px-4 text-lg focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="kiosk-key" className="mb-1 block font-semibold">{t("kiosk.setup.key")}</label>
          <input
            id="kiosk-key"
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            autoComplete="off"
            className="h-14 w-full rounded-2xl border-2 border-line px-4 font-mono text-lg focus:border-brand focus:outline-none"
          />
        </div>
        {error && <Alert tone="error" title={error} />}
        <Button type="submit" size="lg" className="w-full" disabled={busy || !kioskId || !key}>
          {busy ? <LoaderCircle className="h-6 w-6 animate-spin" aria-hidden="true" /> : <KeyRound className="h-6 w-6" aria-hidden="true" />}
          {t("kiosk.setup.pair")}
        </Button>
      </form>
      <p className="mt-6 text-sm text-ink-muted">
        {t("kiosk.setup.note")}
      </p>
    </div>
  );
}
