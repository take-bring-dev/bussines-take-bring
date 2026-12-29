import { redirect } from "next/navigation";
import { DriverGpsSetupClient } from "@/components/location/driver-gps-setup-client";
import { getTranslations } from "next-intl/server";
import { getSessionUser } from "@/lib/auth/session";
import { driverNeedsTraccarGate, roleUsesTraccarGate } from "@/lib/traccar-gate";

export async function generateMetadata() {
  const t = await getTranslations("carrier");
  const tm = await getTranslations("maps");
  return { title: t("gpsTitle"), description: tm("gpsMeta") };
}

export default async function DriverGpsSetupPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c/gps-setup");
  if (!roleUsesTraccarGate(user.role)) {
    redirect("/c");
  }
  if (await driverNeedsTraccarGate(user)) redirect("/traccar-setup");

  const t = await getTranslations("carrier");

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-6">
      <header className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">{t("gpsTitle")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("gpsHint")}</p>
      </header>
      <DriverGpsSetupClient />
    </div>
  );
}
