import type { VehicleClass } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  type ActiveLoadInfo,
  vehicleEmoji,
} from "@/lib/location-tracking-shared";
import type { TrackingLocation } from "@/lib/location-tracking-types";

export type { ActiveLoadInfo } from "@/lib/location-tracking-shared";
export type { TrackingLocation } from "@/lib/location-tracking-types";
export {
  vehicleEmoji,
  formatVehicleClass,
  trackingTooltipLines,
} from "@/lib/location-tracking-shared";

const ACTIVE_LOAD_STATUSES = ["ASSIGNED", "IN_TRANSIT"] as const;

type DriverRow = {
  id: string;
  userId: string | null;
  fullName: string;
  phone: string | null;
  company: { companyName: string } | null;
  vehicle: {
    label: string;
    plateNumber: string;
    vehicleClass: VehicleClass;
  } | null;
};

export async function loadActiveLoadsByUserIds(userIds: string[]) {
  if (!userIds.length) return new Map<string, ActiveLoadInfo>();

  const apps = await prisma.loadApplication.findMany({
    where: {
      status: "ACCEPTED",
      load: { status: { in: [...ACTIVE_LOAD_STATUSES] } },
      OR: [
        { applicantUserId: { in: userIds } },
        { driver: { userId: { in: userIds } } },
      ],
    },
    include: {
      driver: { select: { userId: true } },
      load: {
        select: {
          id: true,
          reference: true,
          status: true,
          pickupCity: true,
          pickupCountry: true,
          deliveryCity: true,
          deliveryCountry: true,
          cargoDescription: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const map = new Map<string, ActiveLoadInfo>();
  for (const app of apps) {
    const trackerIds = [
      app.driver?.userId,
      app.applicantUserId,
    ].filter(Boolean) as string[];
    const info: ActiveLoadInfo = {
      id: app.load.id,
      reference: app.load.reference,
      status: app.load.status,
      pickupCity: app.load.pickupCity,
      pickupCountry: app.load.pickupCountry,
      deliveryCity: app.load.deliveryCity,
      deliveryCountry: app.load.deliveryCountry,
      cargoDescription: app.load.cargoDescription,
    };
    for (const uid of trackerIds) {
      if (!map.has(uid)) map.set(uid, info);
    }
  }
  return map;
}

export function toTrackingLocation(
  loc: {
    userId: string;
    lat: number;
    lng: number;
    speedMps: number | null;
    headingDeg: number | null;
    accuracyM: number | null;
    source: string;
    recordedAt: Date;
  },
  driver: DriverRow | null | undefined,
  activeLoad: ActiveLoadInfo | null,
  fallbackName?: string,
): TrackingLocation {
  const vehicleClass = driver?.vehicle?.vehicleClass ?? null;
  return {
    userId: loc.userId,
    driverId: driver?.id ?? null,
    fullName: driver?.fullName ?? fallbackName ?? "Driver",
    companyName: driver?.company?.companyName ?? null,
    phone: driver?.phone ?? null,
    vehicleLabel: driver?.vehicle?.label ?? null,
    vehiclePlate: driver?.vehicle?.plateNumber ?? null,
    vehicleClass,
    emoji: vehicleEmoji(vehicleClass),
    lat: loc.lat,
    lng: loc.lng,
    speedMps: loc.speedMps,
    headingDeg: loc.headingDeg,
    accuracyM: loc.accuracyM,
    source: loc.source,
    recordedAt: loc.recordedAt.toISOString(),
    activeLoad,
  };
}

export async function buildTrackingLocations(userIds: string[]) {
  if (!userIds.length) return [] as TrackingLocation[];

  const [latest, drivers, activeByUser] = await Promise.all([
    prisma.driverLocationLatest.findMany({
      where: { userId: { in: userIds } },
      orderBy: { recordedAt: "desc" },
    }),
    prisma.driver.findMany({
      where: { userId: { in: userIds } },
      select: {
        id: true,
        userId: true,
        fullName: true,
        phone: true,
        company: { select: { companyName: true } },
        vehicle: {
          select: { label: true, plateNumber: true, vehicleClass: true },
        },
      },
    }),
    loadActiveLoadsByUserIds(userIds),
  ]);

  const byUser = new Map(
    drivers.filter((d) => d.userId).map((d) => [d.userId!, d]),
  );

  return latest.map((loc) =>
    toTrackingLocation(
      loc,
      byUser.get(loc.userId),
      activeByUser.get(loc.userId) ?? null,
    ),
  );
}
