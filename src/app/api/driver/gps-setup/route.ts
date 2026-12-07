import { NextResponse } from "next/server";
import { requireRoles } from "@/lib/auth/session";
import {
  ensureDriverIngestToken,
  getDriverGpsStatus,
  GPS_FRESH_MS,
} from "@/lib/driver-gps";
import { buildTraccarSetupBundle, hashTokenHint } from "@/lib/location-ingest";
import { prisma } from "@/lib/db";

/** Driver self-service: GPS readiness + Traccar autofill credentials. */
export async function GET() {
  const auth = await requireRoles("CARRIER_DRIVER");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  let status = await getDriverGpsStatus(auth.user.id);
  if (!status.driverId) {
    return NextResponse.json(
      { error: "No fleet driver profile linked to this login." },
      { status: 404 },
    );
  }

  // Auto-create token if missing so one-tap setup always works
  let revealedToken: string | null = null;
  if (!status.hasToken) {
    const ensured = await ensureDriverIngestToken(status.driverId);
    revealedToken = ensured?.token ?? null;
    status = await getDriverGpsStatus(auth.user.id);
  } else {
    const driver = await prisma.driver.findUnique({
      where: { id: status.driverId },
      select: { ingestToken: true },
    });
    revealedToken = driver?.ingestToken ?? null;
  }

  const gps = revealedToken ? buildTraccarSetupBundle(revealedToken) : null;

  return NextResponse.json({
    ...status,
    freshWindowMs: GPS_FRESH_MS,
    tokenHint: revealedToken ? hashTokenHint(revealedToken) : null,
    gps,
  });
}

/** Rotate own token (driver). */
export async function POST(request: Request) {
  const auth = await requireRoles("CARRIER_DRIVER");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const body = (await request.json().catch(() => ({}))) as { rotate?: boolean };
  const status = await getDriverGpsStatus(auth.user.id);
  if (!status.driverId) {
    return NextResponse.json({ error: "No driver profile." }, { status: 404 });
  }

  const ensured = await ensureDriverIngestToken(status.driverId, {
    rotate: body.rotate !== false,
  });
  if (!ensured) {
    return NextResponse.json({ error: "Could not create token." }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    gps: buildTraccarSetupBundle(ensured.token),
    status: await getDriverGpsStatus(auth.user.id),
  });
}
