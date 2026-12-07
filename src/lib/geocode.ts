export type GeocodedPoint = {
  lat: number;
  lng: number;
  label: string;
  query: string;
};

export type PlaceSearchHit = {
  id: string;
  label: string;
  lat: number;
  lng: number;
  street: string;
  city: string;
  zip: string;
  country: string;
};

/** Great-circle distance in km. */
export function haversineKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}

function parseNominatimAddress(row: {
  display_name?: string;
  lat: string;
  lon: string;
  address?: Record<string, string>;
}): PlaceSearchHit {
  const addr = row.address || {};
  const street = [addr.road, addr.house_number].filter(Boolean).join(" ")
    || addr.pedestrian
    || addr.suburb
    || row.display_name?.split(",")[0]
    || "Address";
  const city =
    addr.city || addr.town || addr.village || addr.municipality || addr.county || "—";
  const zip = addr.postcode || "00000";
  const country = (addr.country_code || "de").toUpperCase();
  return {
    id: `${row.lat},${row.lon}`,
    label: row.display_name || `${street}, ${zip} ${city}`,
    lat: Number(row.lat),
    lng: Number(row.lon),
    street,
    city,
    zip: zip.slice(0, 12),
    country,
  };
}

/** Search places (Nominatim). Use from API route to keep User-Agent server-side. */
export async function searchPlaces(
  query: string,
  limit = 6,
): Promise<PlaceSearchHit[]> {
  const q = query.trim();
  if (q.length < 3) return [];

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("q", q);
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("limit", String(limit));

  const res = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": "TakeBringBusiness/1.0 (place-search; contact@take-bring.eu)",
    },
    next: { revalidate: 0 },
  });
  if (!res.ok) return [];
  const rows = (await res.json()) as Array<{
    display_name?: string;
    lat: string;
    lon: string;
    address?: Record<string, string>;
  }>;
  return rows.map(parseNominatimAddress);
}

export async function reverseGeocode(
  lat: number,
  lng: number,
): Promise<PlaceSearchHit | null> {
  const url = new URL("https://nominatim.openstreetmap.org/reverse");
  url.searchParams.set("lat", String(lat));
  url.searchParams.set("lon", String(lng));
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "1");

  const res = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": "TakeBringBusiness/1.0 (reverse-geocode; contact@take-bring.eu)",
    },
    next: { revalidate: 0 },
  });
  if (!res.ok) return null;
  const row = (await res.json()) as {
    display_name?: string;
    lat?: string;
    lon?: string;
    address?: Record<string, string>;
  };
  if (!row.lat || !row.lon) return null;
  return parseNominatimAddress({
    display_name: row.display_name,
    lat: row.lat,
    lon: row.lon,
    address: row.address,
  });
}

const cache = new Map<string, GeocodedPoint | null>();

/** Nominatim geocode (server-side). Soft-fail to null. */
export async function geocodeAddress(parts: {
  street?: string | null;
  zip?: string | null;
  city?: string | null;
  country?: string | null;
  label?: string;
}): Promise<GeocodedPoint | null> {
  const query = [parts.street, parts.zip, parts.city, parts.country || "DE"]
    .filter(Boolean)
    .join(", ")
    .trim();
  if (!query) return null;

  if (cache.has(query)) return cache.get(query) ?? null;

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", query);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");

    const res = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": "TakeBringBusiness/1.0 (gps-route; contact@take-bring.eu)",
      },
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      cache.set(query, null);
      return null;
    }
    const rows = (await res.json()) as Array<{ lat: string; lon: string }>;
    const row = rows[0];
    if (!row) {
      cache.set(query, null);
      return null;
    }
    const point: GeocodedPoint = {
      lat: Number(row.lat),
      lng: Number(row.lon),
      label: parts.label || query,
      query,
    };
    cache.set(query, point);
    return point;
  } catch {
    cache.set(query, null);
    return null;
  }
}

export function googleMapsDirectionsUrl(
  stops: Array<{ lat: number; lng: number }>,
) {
  if (stops.length === 0) return null;
  if (stops.length === 1) {
    return `https://www.google.com/maps/dir/?api=1&destination=${stops[0].lat},${stops[0].lng}&travelmode=driving`;
  }
  const origin = `${stops[0].lat},${stops[0].lng}`;
  const destination = `${stops[stops.length - 1].lat},${stops[stops.length - 1].lng}`;
  const params = new URLSearchParams({
    api: "1",
    origin,
    destination,
    travelmode: "driving",
  });
  if (stops.length > 2) {
    params.set(
      "waypoints",
      stops
        .slice(1, -1)
        .map((s) => `${s.lat},${s.lng}`)
        .join("|"),
    );
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}
