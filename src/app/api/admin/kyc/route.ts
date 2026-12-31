import { NextResponse } from "next/server";
import type { KycStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireRoles } from "@/lib/auth/session";
import { notifyUser } from "@/lib/notify";
import { sendKycApprovedEmail, sendKycRejectedEmail } from "@/lib/mail";
import {
  insuranceDateError,
  KYC_REJECT_REASON_MIN,
  latestDocumentOfType,
  roleNeedsInsuranceDates,
  roleNeedsRefrigeratedConsent,
} from "@/lib/kyc-rules";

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

async function loadMailTarget(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true, language: true, role: true },
  });
}

async function sendRejectionMail(userId: string, reason: string) {
  const target = await loadMailTarget(userId);
  if (!target?.email) {
    return { ok: false as const, error: "User not found." };
  }
  return sendKycRejectedEmail({
    to: target.email,
    name: target.name || target.email,
    reason,
    language: target.language,
  });
}

async function sendApprovalMail(userId: string, homePath: string) {
  const target = await loadMailTarget(userId);
  if (!target?.email) {
    return { ok: false as const, error: "User not found." };
  }
  return sendKycApprovedEmail({
    to: target.email,
    name: target.name || target.email,
    language: target.language,
    homePath,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireRoles("SUPER_ADMIN");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const body = await request.json();
  const userId = body.userId as string;
  const status = body.status as KycStatus;
  const note = typeof body.note === "string" ? body.note.trim() : "";

  if (!userId || !["APPROVED", "REJECTED", "UNDER_REVIEW"].includes(status)) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (status === "REJECTED" && note.length < KYC_REJECT_REASON_MIN) {
    return NextResponse.json(
      { error: "Enter a rejection reason." },
      { status: 400 },
    );
  }

  if (status === "APPROVED") {
    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        role: true,
        profile: { select: { refrigeratedConsentAt: true } },
        documents: {
          orderBy: { createdAt: "desc" },
          select: { type: true, startsAt: true, expiresAt: true },
        },
      },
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
    if (roleNeedsInsuranceDates(targetUser.role)) {
      const insurance = latestDocumentOfType(
        targetUser.documents,
        "CARRIER_INSURANCE",
      );
      const dateError = insuranceDateError(
        insurance?.startsAt ?? null,
        insurance?.expiresAt ?? null,
      );
      if (dateError) {
        return NextResponse.json({ error: dateError }, { status: 400 });
      }
    }
    if (
      roleNeedsRefrigeratedConsent(targetUser.role) &&
      !targetUser.profile?.refrigeratedConsentAt
    ) {
      return NextResponse.json(
        {
          error:
            "Accept the refrigerated transport notice before sending documents.",
        },
        { status: 400 },
      );
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.profile.update({
      where: { userId },
      data: {
        kycStatus: status,
        kycNote: status === "REJECTED" ? note : status === "APPROVED" ? null : undefined,
      },
    });
    await tx.auditLog.create({
      data: {
        actorId: auth.user.id,
        action: `kyc.${status.toLowerCase()}`,
        entityType: "user",
        entityId: userId,
        meta: { note: note || null },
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
          : note,
      vars: {
        note,
      },
      bodyKey:
        status === "APPROVED" ? "kyc_approved_body" : "kyc_rejected_body",
      href,
    });
  }

  let mailSent = true;
  if (status === "REJECTED") {
    const mail = await sendRejectionMail(userId, note);
    mailSent = mail.ok;
  } else if (status === "APPROVED") {
    const mail = await sendApprovalMail(userId, href);
    mailSent = mail.ok;
  }

  return NextResponse.json({ ok: true, mailSent });
}

export async function POST(request: Request) {
  const auth = await requireRoles("SUPER_ADMIN");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const body = await request.json();
  const userId = body.userId as string;
  if (!userId) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { kycStatus: true, kycNote: true },
  });
  if (!profile || profile.kycStatus !== "REJECTED" || !profile.kycNote) {
    return NextResponse.json(
      { error: "This account is not rejected." },
      { status: 400 },
    );
  }

  const mail = await sendRejectionMail(userId, profile.kycNote);
  if (!mail.ok) {
    return NextResponse.json(
      { error: "Could not send the rejection email.", mailSent: false },
      { status: 502 },
    );
  }
  return NextResponse.json({ ok: true, mailSent: true });
}
