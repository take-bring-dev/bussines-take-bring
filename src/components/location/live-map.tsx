"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { localeTag } from "@/lib/format";
import { cn } from "@/lib/utils";

export type LiveMapMarker = {
  id: string;
  lat: number;
  lng: number;
  label?: string;
  sublabel?: string;
  recordedAt?: string;
  /** Vehicle emoji pin (🚗 🚐 🚚 🚛 …) */
  emoji?: string;
  /** Extra lines for hover tooltip / popup (driver, load, route) */
  detailLines?: string[];
  href?: string;
};

type Props = {
  markers: LiveMapMarker[];
  trail?: Array<{ lat: number; lng: number }>;
  className?: string;
  height?: number | string;
};

/**
 * Leaflet + OSM tiles (free). Client-only — no Google billing.
 * Vehicle emoji pins; hover shows driver + load details.
 */
export function LiveMap({
  markers,
  trail = [],
  className,
  height = 320,
}: Props) {
  const t = useTranslations("common");
  const tt = useTranslations("tracking");
  const locale = useLocale();
  const mapId = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<{
    map: import("leaflet").Map;
    layer: import("leaflet").LayerGroup;
    L: typeof import("leaflet");
  } | null>(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function boot() {
      if (!containerRef.current || mapRef.current) return;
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

      const map = L.map(containerRef.current, {
        zoomControl: true,
        attributionControl: true,
      }).setView([51.16, 10.45], 6);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      }).addTo(map);

      const layer = L.layerGroup().addTo(map);
      mapRef.current = { map, layer, L };
      setMapReady(true);
    }

    void boot();
    return () => {
      cancelled = true;
      setMapReady(false);
      if (mapRef.current) {
        mapRef.current.map.remove();
        mapRef.current = null;
      }
    };
  }, []);

  const renderMarkers = useCallback(() => {
    const ctx = mapRef.current;
    if (!ctx) return;
    const { map, layer, L } = ctx;
    layer.clearLayers();

    if (trail.length >= 2) {
      L.polyline(
        trail.map((p) => [p.lat, p.lng] as [number, number]),
        { color: "#0F6B3D", weight: 3, opacity: 0.75 },
      ).addTo(layer);
    }

    const bounds: [number, number][] = [];
    for (const m of markers) {
      if (!Number.isFinite(m.lat) || !Number.isFinite(m.lng)) continue;
      bounds.push([m.lat, m.lng]);

      const emoji = m.emoji || "🚚";
      const icon = L.divIcon({
        className: "tbd-vehicle-marker",
        html: `<div class="tbd-vehicle-pin">${emoji}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
        popupAnchor: [0, -14],
      });

      const marker = L.marker([m.lat, m.lng], { icon }).addTo(layer);
      const lines =
        m.detailLines && m.detailLines.length
          ? m.detailLines
          : ([
              m.label || tt("driver"),
              m.sublabel,
              m.recordedAt
                ? new Date(m.recordedAt).toLocaleString(localeTag(locale))
                : null,
            ].filter(Boolean) as string[]);

      const body = lines
        .map((line, i) =>
          i === 0
            ? `<strong>${escapeHtml(line)}</strong>`
            : `<div style="opacity:.85;margin-top:2px">${escapeHtml(line)}</div>`,
        )
        .join("");
      const link = m.href
        ? `<div style="margin-top:6px"><a href="${escapeAttr(m.href)}">${escapeHtml(tt("openLoad"))} →</a></div>`
        : "";

      marker.bindTooltip(body, {
        direction: "top",
        offset: [0, -12],
        opacity: 0.95,
        className: "tbd-map-tooltip",
        sticky: true,
      });
      marker.bindPopup(body + link, { maxWidth: 280 });
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], 12);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 13 });
    }
  }, [markers, trail, locale, tt]);

  useEffect(() => {
    if (!mapReady) return;
    renderMarkers();
  }, [mapReady, renderMarkers]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-card shadow-sm",
        className,
      )}
    >
      <style>{MAP_CSS}</style>
      <div
        id={`live-map-${mapId}`}
        ref={containerRef}
        style={{ height, width: "100%" }}
        className="z-0"
      />
      {!markers.length ? (
        <p className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
          {t("waitingLocation")}
        </p>
      ) : null}
    </div>
  );
}

const MAP_CSS = `
.tbd-vehicle-marker {
  background: transparent !important;
  border: none !important;
}
.tbd-vehicle-pin {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  font-size: 22px;
  line-height: 1;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.35));
  cursor: pointer;
  user-select: none;
}
.tbd-map-tooltip {
  padding: 8px 10px !important;
  border-radius: 8px !important;
  border: 1px solid rgba(85, 101, 0, 0.25) !important;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.12) !important;
  font-size: 12px !important;
  line-height: 1.35 !important;
}
`;

function escapeHtml(s: string) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(s: string) {
  return escapeHtml(s).replace(/'/g, "&#39;");
}
