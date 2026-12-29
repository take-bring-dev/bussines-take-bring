"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { MapPin, RefreshCw } from "lucide-react";
import { LiveMap, type LiveMapMarker } from "@/components/location/live-map";
import { Button } from "@/components/ui/button";
import { useLivePoll } from "@/hooks/use-live-poll";
import {
  trackingTooltipLines,
  translateLocationSource,
  translateTrackerName,
  translateVehicleClass,
  type ActiveLoadInfo,
} from "@/lib/location-tracking-shared";
import { localeTag } from "@/lib/format";
import { cn } from "@/lib/utils";

export type TrackingLoc = {
  userId: string;
  fullName: string;
  companyName?: string | null;
  phone?: string | null;
  vehicleLabel?: string | null;
  vehiclePlate?: string | null;
  vehicleClass?: string | null;
  emoji: string;
  lat: number;
  lng: number;
  recordedAt: string;
  source: string;
  activeLoad: ActiveLoadInfo | null;
};

type FleetResponse = {
  locations?: TrackingLoc[];
  error?: string;
};

type ShipperResponse = {
  locations?: TrackingLoc[];
  loads?: Array<{
    id: string;
    reference: string | null;
    status: string;
    pickupCity: string;
    deliveryCity: string;
    trackerUserId: string | null;
    driverName: string | null;
    hasGps: boolean;
  }>;
  error?: string;
};

type Mode = "fleet" | "shipper";

export function TrackingLiveMap({
  mode,
  title,
  subtitle,
  loadHrefPrefix,
  className,
  height = 420,
  showLoadFilter = false,
}: {
  mode: Mode;
  title: string;
  subtitle?: string;
  /** e.g. /admin/loads or /s/loads or /c/loads */
  loadHrefPrefix: string;
  className?: string;
  height?: number;
  showLoadFilter?: boolean;
}) {
  const t = useTranslations("tracking");
  const tc = useTranslations("common");
  const ts = useTranslations("status");
  const tv = useTranslations("vehicle");
  const locale = useLocale();
  const [loadId, setLoadId] = useState<string | "all">("all");

  const url = useMemo(() => {
    if (mode === "fleet") return "/api/location/fleet";
    if (loadId !== "all") {
      return `/api/location/shipper?loadId=${encodeURIComponent(loadId)}`;
    }
    return "/api/location/shipper";
  }, [mode, loadId]);

  const { data, error, loading, refresh } = useLivePoll<
    FleetResponse & ShipperResponse
  >(url, { intervalMs: 8000 });

  const locations = data?.locations || [];

  const markers: LiveMapMarker[] = useMemo(
    () =>
      locations.map((l) => {
        const fullName = translateTrackerName(t, l.fullName);
        return {
          id: l.userId,
          lat: l.lat,
          lng: l.lng,
          label: fullName,
          emoji: l.emoji || "🚚",
          recordedAt: l.recordedAt,
          detailLines: trackingTooltipLines(
            {
              ...l,
              fullName,
              vehicleClass: translateVehicleClass(tv, l.vehicleClass),
            },
            {
              loadLine: (ref, status) =>
                t("loadLine", {
                  ref,
                  status: ts.has(status) ? ts(status as "DRAFT") : status,
                }),
              noActiveLoad: t("noActiveLoad"),
              source: (source) => translateLocationSource(t, source),
              localeTag: localeTag(locale),
            },
          ),
          href: l.activeLoad
            ? `${loadHrefPrefix}/${l.activeLoad.id}`
            : undefined,
        };
      }),
    [locations, loadHrefPrefix, locale, t, ts, tv],
  );

  const loadOptions = data?.loads || [];

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-[11px] font-bold tracking-wider text-foreground uppercase">
            {title}
          </h2>
          <p className="text-[11px] text-muted-foreground">
            {subtitle || t("mapHint")}
          </p>
        </div>
        <Button
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs"
          onClick={() => void refresh()}
          disabled={loading}
        >
          <RefreshCw className="size-3.5" />
          {tc("refresh")}
        </Button>
      </div>

      {showLoadFilter && loadOptions.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={loadId === "all"}
            onClick={() => setLoadId("all")}
            label={t("allLoads", { count: loadOptions.length })}
          />
          {loadOptions.map((l) => {
            const ref =
              l.reference || `TB-${l.id.slice(0, 8).toUpperCase()}`;
            return (
              <FilterChip
                key={l.id}
                active={loadId === l.id}
                onClick={() => setLoadId(l.id)}
                label={`${ref} · ${l.pickupCity}→${l.deliveryCity}${l.hasGps ? "" : ` · ${t("noGps")}`}`}
              />
            );
          })}
        </div>
      ) : null}

      {error ? (
        <p className="text-xs text-destructive">{tc("networkError")}</p>
      ) : null}

      <LiveMap markers={markers} height={height} />

      {!loading && locations.length === 0 ? (
        <p className="rounded-lg border border-border bg-surface-low px-3 py-2 text-xs text-muted-foreground">
          {tc("waitingLocation")}
        </p>
      ) : null}

      {locations.length > 0 ? (
        <ul className="divide-y divide-border rounded-xl border border-border bg-card text-sm">
          {locations.map((l) => {
            const ref = l.activeLoad
              ? l.activeLoad.reference ||
                `TB-${l.activeLoad.id.slice(0, 8).toUpperCase()}`
              : null;
            const statusLabel = l.activeLoad
              ? ts.has(l.activeLoad.status)
                ? ts(l.activeLoad.status as "DRAFT")
                : l.activeLoad.status
              : null;
            return (
              <li
                key={l.userId}
                className="flex flex-wrap items-center gap-3 px-3 py-2.5"
              >
                <span className="text-xl" aria-hidden>
                  {l.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{translateTrackerName(t, l.fullName)}</p>
                  <p className="text-xs text-muted-foreground">
                    {[
                      l.companyName,
                      l.vehiclePlate,
                      l.vehicleLabel,
                    ]
                      .filter(Boolean)
                      .join(" · ") || tc("dash")}
                  </p>
                  {l.activeLoad ? (
                    <p className="mt-0.5 text-xs">
                      <MapPin className="mr-1 inline size-3 text-primary" />
                      {ref} · {statusLabel} ·{" "}
                      {l.activeLoad.pickupCity} → {l.activeLoad.deliveryCity}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t("noActiveLoad")}
                    </p>
                  )}
                </div>
                {l.activeLoad ? (
                  <Link
                    href={`${loadHrefPrefix}/${l.activeLoad.id}`}
                    className="text-xs font-semibold text-brand-hover underline"
                  >
                    {tc("open")}
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
        active
          ? "border-primary bg-primary/15 text-foreground"
          : "border-border bg-card text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}
