import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { kycRequirementsForRole } from "@/lib/kyc";
import {
  insuranceDateError,
  latestDocumentOfType,
  roleNeedsInsuranceDates,
  roleNeedsRefrigeratedConsent,
} from "@/lib/kyc-rules";
import { notifyAdmins } from "@/lib/notify";

/** Mark profile SUBMITTED once required EU docs are uploaded. */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }
  if (auth.user.role === "SUPER_ADMIN") {
    return NextResponse.json({ error: "N/A" }, { status: 400 });
  }

  const body = (await request.json().catch(() => ({}))) as {
    refrigeratedConsent?: boolean;
  };

  const requirements = kycRequirementsForRole(auth.user.role).filter(
    (r) => r.required,
  );
  const [profile, documents] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId: auth.user.id },
      select: { refrigeratedConsentAt: true },
    }),
    prisma.document.findMany({
      where: { userId: auth.user.id },
      orderBy: { createdAt: "desc" },
      select: { type: true, startsAt: true, expiresAt: true },
    }),
  ]);
  const have = new Set(documents.map((d) => d.type));
  const missing = requirements.filter((r) => !have.has(r.type));
  if (missing.length) {
    return NextResponse.json(
      {
        error: "Upload all required EU KYC documents first.",
        missing: missing.map((m) => m.type),
      },
      { status: 400 },
    );
  }

  if (roleNeedsInsuranceDates(auth.user.role)) {
    const insurance = latestDocumentOfType(documents, "CARRIER_INSURANCE");
    const dateError = insuranceDateError(
      insurance?.startsAt ?? null,
      insurance?.expiresAt ?? null,
    );
    if (dateError) {
      return NextResponse.json({ error: dateError }, { status: 400 });
    }
  }

  const needsConsent = roleNeedsRefrigeratedConsent(auth.user.role);
  const consented =
    Boolean(profile?.refrigeratedConsentAt) || body.refrigeratedConsent === true;
  if (needsConsent && !consented) {
    return NextResponse.json(
      {
        error:
          "Accept the refrigerated transport notice before sending documents.",
      },
      { status: 400 },
    );
  }

  await prisma.profile.upsert({
    where: { userId: auth.user.id },
    update: {
      kycStatus: "SUBMITTED",
      kycNote: null,
      ...(needsConsent && !profile?.refrigeratedConsentAt
        ? { refrigeratedConsentAt: new Date() }
        : {}),
    },
    create: {
      userId: auth.user.id,
      kycStatus: "SUBMITTED",
      refrigeratedConsentAt: needsConsent ? new Date() : null,
    },
  });

  await notifyAdmins({
    type: "kyc.submitted",
    title: "Documents sent for review",
    body: `${auth.user.name || auth.user.email} sent documents for review.`,
    vars: { name: auth.user.name || auth.user.email },
    href: "/admin/kyc",
  });

  return NextResponse.json({ ok: true, kycStatus: "SUBMITTED" });
}
