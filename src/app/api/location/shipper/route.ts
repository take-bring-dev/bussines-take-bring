import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRoles } from "@/lib/auth/session";
import {
  buildTrackingLocations,
  toTrackingLocation,
} from "@/lib/location-tracking";
import {
  type ActiveLoadInfo,
  vehicleEmoji,
} from "@/lib/location-tracking-shared";

/**
 * Shipper: live GPS for drivers/carriers on their ASSIGNED / IN_TRANSIT loads.
 * Optional ?loadId= to filter to one load.
 */
export async function GET(request: Request) {
  const auth = await requireRoles("SHIPPER", "SUPER_ADMIN");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const url = new URL(request.url);
  const loadIdFilter = url.searchParams.get("loadId");

  const loads = await prisma.load.findMany({
    where: {
      ...(auth.user.role === "SHIPPER" ? { shipperId: auth.user.id } : {}),
      status: { in: ["ASSIGNED", "IN_TRANSIT"] },
      ...(loadIdFilter ? { id: loadIdFilter } : {}),
    },
    select: {
      id: true,
      reference: true,
      status: true,
      pickupCity: true,
      pickupCountry: true,
      deliveryCity: true,
      deliveryCountry: true,
      cargoDescription: true,
      applications: {
        where: { status: "ACCEPTED" },
        take: 1,
        include: {
          driver: {
            select: {
              id: true,
              userId: true,
              fullName: true,
              phone: true,
              company: { select: { companyName: true } },
              vehicle: {
                select: {
                  label: true,
                  plateNumber: true,
                  vehicleClass: true,
                },
              },
            },
          },
          applicant: {
            select: { id: true, name: true, phone: true },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  const trackerUserIds = new Set<string>();
  const loadByTracker = new Map<string, ActiveLoadInfo>();
  const driverByUser = new Map<
    string,
    NonNullable<(typeof loads)[0]["applications"][0]["driver"]>
  >();
  const individualName = new Map<string, string>();

  for (const load of loads) {
    const app = load.applications[0];
    if (!app) continue;
    const info: ActiveLoadInfo = {
      id: load.id,
      reference: load.reference,
      status: load.status,
      pickupCity: load.pickupCity,
      pickupCountry: load.pickupCountry,
      deliveryCity: load.deliveryCity,
      deliveryCountry: load.deliveryCountry,
      cargoDescription: load.cargoDescription,
    };
    const trackerId = app.driver?.userId || app.applicantUserId;
    if (!trackerId) continue;
    trackerUserIds.add(trackerId);
    loadByTracker.set(trackerId, info);
    if (app.driver?.userId) {
      driverByUser.set(app.driver.userId, app.driver);
    } else {
      individualName.set(
        app.applicantUserId,
        app.applicant.name || "Carrier",
      );
    }
  }

  const userIds = [...trackerUserIds];
  if (!userIds.length) {
    return NextResponse.json({
      locations: [],
      loads: loads.map((l) => ({
        id: l.id,
        reference: l.reference,
        status: l.status,
        pickupCity: l.pickupCity,
        deliveryCity: l.deliveryCity,
      })),
    });
  }

  const latest = await prisma.driverLocationLatest.findMany({
    where: { userId: { in: userIds } },
  });

  // Prefer build for company drivers; fall back for individuals
  const fromDrivers = await buildTrackingLocations(
    userIds.filter((id) => driverByUser.has(id)),
  );
  const byUser = new Map(fromDrivers.map((l) => [l.userId, l]));

  const locations = latest.map((loc) => {
    const existing = byUser.get(loc.userId);
    if (existing) {
      return {
        ...existing,
        activeLoad: loadByTracker.get(loc.userId) ?? existing.activeLoad,
      };
    }
    const driver = driverByUser.get(loc.userId);
    if (driver) {
      return toTrackingLocation(
        loc,
        driver,
        loadByTracker.get(loc.userId) ?? null,
      );
    }
    // Individual carrier (no Driver row)
    const activeLoad = loadByTracker.get(loc.userId) ?? null;
    return {
      userId: loc.userId,
      driverId: null,
      fullName: individualName.get(loc.userId) || "Carrier",
      companyName: null,
      phone: null,
      vehicleLabel: null,
      vehiclePlate: null,
      vehicleClass: null,
      emoji: vehicleEmoji(null),
      lat: loc.lat,
      lng: loc.lng,
      speedMps: loc.speedMps,
      headingDeg: loc.headingDeg,
      accuracyM: loc.accuracyM,
      source: loc.source,
      recordedAt: loc.recordedAt.toISOString(),
      activeLoad,
    };
  });

  return NextResponse.json({
    locations,
    loads: loads.map((l) => {
      const app = l.applications[0];
      const trackerId = app?.driver?.userId || app?.applicantUserId || null;
      return {
        id: l.id,
        reference: l.reference,
        status: l.status,
        pickupCity: l.pickupCity,
        deliveryCity: l.deliveryCity,
        trackerUserId: trackerId,
        driverName: app?.driver?.fullName || app?.applicant.name || null,
        hasGps: trackerId
          ? locations.some((x) => x.userId === trackerId)
          : false,
      };
    }),
  });
}
