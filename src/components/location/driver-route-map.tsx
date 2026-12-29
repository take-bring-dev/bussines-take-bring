"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ExternalLink, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type RouteStop = {
  id: string;
  kind: "pickup" | "delivery";
  seq: number;
  label: string;
  address: string;
  lat: number;
  lng: number;
  loadId: string;
  loadTitle?: string | null;
};

export function DriverRouteMap({
  stops,
  googleMapsUrl,
  className,
  height = 360,
}: {
  stops: RouteStop[];
  googleMapsUrl: string | null;
  className?: string;
  height?: number;
}) {
  const t = useTranslations("maps");
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let map: import("leaflet").Map | null = null;

    async function boot() {
      if (!containerRef.current || stops.length === 0) return;
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");
      if (cancelled || !containerRef.current) return;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });

      map = L.map(containerRef.current, { zoomControl: true }).setView(
        [stops[0].lat, stops[0].lng],
        8,
      );
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      }).addTo(map);

      const latlngs: [number, number][] = [];
      for (const stop of stops) {
        latlngs.push([stop.lat, stop.lng]);
        const color = stop.kind === "pickup" ? "#556500" : "#ABC629";
        const icon = L.divIcon({
          className: "",
          html: `<div style="width:28px;height:28px;border-radius:9999px;background:${color};color:${stop.kind === "pickup" ? "#fff" : "#151E10"};display:grid;place-items:center;font:700 12px system-ui;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.25)">${stop.seq}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        L.marker([stop.lat, stop.lng], { icon })
          .bindPopup(
            `<strong>${stop.label}</strong><br/>${stop.address}${
              stop.loadTitle
                ? `<br/><span style="opacity:.75">${stop.loadTitle}</span>`
                : ""
            }`,
          )
          .addTo(map);
      }

      if (latlngs.length >= 2) {
        L.polyline(latlngs, {
          color: "#556500",
          weight: 4,
          opacity: 0.85,
          dashArray: "8 6",
        }).addTo(map);
      }

      map.fitBounds(L.latLngBounds(latlngs), { padding: [36, 36] });
      if (!cancelled) setReady(true);
    }

    void boot();
    return () => {
      cancelled = true;
      map?.remove();
      setReady(false);
    };
  }, [stops]);

  if (stops.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border bg-surface-low p-6 text-center text-sm text-muted-foreground">
        {t("noStops")}
      </p>
    );
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div
        ref={containerRef}
        className="overflow-hidden rounded-lg border border-border bg-surface-low"
        style={{ height }}
      />
      {!ready ? (
        <p className="text-xs text-muted-foreground">{t("loadingMap")}</p>
      ) : null}

      <ol className="space-y-2">
        {stops.map((s) => (
          <li
            key={s.id}
            className="flex items-start gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm"
          >
            <span
              className={cn(
                "mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-[11px] font-bold",
                s.kind === "pickup"
                  ? "bg-[#556500] text-white"
                  : "bg-[#ABC629] text-[#151E10]",
              )}
            >
              {s.seq}
            </span>
            <div className="min-w-0">
              <p className="font-semibold">
                {s.label}
                <span className="ml-1 text-[11px] font-normal uppercase text-muted-foreground">
                  {s.kind === "pickup" ? t("kindPickup") : t("kindDelivery")}
                </span>
              </p>
              <p className="text-xs text-muted-foreground">{s.address}</p>
            </div>
          </li>
        ))}
      </ol>

      {googleMapsUrl ? (
        <Button
          asChild
          className="w-full gap-2 bg-[#ABC629] text-[#151E10] hover:bg-[#8FA622]"
        >
          <a href={googleMapsUrl} target="_blank" rel="noreferrer">
            <Navigation className="size-4" />
            {t("openGoogleMaps")}
            <ExternalLink className="size-3.5 opacity-70" />
          </a>
        </Button>
      ) : null}
    </div>
  );
}
