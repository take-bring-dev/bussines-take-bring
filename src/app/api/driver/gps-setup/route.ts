import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import { ensureDriverIngestToken, GPS_FRESH_MS } from "@/lib/driver-gps";
import { buildTraccarSetupBundle, hashTokenHint } from "@/lib/location-ingest";
import { prisma } from "@/lib/db";
import {
  ensureIndividualIngestToken,
  getTraccarGateStatus,
} from "@/lib/traccar-gate";

async function revealToken(user: { id: string; role: string }, rotate: boolean) {
  if (user.role === "CARRIER_DRIVER") {
    const status = await getTraccarGateStatus(user);
    if (!status.driverId) return null;
    const ensured = await ensureDriverIngestToken(status.driverId, { rotate });
    return ensured?.token ?? null;
  }

  const ensured = await ensureIndividualIngestToken(user.id, { rotate });
  return ensured?.token ?? null;
}

/** Driver self-service: Traccar readiness and autofill credentials. */
export async function GET() {
  const auth = await requireRoles("CARRIER_DRIVER", "CARRIER_INDIVIDUAL");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  let status = await getTraccarGateStatus(auth.user);
  if (auth.user.role === "CARRIER_DRIVER" && !status.driverId) {
    return NextResponse.json(
      { error: "No fleet driver profile linked to this login." },
      { status: 404 },
    );
  }

  const token = status.hasToken
    ? status.token
    : await revealToken(auth.user, false);
  if (!token) {
    return NextResponse.json(
      { error: "Could not create token." },
      { status: 500 },
    );
  }

  status = await getTraccarGateStatus(auth.user);
  const gps = buildTraccarSetupBundle(token);
  const latest = await prisma.driverLocationLatest.findUnique({
    where: { userId: auth.user.id },
    select: { recordedAt: true, source: true },
  });
  const lastPingAt = latest?.recordedAt?.toISOString() ?? null;
  const fresh = latest
    ? Date.now() - latest.recordedAt.getTime() <= GPS_FRESH_MS
    : false;

  return NextResponse.json({
    configured: status.configured,
    configuredAt: status.configuredAt,
    hasToken: true,
    trackingEnabled: status.trackingEnabled,
    needsSetup: !status.configured,
    lastPingAt,
    lastSource: latest?.source ?? null,
    fresh,
    freshWindowMs: GPS_FRESH_MS,
    tokenHint: hashTokenHint(token),
    gps,
  });
}

/** Rotate own token (company driver or individual driver). */
export async function POST(request: Request) {
  const auth = await requireRoles("CARRIER_DRIVER", "CARRIER_INDIVIDUAL");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const body = (await request.json().catch(() => ({}))) as { rotate?: boolean };
  if (auth.user.role === "CARRIER_DRIVER") {
    const status = await getTraccarGateStatus(auth.user);
    if (!status.driverId) {
      return NextResponse.json({ error: "No driver profile." }, { status: 404 });
    }
  }

  const token = await revealToken(auth.user, body.rotate !== false);
  if (!token) {
    return NextResponse.json({ error: "Could not create token." }, { status: 500 });
  }

  const status = await getTraccarGateStatus(auth.user);
  return NextResponse.json({
    ok: true,
    gps: buildTraccarSetupBundle(token),
    status: {
      configured: status.configured,
      configuredAt: status.configuredAt,
      hasToken: status.hasToken,
      needsSetup: !status.configured,
    },
  });
}
