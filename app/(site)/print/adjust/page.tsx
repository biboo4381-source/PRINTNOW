"use client";

import { useI18n } from "@/lib/i18n/client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { STEP, Stepper } from "@/components/Stepper";
import { Button, Container, PageTitle } from "@/components/ui";
import type { ImageAdjustment } from "@/lib/image-layout";
import { usePrintFlow } from "../PrintFlowProvider";
import { ActionBar } from "../parts";
import { ImageAdjuster } from "./ImageAdjuster";
import { PdfPages } from "./PdfPages";

export default function AdjustPage() {
  const flow = usePrintFlow();
  const router = useRouter();
  const file = flow.file;
  const { t, plural } = useI18n();

  useEffect(() => {
    if (flow.hydrated && !flow.ready) router.replace("/print");
  }, [flow.hydrated, flow.ready, router]);

  if (!file || !flow.ready || !flow.line) return <Container className="py-10" />;
  const isImage = flow.line.isImage;

  return (
    <Container className="max-w-4xl py-6 sm:py-10">
      <Stepper current={STEP.adjust} />
      <PageTitle
        title={isImage ? t("adjust.titleImage") : t("adjust.titlePdf")}
        subtitle={
          isImage ? t("adjust.subtitleImage") : t("adjust.subtitlePdf", { name: file.name, pages: plural("common.pages", file.pageCount ?? 1) })
        }
      />
      {isImage ? <ImageStep /> : <PdfPages />}
      <ContinueBar disabled={!!flow.line.pageError} />
    </Container>
  );
}

function ImageStep() {
  const flow = usePrintFlow();
  const { updateSettings } = flow;
  const onChange = useCallback((adjustment: ImageAdjustment) => updateSettings({ adjustment }), [updateSettings]);
  return <ImageAdjuster onAdjustmentChange={onChange} />;
}

function ContinueBar({ disabled }: { disabled: boolean }) {
  const router = useRouter();
  const { t } = useI18n();
  return (
    <ActionBar>
      <Link href="/print" className="hidden items-center gap-1 rounded-xl px-3 font-semibold text-brand sm:flex">
        <ArrowLeft className="h-5 w-5" aria-hidden="true" /> {t("common.back")}
      </Link>
      <Button size="lg" disabled={disabled} onClick={() => router.push("/print/settings")} className="w-full sm:w-auto">
        {t("adjust.continueSettings")} <ArrowRight className="h-5 w-5" aria-hidden="true" />
      </Button>
    </ActionBar>
  );
}
