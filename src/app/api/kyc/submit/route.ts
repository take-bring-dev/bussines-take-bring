import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { kycRequirementsForRole } from "@/lib/kyc";
import { notifyAdmins } from "@/lib/notify";

/** Mark profile SUBMITTED once required EU docs are uploaded. */
export async function POST() {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }
  if (auth.user.role === "SUPER_ADMIN") {
    return NextResponse.json({ error: "N/A" }, { status: 400 });
  }

  const requirements = kycRequirementsForRole(auth.user.role).filter(
    (r) => r.required,
  );
  const documents = await prisma.document.findMany({
    where: { userId: auth.user.id },
    select: { type: true },
  });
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

  await prisma.profile.upsert({
    where: { userId: auth.user.id },
    update: { kycStatus: "SUBMITTED", kycNote: null },
    create: { userId: auth.user.id, kycStatus: "SUBMITTED" },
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
