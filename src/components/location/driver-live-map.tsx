"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { localeTag } from "@/lib/format";
import { LiveMap } from "@/components/location/live-map";
import { useLivePoll } from "@/hooks/use-live-poll";
import {
  trackingTooltipLines,
  translateLocationSource,
  translateTrackerName,
  translateVehicleClass,
  type ActiveLoadInfo,
} from "@/lib/location-tracking-shared";

type LocResponse = {
  latest: {
    lat: number;
    lng: number;
    recordedAt: string;
    source: string;
  } | null;
  points?: Array<{ lat: number; lng: number }>;
  tracker?: {
    fullName: string | null;
    companyName: string | null;
    phone: string | null;
    vehicleLabel: string | null;
    vehiclePlate: string | null;
    vehicleClass: string | null;
    emoji: string;
    activeLoad: ActiveLoadInfo | null;
  };
};

export function DriverLiveMap({
  userId,
  loadId,
  label,
  className,
}: {
  userId: string;
  loadId?: string;
  label?: string;
  className?: string;
}) {
  const t = useTranslations("maps");
  const ts = useTranslations("status");
  const tc = useTranslations("common");
  const tt = useTranslations("tracking");
  const tv = useTranslations("vehicle");
  const locale = useLocale();
  const url = useMemo(() => {
    const qs = new URLSearchParams({ trail: "1" });
    if (loadId) qs.set("loadId", loadId);
    return `/api/location/${userId}?${qs}`;
  }, [userId, loadId]);

  const { data } = useLivePoll<LocResponse>(url, {
    intervalMs: 15_000,
    realtime: [
      {
        table: "driver_location_latest",
        filter: `user_id=eq.${userId}`,
      },
    ],
  });

  const markers = useMemo(() => {
    if (!data?.latest) return [];
    const tracker = data.tracker;
    const fullName = translateTrackerName(t, label || tracker?.fullName);
    return [
      {
        id: userId,
        lat: data.latest.lat,
        lng: data.latest.lng,
        label: fullName,
        emoji: tracker?.emoji || "🚚",
        recordedAt: data.latest.recordedAt,
        detailLines: trackingTooltipLines(
          {
            fullName,
            companyName: tracker?.companyName,
            vehicleLabel: tracker?.vehicleLabel,
            vehiclePlate: tracker?.vehiclePlate,
            vehicleClass: translateVehicleClass(tv, tracker?.vehicleClass),
            phone: tracker?.phone,
            source: data.latest.source,
            recordedAt: data.latest.recordedAt,
            activeLoad: tracker?.activeLoad,
          },
          {
            noActiveLoad: t("noActiveLoad"),
            loadLine: (ref, status) =>
              `${ref} · ${ts.has(status as "DRAFT") ? ts(status as "DRAFT") : status}`,
            localeTag: localeTag(locale),
            source: (source) => translateLocationSource(tt, source),
          },
        ),
      },
    ];
  }, [data, userId, label, t, ts, tt, tv, locale]);

  const trail = data?.points || [];

  return (
    <div className={className}>
      <h2 className="mb-2 text-[11px] font-bold tracking-wider uppercase">
        {data?.latest ? t("liveLocation") : tc("waitingLocation")}
      </h2>
      <LiveMap markers={markers} trail={trail} height={280} />
    </div>
  );
}
