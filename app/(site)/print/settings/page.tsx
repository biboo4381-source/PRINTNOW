"use client";

import { useI18n } from "@/lib/i18n/client";
import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, LoaderCircle, Lock, Minus, Palette, Pencil, Plus } from "lucide-react";
import { STEP, Stepper } from "@/components/Stepper";
import { Alert, Button, Card, Container, PageTitle } from "@/components/ui";
import { LIMITS } from "@/lib/config";
import { isDefaultAdjustment } from "@/lib/image-layout";
import { formatRupiah } from "@/lib/pricing";
import { usePrintFlow } from "../PrintFlowProvider";
import { A4Thumb } from "../adjust/A4Thumb";
import { ActionBar, FileThumb } from "../parts";

export default function SettingsPage() {
  const flow = usePrintFlow();
  const { t, plural } = useI18n();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<{ message: string; code?: string } | null>(null);
  const line = flow.line;

  useEffect(() => {
    if (!flow.hydrated || submitting) return;
    if (!flow.ready) router.replace("/print");
    else if (flow.line?.pageError) router.replace("/print/adjust");
  }, [flow.hydrated, flow.ready, flow.line?.pageError, router, submitting]);

  if (!line) return <Container className="py-10" />;
  const { settings, file } = line;
  const pageCount = file.pageCount ?? 1;
  const valid = !line.pageError && !line.copiesError;

  async function createOrder() {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          item: {
            fileId: file.fileId,
            colorMode: settings.colorMode,
            copies: settings.copies,
            pageSelection: line!.pageSelection,
            ...(line!.isImage ? { imageAdjustment: settings.adjustment } : {}),
          },
        }),
      });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setError({ message: body?.error?.message ?? t("settings.createFailed"), code: body?.error?.code });
        setSubmitting(false);
        return;
      }
      router.push(`/pay/${body.orderId}`);
      flow.reset();
    } catch {
      setError({ message: t("settings.createFailed") });
      setSubmitting(false);
    }
  }

  const set = flow.updateSettings;
  const pagesLabel = line.isImage
    ? "1 (A4)"
    : line.pageSelection === "all"
      ? t("settings.pagesAll", { n: pageCount })
      : t("settings.pagesSome", { pages: line.pageSelection, count: line.selectedPageCount, total: pageCount });

  return (
    <Container className="max-w-3xl py-6 sm:py-10">
      <Stepper current={STEP.settings} />
      <PageTitle
        title={t("settings.title")}
        subtitle={t("settings.subtitle", { bw: formatRupiah(flow.prices.bwPricePerPage), color: formatRupiah(flow.prices.colorPricePerPage) })}
      />

      <Card className="p-4 sm:p-6" data-testid="settings-card">
        {/* Document */}
        <div className="flex items-center gap-4">
          {line.isImage ? <A4Thumb width={72} /> : <FileThumb file={file} className="h-[6.25rem] w-[4.5rem]" />}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink-muted">{t("upload.yourDocument")}</p>
            <h2 className="break-words text-lg font-bold leading-snug">{file.name}</h2>
            <p className="text-sm text-ink-muted">
              {line.isImage
                ? isDefaultAdjustment(settings.adjustment)
                  ? t("settings.imageFitted")
                  : t("settings.imageAdjusted")
                : `${t("upload.pages")}: ${pagesLabel}`}
            </p>
            <Link href="/print/adjust" className="mt-1 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-brand">
              <Pencil className="h-4 w-4" aria-hidden="true" /> {line.isImage ? t("settings.editImage") : t("settings.changePages")}
            </Link>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <fieldset>
            <legend className="mb-2 font-semibold">{t("settings.printMode")}</legend>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { value: "BW", label: t("common.blackWhite"), price: flow.prices.bwPricePerPage },
                  { value: "COLOR", label: t("common.color"), price: flow.prices.colorPricePerPage },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.value}
                  className={clsx(
                    "flex min-h-16 cursor-pointer flex-col justify-center rounded-2xl border-2 px-3 py-2 text-center transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-100",
                    settings.colorMode === opt.value ? "border-brand bg-brand-50" : "border-line hover:border-brand/50",
                  )}
                >
                  <input
                    type="radio"
                    name="mode"
                    value={opt.value}
                    checked={settings.colorMode === opt.value}
                    onChange={() => set({ colorMode: opt.value })}
                    className="sr-only"
                  />
                  <span className="flex items-center justify-center gap-1.5 font-bold">
                    {opt.value === "COLOR" ? (
                      <Palette className="h-4 w-4 text-brand" aria-hidden="true" />
                    ) : (
                      <span className="h-3.5 w-3.5 rounded-full bg-navy" aria-hidden="true" />
                    )}
                    {opt.label}
                  </span>
                  <span className="text-xs text-ink-muted">{formatRupiah(opt.price)} / {t("settings.perPage")}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="copies" className="mb-2 block font-semibold">
              {t("settings.copies")}
            </label>
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                className="h-14 w-14 shrink-0 px-0"
                aria-label={t("settings.fewer")}
                disabled={!(settings.copies > LIMITS.minCopies)}
                onClick={() => set({ copies: Math.max(LIMITS.minCopies, settings.copies - 1) })}
              >
                <Minus className="h-5 w-5" aria-hidden="true" />
              </Button>
              <input
                id="copies"
                type="number"
                inputMode="numeric"
                min={LIMITS.minCopies}
                max={LIMITS.maxCopies}
                value={Number.isFinite(settings.copies) ? settings.copies : ""}
                onChange={(e) => set({ copies: e.target.value === "" ? NaN : Math.floor(Number(e.target.value)) })}
                aria-invalid={!!line.copiesError}
                className="h-14 w-full min-w-0 rounded-2xl border-2 border-line text-center text-xl font-bold focus:border-brand focus:outline-none"
              />
              <Button
                variant="secondary"
                className="h-14 w-14 shrink-0 px-0"
                aria-label={t("settings.more")}
                disabled={settings.copies >= LIMITS.maxCopies}
                onClick={() => set({ copies: Math.min(LIMITS.maxCopies, (Number.isFinite(settings.copies) ? settings.copies : 0) + 1) })}
              >
                <Plus className="h-5 w-5" aria-hidden="true" />
              </Button>
            </div>
            {line.copiesError && (
              <p className="mt-2 text-sm font-medium text-danger" role="alert">{line.copiesError}</p>
            )}
          </div>
        </div>
        <p className="mt-4 rounded-2xl bg-surface px-4 py-3 text-sm text-ink-muted">
          {t("settings.paper")}: <strong className="text-navy">A4</strong>, {t("settings.singleSided")}.
        </p>
      </Card>

      <Card className="mt-4 p-4 sm:p-6" data-testid="order-summary">
        <h2 className="text-lg font-bold">{t("settings.summaryTitle")}</h2>
        <dl className="mt-3 divide-y divide-line text-[0.95rem]">
          {[
            [t("settings.document"), file.name],
            [t("upload.pages"), pagesLabel],
            [t("settings.printMode"), settings.colorMode === "COLOR" ? t("common.color") : t("common.blackWhite")],
            [t("settings.copies"), Number.isFinite(settings.copies) ? String(settings.copies) : "–"],
            [t("settings.paper"), "A4"],
            [t("settings.printedPagesLabel"), `${line.selectedPageCount} × ${Number.isFinite(settings.copies) ? settings.copies : 0} = ${line.printedPages}`],
            [t("settings.pricePerPage"), formatRupiah(line.pricePerPage)],
          ].map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-4 py-2">
              <dt className="shrink-0 text-ink-muted">{k}</dt>
              <dd className="min-w-0 break-words text-right font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>

      {error && (
        <Alert tone="error" className="mt-4" title={t("settings.notCreated")}>
          {error.message}{" "}
          {error.code === "FILE_UNAVAILABLE" && (
            <Link href="/print" className="font-semibold text-brand underline" onClick={() => flow.reset()}>
              {t("settings.startAgain")}
            </Link>
          )}
        </Alert>
      )}

      <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
        <Lock className="h-4 w-4 shrink-0" aria-hidden="true" /> {t("settings.serverConfirms")}
      </p>

      <ActionBar total={line.subtotal} label={`${t("common.total")} · ${plural("common.printedPages", line.printedPages)}`}>
        <Link href="/print/adjust" className="hidden items-center gap-1 rounded-xl px-3 font-semibold text-brand sm:flex">
          <ArrowLeft className="h-5 w-5" aria-hidden="true" /> {t("common.back")}
        </Link>
        <Button size="lg" onClick={createOrder} disabled={submitting || !valid}>
          {submitting && <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />}
          {submitting ? t("settings.preparing") : t("settings.goToPayment")}
        </Button>
      </ActionBar>
    </Container>
  );
}
