"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, MonitorCog } from "lucide-react";
import { useI18n } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/translate";
import { PrinterError, type PrintProgress, SimulatedPrinter } from "@/lib/kiosk/printer";
import type { KioskOrder, PrintJob } from "@/lib/kiosk/types";
import { KioskApiError, kioskApi } from "./api";

type Stage = "claim" | "prepare" | "preview" | "print" | "finish";
const STAGES: { id: Stage; label: MessageKey }[] = [
  { id: "claim", label: "kiosk.print.stageClaim" },
  { id: "prepare", label: "kiosk.print.stagePrepare" },
  { id: "preview", label: "kiosk.print.stagePreview" },
  { id: "print", label: "kiosk.print.stagePrint" },
  { id: "finish", label: "kiosk.print.stageFinish" },
];

type PdfDoc = import("pdfjs-dist").PDFDocumentProxy;

export type PrintOutcome =
  | { ok: true; job: PrintJob }
  | { ok: false; kind: "rejected"; code: string } // claim refused (already processing/completed…)
  | { ok: false; kind: "failed"; retryable: boolean; reference: string; detail: string };

/**
 * Runs one real order through the (simulated) printer:
 * claim (PAID → PROCESSING) → prepare (server loads + verifies the actual print file) →
 * print each sheet of the job → complete (→ COMPLETED). Failures are reported to the server.
 */
export function PrintingScreen({
  order,
  code,
  simulateJam,
  onFinished,
}: {
  order: KioskOrder;
  code: string;
  simulateJam: boolean;
  onFinished: (o: PrintOutcome) => void;
}) {
  const { t, plural } = useI18n();
  const [stage, setStage] = useState<Stage>("claim");
  const [job, setJob] = useState<PrintJob | null>(null);
  const [progress, setProgress] = useState<PrintProgress | null>(null);
  const [doc, setDoc] = useState<PdfDoc | null>(null);
  const started = useRef(false);
  const finishedRef = useRef(onFinished);
  useEffect(() => {
    finishedRef.current = onFinished;
  }, [onFinished]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    // Mutable holder so the catch block sees the stage reached (TS can't track closure writes).
    const at: { stage: Stage } = { stage: "claim" };
    const go = (s: Stage) => {
      at.stage = s;
      setStage(s);
    };

    (async () => {
      try {
        await kioskApi.claim(order.orderId, code);
        go("prepare");
        const prepared = await kioskApi.prepare(order.orderId);
        setJob(prepared);
        go("preview");
        const bytes = await kioskApi.file(order.orderId);
        if (bytes) {
          try {
            const pdfjs = await import("pdfjs-dist");
            pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
            setDoc(await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise);
          } catch {
            /* preview is optional */
          }
        }
        go("print");
        const printer = new SimulatedPrinter({ failAtSheet: simulateJam ? Math.min(2, prepared.totalSheets) : null });
        await printer.print(prepared, setProgress);
        go("finish");
        let lastErr: unknown;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            await kioskApi.complete(order.orderId);
            lastErr = null;
            break;
          } catch (err) {
            lastErr = err;
            await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
          }
        }
        if (lastErr) throw lastErr;
        finishedRef.current({ ok: true, job: prepared });
      } catch (err) {
        // Short technical reason, shown in small print for staff and saved with the order.
        const detail = `${at.stage}: ${err instanceof KioskApiError ? `${err.code} (${err.status || "no response"}) ${err.message}` : err instanceof Error ? err.message : String(err)}`.slice(0, 300);
        if (err instanceof PrinterError) {
          await kioskApi.fail(order.orderId, err.message, err.retryable).catch(() => undefined);
          finishedRef.current({ ok: false, kind: "failed", retryable: err.retryable, reference: order.orderRef, detail });
          return;
        }
        if (at.stage === "claim" && err instanceof KioskApiError) {
          finishedRef.current({ ok: false, kind: "rejected", code: err.code });
          return;
        }
        if (at.stage === "prepare" && err instanceof KioskApiError && err.code === "PRINT_FILE_INVALID") {
          // The server already marked the order FAILED with the reason.
          finishedRef.current({ ok: false, kind: "failed", retryable: false, reference: order.orderRef, detail });
          return;
        }
        // Anything else (network, server error): release the order so the code can be used again.
        await kioskApi.fail(order.orderId, `Kiosk error during ${detail}`, true).catch(() => undefined);
        finishedRef.current({ ok: false, kind: "failed", retryable: true, reference: order.orderRef, detail });
      }
    })();
  }, [order, code, simulateJam]);

  const pct = progress ? Math.round((progress.sheet / progress.totalSheets) * 100) : stage === "finish" ? 100 : 0;
  const stageIndex = STAGES.findIndex((s) => s.id === stage);

  return (
    <div className="flex flex-1 flex-col gap-[var(--k-gap)] p-[var(--k-pad)]" data-testid="kiosk-printing" data-stage={stage}>
      <div className="flex items-center gap-[0.5em] rounded-[var(--k-radius)] border-2 border-warning/40 bg-warning-50 px-[1em] py-[0.6em] text-[length:var(--k-body)] font-bold text-warning" role="note">
        <MonitorCog className="size-[1.3em] shrink-0" aria-hidden="true" /> {t("kiosk.print.banner")}
      </div>
      <div className="grid flex-1 grid-cols-1 gap-[var(--k-gap)] md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="flex items-center justify-center rounded-[var(--k-radius)] bg-[#dfe7f1] p-[calc(var(--k-pad)*0.6)]">
          <PagePreview doc={doc} page={progress?.page ?? job?.pages[0] ?? 1} colorMode={job?.colorMode ?? "COLOR"} />
        </div>
        <div className="flex flex-col gap-[var(--k-gap)]">
          <div>
            <h1 className="text-[length:var(--k-h1)] font-extrabold">{stage === "finish" ? t("kiosk.print.finishing") : t("kiosk.print.title")}</h1>
            <p className="mt-[0.3em] text-[length:var(--k-body)] text-ink-muted [overflow-wrap:anywhere]">{order.files[0]?.name}</p>
          </div>
          <div>
            <div className="h-[clamp(0.9rem,2vmin,1.5rem)] overflow-hidden rounded-full bg-white shadow-inner" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
              <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-[0.5em] text-[length:calc(var(--k-body)*1.15)] font-bold tabular-nums" data-testid="print-progress">
              {progress
                ? t("kiosk.print.progress", {
                    sheet: progress.sheet,
                    sheets: progress.totalSheets,
                    page: job?.originalPages[job.pages.indexOf(progress.page)] ?? progress.page,
                    copy: progress.copy,
                    copies: progress.copies,
                  })
                : job
                  ? t("kiosk.print.toPrint", { sheets: plural("common.sheets", job.totalSheets) })
                  : t("kiosk.print.preparing")}
            </p>
            {job && (
              <p className="mt-[0.2em] text-[length:var(--k-small)] text-ink-muted">
                A4 · {job.colorMode === "COLOR" ? t("common.color") : t("common.blackWhite")} · {plural("common.copies", job.copies)}
              </p>
            )}
          </div>
          <ol className="space-y-[calc(var(--k-gap)*0.5)] text-[length:var(--k-body)]">
            {STAGES.map((s, i) => {
              const done = i < stageIndex;
              const active = i === stageIndex;
              return (
                <li key={s.id} className={clsx("flex items-center gap-[0.6em]", !done && !active && "text-ink-muted/60")}>
                  <span
                    className={clsx(
                      "flex size-[1.6em] shrink-0 items-center justify-center rounded-full [&>svg]:size-[60%]",
                      done && "bg-green text-white",
                      active && "bg-brand text-white",
                      !done && !active && "bg-white ring-2 ring-line",
                    )}
                  >
                    {done ? <Check aria-hidden="true" /> : active ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : null}
                  </span>
                  <span className={clsx(active && "font-bold")}>{t(s.label)}</span>
                </li>
              );
            })}
          </ol>
          <p className="mt-auto text-[length:var(--k-small)] text-ink-muted">{t("kiosk.print.wait")}</p>
        </div>
      </div>
    </div>
  );
}

/** Renders the page currently being "printed" from the actual print file. */
function PagePreview({ doc, page, colorMode }: { doc: PdfDoc | null; page: number; colorMode: "BW" | "COLOR" }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [rendered, setRendered] = useState(0);
  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    let task: { cancel: () => void } | null = null;
    (async () => {
      try {
        const p = await doc.getPage(page);
        const base = p.getViewport({ scale: 1 });
        const viewport = p.getViewport({ scale: 900 / base.height });
        const canvas = ref.current;
        if (!canvas || cancelled) return;
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        const r = p.render({ canvas, viewport });
        task = r;
        await r.promise;
        if (!cancelled) setRendered(page);
      } catch {
        /* superseded */
      }
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, page]);

  return (
    <div className="relative flex h-full max-h-[min(34rem,50vh)] w-full items-center justify-center">
      <canvas
        ref={ref}
        data-testid="print-preview"
        data-page={rendered}
        className={clsx("h-full max-h-[min(34rem,50vh)] w-auto max-w-full rounded bg-white shadow-[0_8px_28px_rgb(12_44_85/0.2)]", colorMode === "BW" && "grayscale", !rendered && "hidden")}
      />
      {!rendered && (
        <div className="flex aspect-[1/1.414] h-full max-h-[min(34rem,50vh)] items-center justify-center rounded bg-white shadow">
          <LoaderCircle className="h-12 w-12 animate-spin text-line" aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
