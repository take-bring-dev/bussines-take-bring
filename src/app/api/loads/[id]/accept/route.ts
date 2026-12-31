import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRoles } from "@/lib/auth/session";
import {
  notifyDriverById,
  notifyUser,
  notifyUsers,
} from "@/lib/notify";
import {
  assignedVehicleIsRefrigerated,
  carrierHasRefrigeratedVehicle,
} from "@/lib/refrigerated";

/**
 * Super admin awards one bid. No escrow — settlement is offline / AR-AP by admin.
 * Other pending bids are auto-rejected. Winner gets accepted; losers get rejected.
 * In-app + push only. No email.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireRoles("SUPER_ADMIN");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const { id: loadId } = await context.params;
  const body = await request.json();
  const applicationId = body.applicationId as string;
  if (!applicationId) {
    return NextResponse.json({ error: "applicationId required." }, { status: 400 });
  }

  const load = await prisma.load.findUnique({ where: { id: loadId } });
  if (!load) {
    return NextResponse.json({ error: "Load not found." }, { status: 404 });
  }
  if (!["PUBLISHED", "RECEIVING_OFFERS", "OFFER_SELECTED"].includes(load.status)) {
    return NextResponse.json(
      { error: "Load is not open for awarding." },
      { status: 400 },
    );
  }

  if (load.refrigerated) {
    const pending = await prisma.loadApplication.findUnique({
      where: { id: applicationId },
      select: {
        applicantUserId: true,
        applicantType: true,
        vehicleId: true,
        companyId: true,
        status: true,
        loadId: true,
      },
    });
    if (!pending || pending.loadId !== loadId || pending.status !== "PENDING") {
      return NextResponse.json({ error: "Invalid application." }, { status: 400 });
    }
    const applicant = await prisma.user.findUnique({
      where: { id: pending.applicantUserId },
      select: { id: true, role: true },
    });
    const canHandle = applicant
      ? await carrierHasRefrigeratedVehicle(applicant)
      : false;
    if (!canHandle) {
      return NextResponse.json(
        { error: "This refrigerated load needs a refrigerated vehicle." },
        { status: 400 },
      );
    }
    if (pending.vehicleId) {
      const vehicleOk = await assignedVehicleIsRefrigerated(pending);
      if (!vehicleOk) {
        return NextResponse.json(
          { error: "Assign a refrigerated truck for this load." },
          { status: 400 },
        );
      }
    }
  }

  const result = await prisma
    .$transaction(async (tx) => {
      const app = await tx.loadApplication.findUnique({
        where: { id: applicationId },
      });
      if (!app || app.loadId !== loadId || app.status !== "PENDING") {
        throw new Error("INVALID_APPLICATION");
      }

      const others = await tx.loadApplication.findMany({
        where: {
          loadId,
          id: { not: applicationId },
          status: "PENDING",
        },
        select: { id: true, applicantUserId: true, driverId: true },
      });

      await tx.loadApplication.update({
        where: { id: applicationId },
        data: { status: "ACCEPTED" },
      });

      if (others.length) {
        await tx.loadApplication.updateMany({
          where: { id: { in: others.map((other) => other.id) } },
          data: { status: "REJECTED" },
        });
      }

      await tx.load.update({
        where: { id: loadId },
        data: { status: "ASSIGNED", assignedAt: new Date() },
      });

      await tx.auditLog.create({
        data: {
          actorId: auth.user.id,
          action: "load.admin_accept_offer",
          entityType: "load",
          entityId: loadId,
          meta: { applicationId },
        },
      });

      return { app, others };
    }, { maxWait: 10_000, timeout: 30_000 })
    .catch((e) => {
      if (e instanceof Error && e.message === "INVALID_APPLICATION") return null;
      throw e;
    });


  if (!result) {
    return NextResponse.json({ error: "Invalid application." }, { status: 400 });
  }

  const { app, others } = result;
  const routeLabel = `${load.pickupCity} → ${load.deliveryCity}`;
  const priceLabel = `€${Number(app.proposedPrice).toFixed(2)}`;
  const loadHref = `/c/loads/${loadId}`;

  await notifyUser({
    userId: app.applicantUserId,
    type: "application.accepted",
    title: "Offer accepted",
    body: `Your offer of ${priceLabel} on ${routeLabel} was accepted. Prepare for pickup.`,
    vars: { price: priceLabel, route: routeLabel },
    payload: { loadId, applicationId: app.id },
    href: loadHref,
  });

  if (app.driverId) {
    await notifyDriverById(app.driverId, {
      type: "application.accepted",
      title: "You have a new job",
      body: `${routeLabel} was assigned to your company. Prepare for pickup.`,
      titleKey: "application_accepted_driver_title",
      bodyKey: "application_accepted_driver_body",
      vars: { route: routeLabel },
      payload: { loadId, applicationId: app.id },
      href: loadHref,
    });
  }

  const skipLoserIds = new Set<string>([app.applicantUserId]);
  if (app.driverId) {
    const winnerDriver = await prisma.driver.findUnique({
      where: { id: app.driverId },
      select: { userId: true },
    });
    if (winnerDriver?.userId) skipLoserIds.add(winnerDriver.userId);
  }

  const loserUserIds = new Set<string>();
  for (const other of others) {
    if (!skipLoserIds.has(other.applicantUserId)) {
      loserUserIds.add(other.applicantUserId);
    }
  }

  const loserDriverIds = others
    .map((other) => other.driverId)
    .filter((id): id is string => Boolean(id));
  if (loserDriverIds.length) {
    const loserDrivers = await prisma.driver.findMany({
      where: { id: { in: loserDriverIds }, status: { not: "SUSPENDED" } },
      select: { userId: true },
    });
    for (const driver of loserDrivers) {
      if (driver.userId && !skipLoserIds.has(driver.userId)) {
        loserUserIds.add(driver.userId);
      }
    }
  }

  if (loserUserIds.size) {
    await notifyUsers([...loserUserIds], {
      type: "application.rejected",
      title: "Offer not selected",
      body: `Another carrier was chosen for ${routeLabel}.`,
      vars: { route: routeLabel },
      payload: { loadId },
      href: loadHref,
    });
  }

  await notifyUser({
    userId: load.shipperId,
    type: "load.awarded",
    title: "A carrier was assigned",
    body: `Take & Bring assigned a carrier for ${routeLabel}. Payment is handled offline.`,
    vars: { route: routeLabel },
    payload: {
      loadId,
      applicationId: app.id,
    },
    href: `/s/loads/${loadId}`,
  });

  return NextResponse.json({ ok: true });
}
