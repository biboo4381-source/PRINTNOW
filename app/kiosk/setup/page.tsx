import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { currentKioskId } from "@/lib/kiosk-session";
import { SetupForm } from "./SetupForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: `${t("kiosk.setup.title")} · PRINTNOW` };
}
export const dynamic = "force-dynamic";

export default async function KioskSetupPage() {
  const kioskId = await currentKioskId();
  return (
    <main className="flex flex-1 items-center justify-center p-6">
      <SetupForm pairedAs={kioskId} />
    </main>
  );
}
