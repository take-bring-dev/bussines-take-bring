import { NextResponse } from "next/server";
import type { DocumentType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";
import { kycRequirementsForRole } from "@/lib/kyc";

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_BYTES = 5 * 1024 * 1024;

const DOC_TYPES = new Set<string>([
  "BUSINESS_REGISTRATION",
  "VAT_PROOF",
  "CARRIER_INSURANCE",
  "DRIVING_LICENCE",
  "IDENTITY_DOCUMENT",
  "HAULAGE_LICENCE",
  "UBO_DECLARATION",
  "PROFESSIONAL_COMPETENCE",
  "TACHOGRAPH_CARD",
  "RESIDENCE_PERMIT",
  "OTHER",
]);

/** List own KYC documents + required checklist for role. */
export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const [profile, documents] = await Promise.all([
    prisma.profile.findUnique({
      where: { userId: auth.user.id },
      select: { kycStatus: true, kycNote: true },
    }),
    prisma.document.findMany({
      where: { userId: auth.user.id },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        type: true,
        fileName: true,
        mimeType: true,
        sizeBytes: true,
        expiresAt: true,
        status: true,
        createdAt: true,
      },
    }),
  ]);

  const requirements = kycRequirementsForRole(auth.user.role);
  const uploadedTypes = new Set(documents.map((d) => d.type));
  const missingRequired = requirements
    .filter((r) => r.required && !uploadedTypes.has(r.type))
    .map((r) => r.type);

  return NextResponse.json({
    kycStatus: profile?.kycStatus ?? "DRAFT",
    kycNote: profile?.kycNote ?? null,
    requirements,
    documents,
    missingRequired,
    canSubmit: missingRequired.length === 0,
  });
}

/** Upload one KYC document (multipart). */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }
  if (auth.user.role === "SUPER_ADMIN") {
    return NextResponse.json({ error: "Admins do not upload KYC." }, { status: 400 });
  }

  const form = await request.formData();
  const type = String(form.get("type") || "");
  const expiresRaw = form.get("expiresAt");
  const file = form.get("file");

  if (!DOC_TYPES.has(type)) {
    return NextResponse.json({ error: "Invalid document type." }, { status: 400 });
  }
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File required." }, { status: 400 });
  }
  if (!ALLOWED_MIME.has(file.type)) {
    return NextResponse.json(
      { error: "Only PDF, JPG, PNG, or WebP allowed." },
      { status: 400 },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "File too large (max 5 MB)." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const expiresAt =
    typeof expiresRaw === "string" && expiresRaw
      ? new Date(expiresRaw)
      : null;

  const doc = await prisma.document.create({
    data: {
      userId: auth.user.id,
      type: type as DocumentType,
      fileName: file.name.slice(0, 200),
      storagePath: `db:${auth.user.id}`,
      content: buffer,
      mimeType: file.type,
      sizeBytes: file.size,
      expiresAt:
        expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null,
      status: "PENDING",
    },
    select: {
      id: true,
      type: true,
      fileName: true,
      mimeType: true,
      sizeBytes: true,
      expiresAt: true,
      status: true,
      createdAt: true,
    },
  });

  // Store only — never notify admin or mark SUBMITTED here.
  // User must call POST /api/kyc/submit after all required docs are ready.
  await prisma.profile.updateMany({
    where: {
      userId: auth.user.id,
      kycStatus: "REJECTED",
    },
    data: {
      kycStatus: "DRAFT",
      kycNote: null,
    },
  });

  return NextResponse.json({ ok: true, document: doc }, { status: 201 });
}
