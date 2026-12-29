import { createHash, randomBytes } from "crypto";
import { prisma } from "@/lib/db";
import { isValidCoord, recordDriverLocation } from "@/lib/location";

export function generateIngestToken() {
  return randomBytes(24).toString("base64url");
}

export function appOrigin() {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  if (fromEnv) return fromEnv;
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/+$/, "")}`;
  }
  return "http://localhost:3001";
}

/**
 * Origin phones can actually reach for Traccar.
 * Never hand localhost to Traccar Client — phones cannot post to the laptop.
 */
export function publicIngestOrigin() {
  const explicit = process.env.TRACCAR_PUBLIC_ORIGIN?.replace(/\/+$/, "");
  if (explicit) return explicit;

  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  if (fromEnv && !/localhost|127\.0\.0\.1/i.test(fromEnv)) return fromEnv;

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/+$/, "")}`;
  }

  // Known production host for this project (phone GPS must hit a public HTTPS API)
  return "https://bussines-take-bring.vercel.app";
}

/** OsmAnd / Traccar Client URL (device id = ingest token). */
export function traccarIngestUrl(_token?: string) {
  return `${publicIngestOrigin()}/api/location/ingest`;
}

/** GPS Logger “custom URL” template (token fixed in query). */
export function gpsLoggerUrlTemplate(token: string) {
  return `${appOrigin()}/api/location/ingest?token=${encodeURIComponent(token)}&lat=%LAT&lon=%LON&timestamp=%TIME&speed=%SPD&bearing=%DIR&altitude=%ALT&accuracy=%ACC&batt=%BATT`;
}

/** Deep link that auto-fills Server URL + Device id in Traccar Client (iOS / modern). */
export function traccarConfigDeepLink(token: string, intervalSec = 30) {
  const url = encodeURIComponent(traccarIngestUrl(token));
  const id = encodeURIComponent(token);
  return `org.traccar.client://config?url=${url}&id=${id}&interval=${intervalSec}`;
}

/** Android intent URL — opens Traccar Client with prefilled config. */
export function traccarConfigAndroidIntent(token: string, intervalSec = 30) {
  const url = encodeURIComponent(traccarIngestUrl(token));
  const id = encodeURIComponent(token);
  return `intent://config?url=${url}&id=${id}&interval=${intervalSec}#Intent;scheme=org.traccar.client;package=org.traccar.client;S.browser_fallback_url=${encodeURIComponent("https://www.traccar.org/client/")};end`;
}

/** QR image URL for the deep link (no extra npm dependency). */
export function traccarConfigQrUrl(token: string) {
  const data = encodeURIComponent(traccarConfigDeepLink(token));
  return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${data}`;
}

export function buildTraccarSetupBundle(token: string) {
  return {
    token,
    deviceIdentifier: token,
    serverUrl: traccarIngestUrl(token),
    gpsLoggerUrl: gpsLoggerUrlTemplate(token),
    deepLink: traccarConfigDeepLink(token),
    androidIntent: traccarConfigAndroidIntent(token),
    qrUrl: traccarConfigQrUrl(token),
    storeUrl: "https://www.traccar.org/client/",
  };
}

export function hashTokenHint(token: string) {
  return createHash("sha256").update(token).digest("hex").slice(0, 8);
}

type ParsedIngest = {
  token: string;
  lat: number;
  lng: number;
  accuracyM?: number | null;
  speedMps?: number | null;
  headingDeg?: number | null;
  altitudeM?: number | null;
  recordedAt?: Date;
  battery?: number | null;
  source: string;
};

function num(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

/**
 * Parse Traccar OsmAnd query, GPS Logger query, or JSON body.
 * Speed from OsmAnd/Traccar is typically knots → convert to m/s.
 */
export function parseIngestPayload(
  searchParams: URLSearchParams,
  body: Record<string, unknown> | null,
): ParsedIngest | { error: string } {
  const q = (key: string) => searchParams.get(key) ?? body?.[key];

  const token = String(
    q("token") || q("id") || q("deviceid") || q("deviceId") || "",
  ).trim();
  if (!token) return { error: "Missing token (or id)." };

  const lat = num(q("lat") ?? q("latitude"));
  const lng = num(q("lon") ?? q("lng") ?? q("longitude") ?? q("long"));
  if (lat == null || lng == null || !isValidCoord(lat, lng)) {
    return { error: "Invalid lat/lon." };
  }

  const accuracyM = num(q("accuracy") ?? q("accuracyM") ?? q("hdop"));
  const altitudeM = num(q("altitude") ?? q("alt") ?? q("altitudeM"));
  const headingDeg = num(q("bearing") ?? q("heading") ?? q("headingDeg") ?? q("dir"));
  const battery = num(q("batt") ?? q("battery"));

  // OsmAnd protocol (Traccar Client): speed in knots. JSON may send m/s.
  const speedRaw = num(q("speed") ?? q("speedMps"));
  const speedUnit = String(q("speedUnit") || q("speed_unit") || "knots").toLowerCase();
  let speedMps: number | null = null;
  if (speedRaw != null) {
    if (speedUnit === "mps" || speedUnit === "m/s" || body?.speedMps != null) {
      speedMps = speedRaw;
    } else if (speedUnit === "kmh" || speedUnit === "km/h") {
      speedMps = speedRaw / 3.6;
    } else {
      // default knots (Traccar OsmAnd)
      speedMps = speedRaw * 0.514444;
    }
  }

  let recordedAt: Date | undefined;
  const ts = q("timestamp") || q("time") || q("recordedAt");
  if (ts != null && ts !== "") {
    const n = Number(ts);
    if (Number.isFinite(n)) {
      // seconds vs ms
      recordedAt = new Date(n < 1e12 ? n * 1000 : n);
    } else {
      const d = new Date(String(ts));
      if (!Number.isNaN(d.getTime())) recordedAt = d;
    }
  }

  const source = String(q("source") || "traccar-ingest");

  return {
    token,
    lat,
    lng,
    accuracyM,
    speedMps,
    headingDeg,
    altitudeM,
    recordedAt,
    battery,
    source,
  };
}

export async function ingestWithToken(parsed: ParsedIngest) {
  const driver = await prisma.driver.findUnique({
    where: { ingestToken: parsed.token },
  });

  let userId: string | null = null;
  let driverId: string | null = null;
  let activeWhere:
    | { driverId: string }
    | { applicantUserId: string }
    | null = null;

  if (driver) {
    if (driver.status === "SUSPENDED") {
      return { ok: false as const, status: 403 as const, error: "Driver suspended." };
    }
    if (!driver.trackingEnabled) {
      return { ok: false as const, status: 403 as const, error: "Tracking disabled." };
    }
    if (!driver.userId) {
      return {
        ok: false as const,
        status: 400 as const,
        error: "Driver has no login user — recreate driver.",
      };
    }
    userId = driver.userId;
    driverId = driver.id;
    activeWhere = { driverId: driver.id };
  } else {
    const individual = await prisma.carrierIndividualProfile.findUnique({
      where: { ingestToken: parsed.token },
      select: {
        userId: true,
        trackingEnabled: true,
        user: { select: { status: true } },
      },
    });
    if (!individual) {
      return { ok: false as const, status: 401 as const, error: "Invalid token." };
    }
    if (individual.user.status === "SUSPENDED") {
      return { ok: false as const, status: 403 as const, error: "Driver suspended." };
    }
    if (!individual.trackingEnabled) {
      return { ok: false as const, status: 403 as const, error: "Tracking disabled." };
    }
    userId = individual.userId;
    activeWhere = { applicantUserId: individual.userId };
  }

  if (!userId) {
    return { ok: false as const, status: 401 as const, error: "Invalid token." };
  }

  // Attach active ASSIGNED / IN_TRANSIT load so trail + hover bind to the job
  const activeApp = await prisma.loadApplication.findFirst({
    where: {
      status: "ACCEPTED",
      ...(activeWhere && "driverId" in activeWhere
        ? {
            OR: [
              { driverId: activeWhere.driverId },
              { applicantUserId: userId },
            ],
          }
        : { applicantUserId: userId }),
      load: { status: { in: ["ASSIGNED", "IN_TRANSIT"] } },
    },
    select: { loadId: true },
    orderBy: { updatedAt: "desc" },
  });

  await recordDriverLocation(userId, {
    lat: parsed.lat,
    lng: parsed.lng,
    accuracyM: parsed.accuracyM,
    speedMps: parsed.speedMps,
    headingDeg: parsed.headingDeg,
    altitudeM: parsed.altitudeM,
    source: parsed.source,
    recordedAt: parsed.recordedAt,
    loadId: activeApp?.loadId ?? null,
  });

  const { markTraccarConfigured } = await import("@/lib/traccar-gate");
  await markTraccarConfigured(userId);

  return { ok: true as const, driverId, userId };
}

export function ingestCorsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
}
