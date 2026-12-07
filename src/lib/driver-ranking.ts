import { prisma } from "@/lib/db";
import { haversineKm } from "@/lib/geocode";

export type DriverRankBucket = "nearby" | "expected" | "vacant";

export type RankedDriver = {
  id: string;
  fullName: string;
  vehicleId: string | null;
  vehicleLabel: string | null;
  status: string;
  bucket: DriverRankBucket;
  bucketLabel: string;
  distanceKm: number | null;
  cityMatch: boolean;
  reason: string;
  lat: number | null;
  lng: number | null;
  lastPingAt: string | null;
};

const NEARBY_KM = 60;

function sameCity(a?: string | null, b?: string | null) {
  if (!a || !b) return false;
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/**
 * Rank company drivers for a load pickup:
 * 1) already near pickup (GPS / city)
 * 2) expected near pickup by pickup window (current delivery destination)
 * 3) vacant / other
 */
export async function rankDriversForLoad(opts: {
  companyId: string;
  pickupLat: number | null;
  pickupLng: number | null;
  pickupCity: string;
  pickupWindowStart: Date;
}) {
  const { companyId, pickupLat, pickupLng, pickupCity, pickupWindowStart } =
    opts;

  const drivers = await prisma.driver.findMany({
    where: { companyId, status: { not: "SUSPENDED" } },
    include: {
      vehicle: { select: { id: true, label: true, plateNumber: true } },
      user: {
        select: {
          id: true,
          locationLatest: {
            select: { lat: true, lng: true, recordedAt: true },
          },
        },
      },
      applications: {
        where: {
          status: "ACCEPTED",
          load: { status: { in: ["ASSIGNED", "IN_TRANSIT"] } },
        },
        include: {
          load: {
            select: {
              id: true,
              deliveryCity: true,
              deliveryLat: true,
              deliveryLng: true,
              deliveryWindowEnd: true,
              pickupCity: true,
            },
          },
        },
        orderBy: { load: { deliveryWindowEnd: "asc" } },
        take: 3,
      },
    },
    orderBy: { fullName: "asc" },
  });

  const hasPickupPoint =
    pickupLat != null &&
    pickupLng != null &&
    Number.isFinite(pickupLat) &&
    Number.isFinite(pickupLng);

  const ranked: RankedDriver[] = drivers.map((d) => {
    const loc = d.user?.locationLatest;
    const lat = loc?.lat ?? null;
    const lng = loc?.lng ?? null;
    let distanceKm: number | null = null;
    if (hasPickupPoint && lat != null && lng != null) {
      distanceKm = haversineKm(
        { lat: pickupLat!, lng: pickupLng! },
        { lat, lng },
      );
    }

    const active = d.applications[0]?.load ?? null;
    const cityMatch = sameCity(active?.deliveryCity, pickupCity);
    const deliveryNear =
      hasPickupPoint &&
      active?.deliveryLat != null &&
      active?.deliveryLng != null
        ? haversineKm(
            { lat: pickupLat!, lng: pickupLng! },
            { lat: active.deliveryLat, lng: active.deliveryLng },
          )
        : null;

    const arrivesInTime =
      active?.deliveryWindowEnd != null &&
      active.deliveryWindowEnd.getTime() <= pickupWindowStart.getTime() + 2 * 60 * 60 * 1000;

    const nearbyNow =
      (distanceKm != null && distanceKm <= NEARBY_KM) ||
      (cityMatch && !active); // rare

    const expected =
      !nearbyNow &&
      active &&
      arrivesInTime &&
      ((deliveryNear != null && deliveryNear <= NEARBY_KM) || cityMatch);

    let bucket: DriverRankBucket = "vacant";
    let bucketLabel = "Vacant / other";
    let reason = "No strong location match";

    if (nearbyNow || (distanceKm != null && distanceKm <= NEARBY_KM)) {
      bucket = "nearby";
      bucketLabel = "Already nearby";
      reason =
        distanceKm != null
          ? `~${distanceKm.toFixed(0)} km from pickup`
          : `In / near ${pickupCity}`;
    } else if (expected) {
      bucket = "expected";
      bucketLabel = "Expected by pickup";
      reason = `Finishing in ${active!.deliveryCity} before pickup window`;
    } else if (!active) {
      bucket = "vacant";
      bucketLabel = "Vacant";
      reason = "No active assignment";
    } else {
      bucket = "vacant";
      bucketLabel = "Busy / farther";
      reason = `On job to ${active.deliveryCity}`;
    }

    // Fix nearby when only GPS distance matched without active city nonsense
    if (distanceKm != null && distanceKm <= NEARBY_KM) {
      bucket = "nearby";
      bucketLabel = "Already nearby";
      reason = `~${distanceKm.toFixed(0)} km from pickup (live GPS)`;
    }

    return {
      id: d.id,
      fullName: d.fullName,
      vehicleId: d.vehicleId,
      vehicleLabel: d.vehicle
        ? `${d.vehicle.label} (${d.vehicle.plateNumber})`
        : null,
      status: d.status,
      bucket,
      bucketLabel,
      distanceKm,
      cityMatch,
      reason,
      lat,
      lng,
      lastPingAt: loc?.recordedAt?.toISOString() ?? null,
    };
  });

  const order: Record<DriverRankBucket, number> = {
    nearby: 0,
    expected: 1,
    vacant: 2,
  };

  ranked.sort((a, b) => {
    const bo = order[a.bucket] - order[b.bucket];
    if (bo !== 0) return bo;
    const da = a.distanceKm ?? 99999;
    const db = b.distanceKm ?? 99999;
    if (da !== db) return da - db;
    return a.fullName.localeCompare(b.fullName);
  });

  return ranked;
}
