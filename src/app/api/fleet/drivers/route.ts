import { NextResponse } from "next/server";
import type { DriverStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { requireRoles } from "@/lib/auth/session";
import { generateTempPassword, getCompanyForAdmin } from "@/lib/fleet";
import {
  buildTraccarSetupBundle,
  generateIngestToken,
} from "@/lib/location-ingest";
import { notifyUser } from "@/lib/notify";
import { sendDriverInviteEmail } from "@/lib/mail";

export async function GET() {
  const auth = await requireRoles("CARRIER_COMPANY_ADMIN", "SUPER_ADMIN");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const company = await getCompanyForAdmin(auth.user.id);
  if (!company) {
    return NextResponse.json({ error: "Company profile required." }, { status: 400 });
  }

  const drivers = await prisma.driver.findMany({
    where: { companyId: company.id },
    include: {
      vehicle: true,
      user: {
        select: {
          id: true,
          email: true,
          status: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    drivers: drivers.map(({ ingestToken: _t, ...d }) => ({
      ...d,
      hasIngestToken: Boolean(_t),
    })),
  });
}

export async function POST(request: Request) {
  const auth = await requireRoles("CARRIER_COMPANY_ADMIN");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const { kycForbiddenResponse } = await import("@/lib/kyc");
  const blocked = await kycForbiddenResponse(auth.user);
  if (blocked) return blocked;

  const company = await getCompanyForAdmin(auth.user.id);
  if (!company) {
    return NextResponse.json({ error: "Company profile required." }, { status: 400 });
  }

  const body = await request.json();
  const fullName = String(body.fullName || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = body.phone ? String(body.phone).trim() : null;
  const licenceClass = body.licenceClass
    ? String(body.licenceClass).trim()
    : null;
  const vehicleId = body.vehicleId ? String(body.vehicleId) : null;

  if (!fullName || !email) {
    return NextResponse.json(
      { error: "Full name and email are required." },
      { status: 400 },
    );
  }

  if (vehicleId) {
    const vehicle = await prisma.vehicle.findFirst({
      where: { id: vehicleId, companyId: company.id },
    });
    if (!vehicle) {
      return NextResponse.json({ error: "Vehicle not found." }, { status: 400 });
    }
    const taken = await prisma.driver.findFirst({
      where: { vehicleId, status: { not: "SUSPENDED" } },
    });
    if (taken) {
      return NextResponse.json(
        { error: "That truck is already assigned to another driver." },
        { status: 409 },
      );
    }
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    return NextResponse.json(
      { error: "A user with this email already exists." },
      { status: 409 },
    );
  }

  const tempPassword =
    typeof body.password === "string" && body.password.length >= 8
      ? body.password
      : generateTempPassword();
  const passwordHash = await hashPassword(tempPassword);
  const admin = await prisma.user.findUnique({
    where: { id: auth.user.id },
    select: { language: true },
  });
  const language = admin?.language || "en";

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        role: "CARRIER_DRIVER",
        status: "ACTIVE",
        name: fullName,
        phone,
        language,
        profile: { create: { kycStatus: "APPROVED" } },
      },
    });

    if (vehicleId) {
      await tx.driver.updateMany({
        where: { vehicleId, companyId: company.id },
        data: { vehicleId: null },
      });
    }

    const ingestToken = generateIngestToken();
    const driver = await tx.driver.create({
      data: {
        companyId: company.id,
        userId: user.id,
        fullName,
        email,
        phone,
        licenceClass,
        vehicleId,
        status: "ACTIVE" as DriverStatus,
        trackingEnabled: body.trackingEnabled !== false,
        ingestToken,
        ingestTokenAt: new Date(),
      },
      include: { vehicle: true },
    });

    return { user, driver, ingestToken };
  });

  await notifyUser({
    userId: result.user.id,
    type: "driver.invited",
    title: "You were added as a driver",
    body: `${company.companyName} added you. Sign in and set up GPS.`,
    vars: { company: company.companyName },
    href: "/traccar-setup",
  });

  const mail = await sendDriverInviteEmail({
    to: email,
    name: fullName,
    companyName: company.companyName,
    password: tempPassword,
    language,
  });

  const { ingestToken: _secret, ...driverPublic } = result.driver;
  return NextResponse.json(
    {
      ok: true,
      driver: {
        ...driverPublic,
        hasIngestToken: true,
      },
      temporaryPassword: tempPassword,
      mailSent: mail.ok,
      gps: buildTraccarSetupBundle(result.ingestToken),
    },
    { status: 201 },
  );
}
