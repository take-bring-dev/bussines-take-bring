import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRoles, requireUser } from "@/lib/auth/session";
import {
  TEMP_REPORT_MAX_BYTES,
  TEMP_REPORT_MIME,
} from "@/lib/load-cargo";

async function awardedAccess(userId: string, role: string, loadId: string) {
  const load = await prisma.load.findUnique({
    where: { id: loadId },
    select: {
      id: true,
      shipperId: true,
      refrigerated: true,
      temperatureReportRequired: true,
      status: true,
    },
  });
  if (!load) return { ok: false as const, status: 404, error: "Load not found." };

  if (role === "SUPER_ADMIN" || load.shipperId === userId) {
    return { ok: true as const, load, canWrite: false };
  }

  const driver =
    role === "CARRIER_DRIVER"
      ? await prisma.driver.findUnique({ where: { userId } })
      : null;
  const company =
    role === "CARRIER_COMPANY_ADMIN"
      ? await prisma.carrierCompanyProfile.findUnique({
          where: { adminUserId: userId },
        })
      : null;

  const awarded = await prisma.loadApplication.findFirst({
    where: {
      loadId,
      status: "ACCEPTED",
      OR: [
        { applicantUserId: userId },
        ...(driver ? [{ driverId: driver.id }] : []),
        ...(company ? [{ companyId: company.id }] : []),
      ],
    },
    select: { id: true },
  });

  if (!awarded) {
    return { ok: false as const, status: 403, error: "Only the awarded carrier can update this load." };
  }

  return {
    ok: true as const,
    load,
    canWrite: ["IN_TRANSIT", "ASSIGNED", "OFFER_SELECTED"].includes(load.status),
  };
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const { id: loadId } = await context.params;
  const access = await awardedAccess(auth.user.id, auth.user.role, loadId);
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const load = await prisma.load.findUnique({
    where: { id: loadId },
    select: {
      temperatureReportBytes: true,
      temperatureReportFileName: true,
      temperatureReportMime: true,
    },
  });
  if (!load?.temperatureReportBytes) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return new NextResponse(Buffer.from(load.temperatureReportBytes), {
    headers: {
      "Content-Type": load.temperatureReportMime || "application/octet-stream",
      "Content-Disposition": `attachment; filename="${load.temperatureReportFileName || "temperature-report"}"`,
    },
  });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireRoles(
    "CARRIER_INDIVIDUAL",
    "CARRIER_COMPANY_ADMIN",
    "CARRIER_DRIVER",
    "SUPER_ADMIN",
  );
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const { id: loadId } = await context.params;
  const access = await awardedAccess(auth.user.id, auth.user.role, loadId);
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }
  if (!access.canWrite && auth.user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Temperature report can be submitted during the job." },
      { status: 400 },
    );
  }

  const form = await request.formData();
  const tempRaw = form.get("deliveryTempC");
  const logsRaw = form.get("temperatureLogs");
  const file = form.get("file");
  const temp = Number(tempRaw);
  if (!Number.isFinite(temp) || temp < -80 || temp > 80) {
    return NextResponse.json(
      { error: "Enter the delivery temperature in °C." },
      { status: 400 },
    );
  }

  let fileName: string | null = null;
  let mime: string | null = null;
  let bytes: Buffer | null = null;
  if (file instanceof File && file.size > 0) {
    if (!TEMP_REPORT_MIME.has(file.type)) {
      return NextResponse.json(
        { error: "Only PDF, JPG, PNG, or WebP allowed." },
        { status: 400 },
      );
    }
    if (file.size > TEMP_REPORT_MAX_BYTES) {
      return NextResponse.json(
        { error: "File too large (max 5 MB)." },
        { status: 400 },
      );
    }
    fileName = file.name.slice(0, 200);
    mime = file.type;
    bytes = Buffer.from(await file.arrayBuffer());
  }

  const logs =
    typeof logsRaw === "string" ? logsRaw.trim().slice(0, 4000) || null : null;

  await prisma.load.update({
    where: { id: loadId },
    data: {
      deliveryTempC: Math.round(temp * 10) / 10,
      temperatureLogs: logs,
      temperatureReportAt: new Date(),
      temperatureReportById: auth.user.id,
      ...(bytes
        ? {
            temperatureReportFileName: fileName,
            temperatureReportMime: mime,
            temperatureReportBytes: Uint8Array.from(bytes),
          }
        : {}),
    },
  });

  return NextResponse.json({ ok: true });
}
