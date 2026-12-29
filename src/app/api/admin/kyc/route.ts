import { NextResponse } from "next/server";
import type { KycStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireRoles } from "@/lib/auth/session";
import { notifyUser } from "@/lib/notify";

export async function GET() {
  const auth = await requireRoles("SUPER_ADMIN");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const queue = await prisma.profile.findMany({
    where: { kycStatus: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
    orderBy: { updatedAt: "asc" },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          phone: true,
          createdAt: true,
        },
      },
    },
    take: 100,
  });

  return NextResponse.json({ queue });
}

export async function PATCH(request: Request) {
  const auth = await requireRoles("SUPER_ADMIN");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const body = await request.json();
  const userId = body.userId as string;
  const status = body.status as KycStatus;
  const note = body.note?.trim() || null;

  if (!userId || !["APPROVED", "REJECTED", "UNDER_REVIEW"].includes(status)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (status === "APPROVED") {
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true, documents: { select: { type: true } } },
    });
    if (!targetUser) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }
    const { kycRequirementsForRole } = await import("@/lib/kyc");
    const required = kycRequirementsForRole(targetUser.role).filter((r) => r.required);
    const have = new Set(targetUser.documents.map((d) => d.type));
    const missing = required.filter((r) => !have.has(r.type));
    if (missing.length) {
      return NextResponse.json(
        {
          error: "Cannot approve — missing required docs.",
          missing: missing.map((m) => m.type),
        },
        { status: 400 },
      );
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.profile.update({
      where: { userId },
      data: { kycStatus: status, kycNote: note },
    });
    await tx.auditLog.create({
      data: {
        actorId: auth.user.id,
        action: `kyc.${status.toLowerCase()}`,
        entityType: "user",
        entityId: userId,
        meta: { note },
      },
    });
  });

  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  const { roleHome } = await import("@/lib/auth/session");
  const href =
    status === "APPROVED" && target
      ? roleHome(target.role)
      : "/activation";

  if (status === "APPROVED" || status === "REJECTED") {
    await notifyUser({
      userId,
      type: status === "APPROVED" ? "kyc.approved" : "kyc.rejected",
      title: status === "APPROVED" ? "Documents approved" : "Documents need an update",
      body:
        status === "APPROVED"
          ? "Your documents are approved. You can use the app now."
          : note || "Please update your documents and send them again.",
      vars: {
        note: note || "Please update your documents and send them again.",
      },
      bodyKey:
        status === "APPROVED"
          ? "kyc_approved_body"
          : note
            ? "kyc_rejected_body"
            : "kyc_rejected_body_default",
      href,
    });
  }

  return NextResponse.json({ ok: true });
}
