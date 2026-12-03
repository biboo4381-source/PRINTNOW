"use client";

import clsx from "clsx";
import { twMerge } from "tailwind-merge";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CircleAlert,
  CircleCheckBig,
  Clock3,
  Delete,
  FileText,
  Home,
  ImageIcon,
  KeyRound,
  Printer,
  QrCode,
  ScanLine,
  Smartphone,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";
import { formatCollectionCodeParts } from "./format";
import type { KioskOrder, PrintJob } from "@/lib/kiosk/types";
import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/translate";
import { formatRupiah } from "@/lib/pricing";
import { KButton, ScreenTitle } from "./ui";

/*
 * All sizes use the fluid .kiosk tokens (globals.css), so each screen fits laptops (1280×720 and up),
 * tablets and large touchscreens. Below the md breakpoint, layouts stack and the page may scroll.
 */
const screen = "flex flex-1 flex-col gap-[var(--k-gap)] p-[var(--k-pad)]";
const card = "rounded-[var(--k-radius)] bg-white shadow-[var(--shadow-card)]";
const centered = "flex flex-1 flex-col items-center justify-center gap-[var(--k-gap)] p-[var(--k-pad)] text-center";
const bigIcon = "flex size-[var(--k-icon-box)] shrink-0 items-center justify-center rounded-full [&>svg]:size-[55%]";

// ─── Home ─────────────────────────────────────────────────────────────────

export function HomeScreen({ onUpload, onCode }: { onUpload: () => void; onCode: () => void }) {
  const tile =
    "flex min-h-[clamp(12rem,42vh,22rem)] flex-col items-center justify-center gap-[0.6em] rounded-[calc(var(--k-radius)*1.3)] p-[var(--k-pad)] text-center text-[length:var(--k-body)] ring-4 ring-transparent transition hover:-translate-y-0.5 active:scale-[0.99]";
  const tileIcon = "flex size-[var(--k-icon-box)] items-center justify-center rounded-[var(--k-radius)] [&>svg]:size-[55%]";
  const { t } = useI18n();
  return (
    <div className={twMerge(screen, "justify-center")}>
      <div className="text-center">
        <h1 className="text-[length:var(--k-h-hero)] font-extrabold">{t("kiosk.welcome")}</h1>
        <p className="mt-[0.3em] text-[length:var(--k-body)] text-ink-muted">{t("kiosk.whatToDo")}</p>
      </div>
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-[var(--k-gap)] md:grid-cols-2">
        <button type="button" onClick={onUpload} className={clsx(tile, "bg-white shadow-[var(--shadow-lift)] active:ring-brand")}>
          <span className={clsx(tileIcon, "bg-brand-50 text-brand")}>
            <Upload aria-hidden="true" />
          </span>
          <span className="font-display text-[length:var(--k-tile)] font-extrabold tracking-tight">{t("kiosk.uploadFile")}</span>
          <span className="max-w-md text-ink-muted">{t("kiosk.uploadFileText")}</span>
        </button>
        <button
          type="button"
          onClick={onCode}
          className={clsx(tile, "bg-brand text-white shadow-[0_18px_40px_rgb(8_119_249/0.35)] active:ring-navy")}
        >
          <span className={clsx(tileIcon, "bg-white/15")}>
            <KeyRound aria-hidden="true" />
          </span>
          <span className="font-display text-[length:var(--k-tile)] font-extrabold tracking-tight">{t("kiosk.collectionCode")}</span>
          <span className="max-w-md text-white/85">{t("kiosk.collectionCodeText")}</span>
        </button>
      </div>
    </div>
  );
}

// ─── Upload (QR) ──────────────────────────────────────────────────────────

export function UploadScreen({ qrSvg, uploadUrl, onHome }: { qrSvg: string; uploadUrl: string; onHome: () => void }) {
  const { t } = useI18n();
  const steps = [
    { icon: ScanLine, text: t("kiosk.qrStep1") },
    { icon: Smartphone, text: t("kiosk.qrStep2") },
    { icon: KeyRound, text: t("kiosk.qrStep3") },
  ];
  return (
    <div className={screen}>
      <ScreenTitle title={t("kiosk.qrTitle")} subtitle={t("kiosk.qrSubtitle")} />
      <div className="grid flex-1 grid-cols-1 items-center gap-[var(--k-gap)] md:grid-cols-[auto_1fr]">
        <div className={clsx(card, "mx-auto flex flex-col items-center p-[var(--k-pad)] shadow-[var(--shadow-lift)]")}>
          <div
            className="size-[var(--k-qr)] [&>svg]:h-full [&>svg]:w-full"
            data-testid="upload-qr"
            role="img"
            aria-label={t("kiosk.qrLabel", { url: uploadUrl })}
            dangerouslySetInnerHTML={{ __html: qrSvg }}
          />
          <p className="mt-[0.6em] flex items-center gap-[0.4em] font-mono text-[length:var(--k-small)] font-semibold text-brand">
            <QrCode className="size-[1.2em]" aria-hidden="true" />
            {uploadUrl.replace(/^https?:\/\//, "")}
          </p>
        </div>
        <ol className="space-y-[var(--k-gap)]">
          {steps.map((s, i) => (
            <li key={s.text} className={clsx(card, "flex items-center gap-[0.8em] p-[calc(var(--k-pad)*0.6)] text-[length:var(--k-body)]")}>
              <span className="flex size-[2.6em] shrink-0 items-center justify-center rounded-[0.6em] bg-brand-50 text-brand">
                <s.icon className="size-[1.3em]" aria-hidden="true" />
              </span>
              <span className="font-semibold leading-snug">
                <span className="text-brand">{i + 1}.</span> {s.text}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <KButton tone="secondary" onClick={onHome}>
          <Home aria-hidden="true" /> {t("kiosk.backHome")}
        </KButton>
      </div>
    </div>
  );
}

// ─── Collection code keypad ───────────────────────────────────────────────

export function CodeScreen({
  digits,
  onChange,
  onSubmit,
  onHome,
}: {
  digits: string;
  onChange: (d: string) => void;
  onSubmit: () => void;
  onHome: () => void;
}) {
  const { t } = useI18n();
  const complete = digits.length === 6;
  const press = (d: string) => digits.length < 6 && onChange(digits + d);

  // Laptops and desktops: type the digits, Backspace, Escape to clear, Enter to confirm.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") onChange(digits.slice(0, -1));
      else if (e.key === "Escape") onChange("");
      else if (e.key === "Enter" && complete) onSubmit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const key =
    "flex h-[var(--k-key)] items-center justify-center rounded-[var(--k-radius)] bg-white text-[length:var(--k-key-text)] font-bold shadow-[var(--shadow-card)] transition hover:bg-brand-50 active:scale-95 active:bg-brand-50";

  return (
    <div className={twMerge(screen, "grid flex-1 grid-cols-1 items-center lg:grid-cols-[1fr_auto]")}>
      <div className="space-y-[var(--k-gap)]">
        <ScreenTitle
          title={t("kiosk.codeTitle")}
          subtitle={
            <>
              {t("kiosk.codeSubtitle")}
              <span className="hidden lg:inline"> {t("kiosk.codeKeyboard")}</span>
            </>
          }
        />
        <div
          className="flex flex-wrap items-center gap-[calc(var(--k-gap)*0.5)]"
          aria-live="polite"
          aria-label={t("kiosk.codeLabel", { digits: digits.split("").join(" ") })}
          data-testid="code-display"
        >
          <span className="flex h-[var(--k-digit-h)] items-center rounded-[var(--k-radius)] bg-navy px-[0.45em] font-mono text-[length:var(--k-digit-text)] font-bold text-white">
            PN
          </span>
          {Array.from({ length: 6 }, (_, i) => (
            <span
              key={i}
              className={clsx(
                "flex h-[var(--k-digit-h)] w-[var(--k-digit-w)] items-center justify-center rounded-[var(--k-radius)] border-[3px] bg-white font-mono text-[length:var(--k-digit-text)] font-bold",
                i === digits.length ? "border-brand" : "border-line",
                i === 2 && "mr-[calc(var(--k-gap)*0.5)]",
              )}
            >
              {digits[i] ?? ""}
            </span>
          ))}
        </div>
        <div className="flex flex-wrap gap-[var(--k-gap)]">
          <KButton tone="secondary" onClick={onHome}>
            <ArrowLeft aria-hidden="true" /> {t("common.home")}
          </KButton>
          <KButton tone="success" className="min-w-[11em]" disabled={!complete} onClick={onSubmit}>
            {t("kiosk.confirmCode")}
          </KButton>
        </div>
      </div>
      <div
        className="mx-auto grid w-full max-w-[calc(var(--k-key)*4.6)] grid-cols-3 gap-[calc(var(--k-gap)*0.6)] lg:w-[calc(var(--k-key)*4.6)]"
        role="group"
        aria-label={t("kiosk.keypad")}
      >
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((d) => (
          <button key={d} type="button" className={key} onClick={() => press(d)} aria-label={d}>
            {d}
          </button>
        ))}
        <button type="button" className={twMerge(key, "text-[length:var(--k-btn)] text-danger")} onClick={() => onChange("")} aria-label={t("kiosk.clear")}>
          {t("kiosk.clear")}
        </button>
        <button type="button" className={key} onClick={() => press("0")} aria-label="0">
          0
        </button>
        <button type="button" className={twMerge(key, "text-navy")} onClick={() => onChange(digits.slice(0, -1))} aria-label={t("kiosk.delete")}>
          <Delete className="size-[0.9em]" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

// ─── Messages ─────────────────────────────────────────────────────────────

const MESSAGES: Record<string, { tone: "warning" | "error" | "info"; retry: boolean }> = {
  INVALID_CODE: { tone: "warning", retry: true },
  ALREADY_PROCESSING: { tone: "info", retry: false },
  ALREADY_COMPLETED: { tone: "info", retry: false },
  EXPIRED: { tone: "warning", retry: false },
  CANCELLED: { tone: "warning", retry: false },
  ORDER_FAILED: { tone: "error", retry: false },
  NOT_PAID: { tone: "warning", retry: false },
  RATE_LIMITED: { tone: "warning", retry: false },
  OFFLINE: { tone: "error", retry: true },
  PRINT_FILE_INVALID: { tone: "error", retry: false },
  NOT_CLAIMED: { tone: "warning", retry: false },
};

export function MessageScreen({ code, onRetry, onHome }: { code: string; onRetry: () => void; onHome: () => void }) {
  const { t } = useI18n();
  const key = code in MESSAGES ? code : "DEFAULT";
  const m = { ...(MESSAGES[code] ?? { tone: "error" as const, retry: true }), title: t(`kiosk.msg.${key}.title` as MessageKey), text: t(`kiosk.msg.${key}.text` as MessageKey) };
  const Icon = m.tone === "info" ? CircleAlert : m.tone === "warning" ? TriangleAlert : X;
  return (
    <div className={centered} data-testid="kiosk-message" data-code={code}>
      <span
        className={clsx(
          bigIcon,
          m.tone === "info" && "bg-brand-50 text-brand",
          m.tone === "warning" && "bg-warning-50 text-warning",
          m.tone === "error" && "bg-danger-50 text-danger",
        )}
      >
        <Icon aria-hidden="true" />
      </span>
      <div role="alert">
        <h1 className="text-[length:var(--k-h1)] font-extrabold">{m.title}</h1>
        <p className="mx-auto mt-[0.4em] max-w-3xl text-[length:var(--k-body)] text-ink-muted">{m.text}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-[var(--k-gap)]">
        {m.retry && (
          <KButton onClick={onRetry} className="min-w-[10em]">
            {t("common.tryAgain")}
          </KButton>
        )}
        <KButton tone="secondary" onClick={onHome} className="min-w-[10em]">
          <Home aria-hidden="true" /> {t("common.home")}
        </KButton>
      </div>
    </div>
  );
}

// ─── Order confirmation ───────────────────────────────────────────────────

export function ConfirmScreen({ order, code, onConfirm, onCancel }: { order: KioskOrder; code: string; onConfirm: () => void; onCancel: () => void }) {
  const f = order.files[0];
  const s = f.settings;
  const isImage = f.format !== "PDF";
  const Icon = isImage ? ImageIcon : FileText;
  const { t, plural } = useI18n();
  const rows: [string, string][] = [
    [t("settings.printMode"), s.colorMode === "COLOR" ? t("common.color") : t("common.blackWhite")],
    [t("settings.copies"), String(s.copies)],
    [t("kiosk.selectedPages"), isImage ? t("kiosk.photoOnA4") : s.pages === "all" ? t("kiosk.allN", { n: f.pageCount }) : s.pages],
    [t("kiosk.pagesPerCopy"), String(s.selectedPageCount)],
    [t("kiosk.totalSheets"), `${s.printedPages}`],
    [t("settings.paper"), t("kiosk.a4Single")],
    [t("kiosk.paid"), formatRupiah(order.totalPrice)],
  ];
  const [prefix, a, b] = formatCollectionCodeParts(code);
  return (
    <div className={screen} data-testid="kiosk-confirm">
      <ScreenTitle title={t("kiosk.confirmTitle")} subtitle={t("kiosk.confirmSubtitle")} />
      <div className="grid flex-1 grid-cols-1 gap-[var(--k-gap)] md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div className={clsx(card, "flex flex-col p-[var(--k-pad)] text-[length:var(--k-small)]")}>
          <span className="flex size-[calc(var(--k-icon-box)*0.75)] items-center justify-center rounded-[var(--k-radius)] bg-brand-50 text-brand [&>svg]:size-1/2">
            <Icon aria-hidden="true" />
          </span>
          <p className="mt-[1em] font-semibold text-ink-muted">{t("settings.document")}</p>
          <p className="mt-[0.2em] text-[length:var(--k-h1)] font-bold leading-tight [font-size:calc(var(--k-h1)*0.7)] [overflow-wrap:anywhere]" data-testid="confirm-name">
            {f.name}
          </p>
          <div className="mt-[0.8em] flex flex-wrap gap-[0.5em]">
            <span className="rounded-full bg-surface px-[0.9em] py-[0.35em] font-semibold">{t("upload.format")}: {f.format}</span>
            <span className="rounded-full bg-surface px-[0.9em] py-[0.35em] font-semibold">
              {t("kiosk.inDocument", { pages: plural("common.pages", f.pageCount) })}
            </span>
          </div>
          <div className="mt-auto pt-[1em] text-ink-muted">
            <p>
              {t("kiosk.code")} <span className="font-mono font-bold text-navy">{prefix} {a} {b}</span>
            </p>
            <p>
              {t("kiosk.order")} <span className="font-mono font-bold text-navy">{order.orderRef}</span>
            </p>
          </div>
        </div>
        <dl className={clsx(card, "divide-y divide-line px-[var(--k-pad)] py-[calc(var(--k-pad)*0.4)]")} data-testid="confirm-details">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-baseline justify-between gap-[1em] py-[clamp(0.45rem,1.4vmin,1rem)]">
              <dt className="text-[length:var(--k-small)] text-ink-muted">{k}</dt>
              <dd className="text-right text-[length:var(--k-body)] font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-col-reverse justify-between gap-[var(--k-gap)] sm:flex-row">
        <KButton tone="secondary" onClick={onCancel} className="min-w-[10em]">
          <ArrowLeft aria-hidden="true" /> {t("kiosk.cancelBack")}
        </KButton>
        <KButton tone="success" onClick={onConfirm} className="min-w-[12em] text-[length:calc(var(--k-btn)*1.15)]">
          <Printer aria-hidden="true" /> {t("kiosk.confirmPrint")}
        </KButton>
      </div>
    </div>
  );
}

// ─── Done / failed / recovery ─────────────────────────────────────────────

export function DoneScreen({ job, onHome, seconds = 12 }: { job: PrintJob; onHome: () => void; seconds?: number }) {
  const { t, plural } = useI18n();
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (left <= 0) onHome();
  }, [left, onHome]);
  return (
    <div className={centered} data-testid="kiosk-done">
      <span className={clsx(bigIcon, "bg-green-50 text-green")}>
        <CircleCheckBig aria-hidden="true" />
      </span>
      <div>
        <h1 className="text-[length:var(--k-h-hero)] font-extrabold">{t("kiosk.doneTitle")}</h1>
        <p className="mt-[0.4em] text-[length:var(--k-body)] text-ink-muted">
          {t("kiosk.doneText", { sheets: plural("common.sheets", job.totalSheets), ref: job.orderRef })}
        </p>
        <p className="mt-[0.5em] text-[length:var(--k-small)] font-semibold text-warning">
          {t("kiosk.doneSimulated")}
        </p>
      </div>
      <KButton onClick={onHome} className="min-w-[10em]">
        <Home aria-hidden="true" /> {t("kiosk.doneButton", { n: Math.max(0, left) })}
      </KButton>
    </div>
  );
}

export function FailedScreen({ retryable, reference, detail, onHome }: { retryable: boolean; reference?: string; detail?: string; onHome: () => void }) {
  const { t } = useI18n();
  return (
    <div className={centered} data-testid="kiosk-failed">
      <span className={clsx(bigIcon, "bg-danger-50 text-danger")}>
        <TriangleAlert aria-hidden="true" />
      </span>
      <div role="alert">
        <h1 className="text-[length:var(--k-h1)] font-extrabold">{t("kiosk.stoppedTitle")}</h1>
        <p className="mx-auto mt-[0.4em] max-w-3xl text-[length:var(--k-body)] text-ink-muted">
          {retryable
            ? t("kiosk.stoppedRetry")
            : reference
              ? t("kiosk.stoppedFinalRef", { ref: reference })
              : t("kiosk.stoppedFinal")}
        </p>
        {detail && (
          <p className="mx-auto mt-[0.8em] max-w-3xl font-mono text-[length:var(--k-small)] text-ink-muted/80 [overflow-wrap:anywhere]" data-testid="failure-detail">
            {t("kiosk.staffDetails")}{reference ? ` · ${reference}` : ""}: {detail}
          </p>
        )}
      </div>
      <KButton tone="secondary" onClick={onHome} className="min-w-[10em]">
        <Home aria-hidden="true" /> {t("common.home")}
      </KButton>
    </div>
  );
}

export function RecoveryScreen({ order, onRelease, onComplete }: { order: KioskOrder; onRelease: () => void; onComplete: () => void }) {
  const { t, rich } = useI18n();
  return (
    <div className={centered} data-testid="kiosk-recovery">
      <span className={clsx(bigIcon, "bg-warning-50 text-warning")}>
        <Clock3 aria-hidden="true" />
      </span>
      <div>
        <p className="text-[length:var(--k-small)] font-bold uppercase tracking-widest text-warning">{t("kiosk.staffNeeded")}</p>
        <h1 className="mt-[0.2em] text-[length:var(--k-h1)] font-extrabold">{t("kiosk.unfinishedTitle")}</h1>
        <p className="mx-auto mt-[0.4em] max-w-3xl text-[length:var(--k-body)] text-ink-muted">
          {rich("kiosk.unfinishedText", { ref: <span className="font-mono font-bold text-navy">{order.orderRef}</span>, name: order.files[0]?.name ?? "" })}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-[var(--k-gap)]">
        <KButton onClick={onRelease} className="min-w-[10em]">{t("kiosk.release")}</KButton>
        <KButton tone="secondary" onClick={onComplete} className="min-w-[10em]">{t("kiosk.markPrinted")}</KButton>
      </div>
    </div>
  );
}
