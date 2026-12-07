import { prisma } from "@/lib/db";
import { generateIngestToken } from "@/lib/location-ingest";

/** Max age of last GPS ping before driver is blocked from the rest of /c. */
export const GPS_FRESH_MS = 30 * 60 * 1000;

export type DriverGpsStatus = {
  needsSetup: boolean;
  hasToken: boolean;
  trackingEnabled: boolean;
  lastPingAt: string | null;
  lastSource: string | null;
  fresh: boolean;
  driverId: string | null;
};

/**
 * Ensure fleet driver row has an ingest token (create if missing).
 * Returns the plaintext token when newly created or `revealToken` is true.
 */
export async function ensureDriverIngestToken(
  driverId: string,
  opts?: { rotate?: boolean },
) {
  const driver = await prisma.driver.findUnique({
    where: { id: driverId },
    select: { id: true, ingestToken: true, userId: true },
  });
  if (!driver) return null;

  if (driver.ingestToken && !opts?.rotate) {
    return { token: driver.ingestToken, created: false as const };
  }

  const token = generateIngestToken();
  await prisma.driver.update({
    where: { id: driverId },
    data: {
      ingestToken: token,
      ingestTokenAt: new Date(),
      trackingEnabled: true,
    },
  });
  return { token, created: true as const };
}

export async function getDriverGpsStatus(userId: string): Promise<DriverGpsStatus> {
  const driver = await prisma.driver.findUnique({
    where: { userId },
    select: {
      id: true,
      ingestToken: true,
      trackingEnabled: true,
    },
  });

  if (!driver) {
    return {
      needsSetup: false,
      hasToken: false,
      trackingEnabled: false,
      lastPingAt: null,
      lastSource: null,
      fresh: false,
      driverId: null,
    };
  }

  const latest = await prisma.driverLocationLatest.findUnique({
    where: { userId },
    select: { recordedAt: true, source: true },
  });

  const lastPingAt = latest?.recordedAt?.toISOString() ?? null;
  const ageMs = latest
    ? Date.now() - latest.recordedAt.getTime()
    : Number.POSITIVE_INFINITY;
  const fresh = ageMs <= GPS_FRESH_MS;
  const hasToken = Boolean(driver.ingestToken);

  return {
    needsSetup: !hasToken || !driver.trackingEnabled || !fresh,
    hasToken,
    trackingEnabled: driver.trackingEnabled,
    lastPingAt,
    lastSource: latest?.source ?? null,
    fresh,
    driverId: driver.id,
  };
}

/** True when a CARRIER_DRIVER must finish GPS setup before using marketplace. */
export async function driverNeedsGpsGate(user: {
  id: string;
  role: string;
}): Promise<boolean> {
  if (user.role !== "CARRIER_DRIVER") return false;
  const status = await getDriverGpsStatus(user.id);
  return status.needsSetup;
}
