import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";
import { userNeedsKycGate } from "@/lib/kyc";
import { generateIngestToken } from "@/lib/location-ingest";

export const TRACCAR_SETUP_PATH = "/traccar-setup";

export function roleUsesTraccarGate(role: string) {
  return role === "CARRIER_DRIVER" || role === "CARRIER_INDIVIDUAL";
}

async function freshIngestToken() {
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const token = generateIngestToken();
    const [driver, individual] = await Promise.all([
      prisma.driver.findUnique({
        where: { ingestToken: token },
        select: { id: true },
      }),
      prisma.carrierIndividualProfile.findUnique({
        where: { ingestToken: token },
        select: { id: true },
      }),
    ]);
    if (!driver && !individual) return token;
  }
  throw new Error("Could not create token.");
}

export async function ensureIndividualIngestToken(
  userId: string,
  opts?: { rotate?: boolean },
) {
  const profile = await prisma.carrierIndividualProfile.findUnique({
    where: { userId },
    select: { id: true, ingestToken: true },
  });
  if (!profile) return null;

  if (profile.ingestToken && !opts?.rotate) {
    return { token: profile.ingestToken, created: false as const };
  }

  const token = await freshIngestToken();
  await prisma.carrierIndividualProfile.update({
    where: { id: profile.id },
    data: {
      ingestToken: token,
      ingestTokenAt: new Date(),
      trackingEnabled: true,
    },
  });
  return { token, created: true as const };
}

export async function markTraccarConfigured(userId: string) {
  const now = new Date();
  await Promise.all([
    prisma.driver.updateMany({
      where: { userId, traccarConfiguredAt: null },
      data: { traccarConfiguredAt: now },
    }),
    prisma.carrierIndividualProfile.updateMany({
      where: { userId, traccarConfiguredAt: null },
      data: { traccarConfiguredAt: now },
    }),
  ]);
}

export async function getTraccarGateStatus(user: {
  id: string;
  role: string;
}) {
  if (user.role === "CARRIER_DRIVER") {
    const driver = await prisma.driver.findUnique({
      where: { userId: user.id },
      select: {
        id: true,
        ingestToken: true,
        trackingEnabled: true,
        traccarConfiguredAt: true,
      },
    });
    return {
      configured: Boolean(driver?.traccarConfiguredAt),
      configuredAt: driver?.traccarConfiguredAt?.toISOString() ?? null,
      hasToken: Boolean(driver?.ingestToken),
      trackingEnabled: Boolean(driver?.trackingEnabled),
      driverId: driver?.id ?? null,
      token: driver?.ingestToken ?? null,
    };
  }

  if (user.role === "CARRIER_INDIVIDUAL") {
    const profile = await prisma.carrierIndividualProfile.findUnique({
      where: { userId: user.id },
      select: {
        ingestToken: true,
        trackingEnabled: true,
        traccarConfiguredAt: true,
      },
    });
    return {
      configured: Boolean(profile?.traccarConfiguredAt),
      configuredAt: profile?.traccarConfiguredAt?.toISOString() ?? null,
      hasToken: Boolean(profile?.ingestToken),
      trackingEnabled: Boolean(profile?.trackingEnabled),
      driverId: null,
      token: profile?.ingestToken ?? null,
    };
  }

  return {
    configured: true,
    configuredAt: null,
    hasToken: false,
    trackingEnabled: false,
    driverId: null,
    token: null,
  };
}

/** True when a company driver or individual driver must finish Traccar setup. */
export async function driverNeedsTraccarGate(user: {
  id: string;
  role: string;
}): Promise<boolean> {
  if (!roleUsesTraccarGate(user.role)) return false;
  const status = await getTraccarGateStatus(user);
  return !status.configured;
}

export async function traccarForbiddenResponse(user: {
  id: string;
  role: UserRole | string;
}): Promise<NextResponse | null> {
  if (!(await driverNeedsTraccarGate(user))) return null;
  return NextResponse.json(
    {
      error: "Configure Traccar Client before using the dashboard.",
      code: "TRACCAR_REQUIRED",
    },
    { status: 403 },
  );
}

/**
 * Company and individual drivers stay on KYC or Traccar setup.
 * Any other page URL redirects until the first Traccar ping.
 */
export async function enforceDriverPageLock(user: {
  id: string;
  role: UserRole;
}) {
  if (!roleUsesTraccarGate(user.role)) return;

  const pathname = (await headers()).get("x-pathname") ?? "";

  if (await userNeedsKycGate(user)) {
    if (pathname !== "/activation") redirect("/activation");
    return;
  }

  if (await driverNeedsTraccarGate(user)) {
    if (pathname !== TRACCAR_SETUP_PATH) redirect(TRACCAR_SETUP_PATH);
  }
}
