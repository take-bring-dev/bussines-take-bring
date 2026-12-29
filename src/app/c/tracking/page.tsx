import { redirect } from "next/navigation";
import { MapPinned } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { TrackingLiveMap } from "@/components/location/tracking-live-map";
import { getSessionUser } from "@/lib/auth/session";

export default async function CarrierTrackingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c/tracking");
  if (
    user.role !== "CARRIER_COMPANY_ADMIN" &&
    user.role !== "SUPER_ADMIN"
  ) {
    redirect("/c/fleet");
  }

  const t = await getTranslations("carrier");

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-4 py-4 md:px-6">
      <header className="flex items-start gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <MapPinned className="size-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">{t("trackingTitle")}</h1>
          <p className="text-sm text-muted-foreground">{t("trackingHint")}</p>
        </div>
      </header>

      <TrackingLiveMap
        mode="fleet"
        title={t("trackingTitle")}
        subtitle={t("trackingHint")}
        loadHrefPrefix="/c/loads"
        height={440}
      />
    </div>
  );
}
