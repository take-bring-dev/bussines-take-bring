"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Loader2, MapPin, Search } from "lucide-react";
import type { PlaceSearchHit } from "@/lib/geocode";
import { cn } from "@/lib/utils";

export type SelectedPlace = PlaceSearchHit;

type Props = {
  label: string;
  value: SelectedPlace | null;
  onChange: (place: SelectedPlace) => void;
  placeholder?: string;
  accent?: "pickup" | "delivery";
  className?: string;
};

export function LocationSearchMap({
  label,
  value,
  onChange,
  placeholder = "Search address, city, postal code…",
  accent = "pickup",
  className,
}: Props) {
  const mapId = useId().replace(/:/g, "");
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<{
    map: import("leaflet").Map;
    marker: import("leaflet").Marker | null;
    L: typeof import("leaflet");
  } | null>(null);

  const [mounted, setMounted] = useState(false);
  const [query, setQuery] = useState(value?.label || "");
  const [hits, setHits] = useState<PlaceSearchHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (value?.label && value.label !== query) {
      setQuery(value.label);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value?.id]);

  useEffect(() => {
    if (!mounted) return;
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

      const start = value
        ? ([value.lat, value.lng] as [number, number])
        : ([51.16, 10.45] as [number, number]);
      const map = L.map(containerRef.current, { zoomControl: true }).setView(
        start,
        value ? 13 : 5,
      );
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>',
      }).addTo(map);

      let marker: import("leaflet").Marker | null = value
        ? L.marker(start).addTo(map)
        : null;

      map.on("click", async (e: { latlng: { lat: number; lng: number } }) => {
        const { lat, lng } = e.latlng;
        if (marker) marker.setLatLng([lat, lng]);
        else marker = L.marker([lat, lng]).addTo(map);
        mapRef.current = { map, marker, L };

        try {
          const res = await fetch(
            `/api/geo/search?lat=${lat}&lng=${lng}`,
          );
          const json = await res.json();
          const place = (json.places as PlaceSearchHit[] | undefined)?.[0];
          if (place) {
            onChange(place);
            setQuery(place.label);
            setHits([]);
            setOpen(false);
          } else {
            onChange({
              id: `${lat},${lng}`,
              label: `${lat.toFixed(5)}, ${lng.toFixed(5)}`,
              lat,
              lng,
              street: "Selected map point",
              city: "—",
              zip: "00000",
              country: "DE",
            });
          }
        } catch {
          /* ignore */
        }
      });

      mapRef.current = { map, marker, L };
    }

    void boot();
    return () => {
      cancelled = true;
      mapRef.current?.map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapId, mounted]);

  useEffect(() => {
    const ctx = mapRef.current;
    if (!ctx || !value) return;
    const { map, L } = ctx;
    if (ctx.marker) ctx.marker.setLatLng([value.lat, value.lng]);
    else ctx.marker = L.marker([value.lat, value.lng]).addTo(map);
    map.setView([value.lat, value.lng], Math.max(map.getZoom(), 12));
  }, [value]);

  useEffect(() => {
    if (query.trim().length < 3) {
      setHits([]);
      return;
    }
    if (value && query.trim() === value.label) return;

    const t = setTimeout(() => {
      void (async () => {
        setSearching(true);
        try {
          const res = await fetch(
            `/api/geo/search?q=${encodeURIComponent(query.trim())}`,
          );
          const json = await res.json();
          setHits(json.places || []);
          setOpen(true);
        } finally {
          setSearching(false);
        }
      })();
    }, 350);
    return () => clearTimeout(t);
  }, [query, value]);

  function pick(place: PlaceSearchHit) {
    onChange(place);
    setQuery(place.label);
    setHits([]);
    setOpen(false);
  }

  return (
    <div className={cn("relative z-0 flex flex-col gap-2", className)}>
      <label className="text-[11px] font-medium text-muted-foreground">
        {label}
      </label>
      {/* Search + results above map: Leaflet panes use z-index 200–1000 */}
      <div className="relative z-[1100]">
        <Search className="pointer-events-none absolute top-1/2 left-3 z-[1] size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => hits.length > 0 && setOpen(true)}
          className="relative z-[1] h-10 w-full rounded-lg bg-card pr-9 pl-9 text-sm shadow-sm outline-none focus:ring-2 focus:ring-primary"
          placeholder={placeholder}
          autoComplete="off"
        />
        {searching ? (
          <Loader2 className="pointer-events-none absolute top-1/2 right-3 z-[1] size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        ) : (
          <MapPin
            className={cn(
              "pointer-events-none absolute top-1/2 right-3 z-[1] size-4 -translate-y-1/2",
              accent === "pickup" ? "text-primary" : "text-success",
            )}
          />
        )}
        {open && hits.length > 0 ? (
          <ul className="absolute top-full right-0 left-0 z-[1100] mt-1 max-h-52 w-full overflow-auto rounded-lg border border-border bg-card py-1 shadow-lg">
            {hits.map((h) => (
              <li key={h.id}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-xs hover:bg-surface-low"
                  onClick={() => pick(h)}
                >
                  <span className="font-medium text-foreground">{h.city}</span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    {h.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      {mounted ? (
        <div className="relative z-0 isolate h-44 overflow-hidden rounded-lg border border-border bg-surface-low">
          <div ref={containerRef} className="h-full w-full" />
        </div>
      ) : (
        <div className="relative z-0 flex h-44 items-center justify-center rounded-lg border border-border bg-surface-low text-[11px] text-muted-foreground">
          Loading map…
        </div>
      )}
      <p className="text-[10px] text-muted-foreground">
        Search or click the map to set the exact point. Coordinates are saved
        with the load.
      </p>
      {value ? (
        <p
          className="font-mono text-[10px] text-muted-foreground"
          suppressHydrationWarning
        >
          {value.lat.toFixed(5)}, {value.lng.toFixed(5)} · {value.zip}{" "}
          {value.city}, {value.country}
        </p>
      ) : (
        <p className="text-[10px] font-medium text-destructive">
          Select a map location before submitting.
        </p>
      )}
    </div>
  );
}
