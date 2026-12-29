"use client";

import { useTranslations } from "next-intl";
import { TrackingLiveMap } from "@/components/location/tracking-live-map";

export function FleetLiveMap({ className }: { className?: string }) {
  const t = useTranslations("maps");
  return (
    <TrackingLiveMap
      mode="fleet"
      title={t("fleetMapTitle")}
      subtitle={t("fleetMapSubtitle")}
      loadHrefPrefix="/c/loads"
      className={className}
      height={360}
    />
  );
}
