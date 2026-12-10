"use client";

import { useMemo } from "react";
import { LiveMap } from "@/components/location/live-map";
import { useLivePoll } from "@/hooks/use-live-poll";
import {
  trackingTooltipLines,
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
    const t = data.tracker;
    const fullName = label || t?.fullName || "Driver";
    return [
      {
        id: userId,
        lat: data.latest.lat,
        lng: data.latest.lng,
        label: fullName,
        emoji: t?.emoji || "🚚",
        recordedAt: data.latest.recordedAt,
        detailLines: trackingTooltipLines({
          fullName,
          companyName: t?.companyName,
          vehicleLabel: t?.vehicleLabel,
          vehiclePlate: t?.vehiclePlate,
          vehicleClass: t?.vehicleClass,
          phone: t?.phone,
          source: data.latest.source,
          recordedAt: data.latest.recordedAt,
          activeLoad: t?.activeLoad,
        }),
      },
    ];
  }, [data, userId, label]);

  const trail = data?.points || [];

  return (
    <div className={className}>
      <h2 className="mb-2 text-[11px] font-bold tracking-wider uppercase">
        Live location
      </h2>
      <LiveMap markers={markers} trail={trail} height={280} />
    </div>
  );
}
