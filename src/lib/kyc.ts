import type { DocumentType, UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export type KycDocRequirement = {
  type: DocumentType;
  label: string;
  required: boolean;
  hint: string;
};

/** Operational EU marketplace diligence checklist (not legal advice). */
export function kycRequirementsForRole(role: UserRole): KycDocRequirement[] {
  switch (role) {
    case "SHIPPER":
      return [
        {
          type: "BUSINESS_REGISTRATION",
          label: "Company registration / Handelsregister extract",
          required: true,
          hint: "Official extract showing legal name and registration number",
        },
        {
          type: "VAT_PROOF",
          label: "VAT certificate / VIES proof",
          required: true,
          hint: "Valid EU VAT ID evidence",
        },
        {
          type: "IDENTITY_DOCUMENT",
          label: "Director / signatory ID or passport",
          required: true,
          hint: "Government ID of authorized representative",
        },
        {
          type: "UBO_DECLARATION",
          label: "UBO / beneficial owner declaration (≥25%)",
          required: true,
          hint: "Names, DOB, nationality, address of beneficial owners",
        },
        {
          type: "OTHER",
          label: "PEP / sanctions self-declaration (optional scan)",
          required: false,
          hint: "Signed PEP and sanctions screening declaration",
        },
      ];
    case "CARRIER_COMPANY_ADMIN":
      return [
        {
          type: "BUSINESS_REGISTRATION",
          label: "Company registration extract",
          required: true,
          hint: "Handelsregister / equivalent EU company extract",
        },
        {
          type: "VAT_PROOF",
          label: "VAT certificate / VIES proof",
          required: true,
          hint: "Valid EU VAT ID evidence",
        },
        {
          type: "HAULAGE_LICENCE",
          label: "Community / road haulage operating licence",
          required: true,
          hint: "EU Community licence or national operator licence + expiry",
        },
        {
          type: "CARRIER_INSURANCE",
          label: "CMR / cargo liability insurance",
          required: true,
          hint: "Policy schedule with limit, territory, and expiry date",
        },
        {
          type: "IDENTITY_DOCUMENT",
          label: "Director / transport manager ID",
          required: true,
          hint: "Government ID of director or authorised transport manager",
        },
        {
          type: "UBO_DECLARATION",
          label: "UBO declaration",
          required: true,
          hint: "Beneficial owners ≥25%",
        },
        {
          type: "PROFESSIONAL_COMPETENCE",
          label: "Certificate of professional competence (where required)",
          required: false,
          hint: "Transport manager CPC / Betriebsleiter certificate",
        },
      ];
    case "CARRIER_INDIVIDUAL":
      return [
        {
          type: "IDENTITY_DOCUMENT",
          label: "Passport or national ID",
          required: true,
          hint: "Government photo ID",
        },
        {
          type: "DRIVING_LICENCE",
          label: "Driving licence (matching vehicle class)",
          required: true,
          hint: "Both sides; classes C/CE as applicable",
        },
        {
          type: "HAULAGE_LICENCE",
          label: "Operator / haulage licence",
          required: true,
          hint: "National or Community licence as applicable",
        },
        {
          type: "CARRIER_INSURANCE",
          label: "CMR / goods-in-transit insurance",
          required: true,
          hint: "Policy with expiry date",
        },
        {
          type: "VAT_PROOF",
          label: "VAT proof (if VAT-registered)",
          required: false,
          hint: "Required if you charge VAT",
        },
        {
          type: "PROFESSIONAL_COMPETENCE",
          label: "Code 95 / Driver CPC card",
          required: false,
          hint: "Where required for professional drivers in the EU",
        },
      ];
    case "CARRIER_DRIVER":
      return [
        {
          type: "IDENTITY_DOCUMENT",
          label: "Passport or national ID",
          required: true,
          hint: "Government photo ID",
        },
        {
          type: "DRIVING_LICENCE",
          label: "Driving licence",
          required: true,
          hint: "Number, classes, issue/expiry — both sides",
        },
        {
          type: "PROFESSIONAL_COMPETENCE",
          label: "Driver Qualification Card / Code 95",
          required: true,
          hint: "Required for many EU professional HGV drivers",
        },
        {
          type: "TACHOGRAPH_CARD",
          label: "Tachograph card",
          required: false,
          hint: "For HGV operations",
        },
        {
          type: "RESIDENCE_PERMIT",
          label: "Residence / work permit (non-EU)",
          required: false,
          hint: "If not an EU/EEA citizen",
        },
      ];
    default:
      return [];
  }
}

export async function getProfileKycStatus(userId: string) {
  const profile = await prisma.profile.findUnique({
    where: { userId },
    select: { kycStatus: true, kycNote: true },
  });
  return profile;
}

/**
 * Marketplace access requires Profile.kycStatus === APPROVED.
 * Super admins always pass. Drivers: own APPROVED (fleet invite auto-approves)
 * or linked company admin APPROVED.
 */
export async function assertKycApproved(user: {
  id: string;
  role: UserRole;
}): Promise<{ ok: true } | { ok: false; status: 403; error: string }> {
  if (user.role === "SUPER_ADMIN") return { ok: true };

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: { kycStatus: true },
  });

  if (profile?.kycStatus === "APPROVED") return { ok: true };

  if (user.role === "CARRIER_DRIVER") {
    const driver = await prisma.driver.findUnique({
      where: { userId: user.id },
      select: {
        company: {
          select: {
            admin: {
              select: { profile: { select: { kycStatus: true } } },
            },
          },
        },
      },
    });
    if (driver?.company.admin.profile?.kycStatus === "APPROVED") {
      return { ok: true };
    }
  }

  return {
    ok: false,
    status: 403,
    error:
      "KYC approval required. Upload EU compliance documents and wait for admin approval.",
  };
}

export async function userNeedsKycGate(user: {
  id: string;
  role: UserRole;
}): Promise<boolean> {
  const result = await assertKycApproved(user);
  return !result.ok;
}

/**
 * API guard: return a 403 JSON response when KYC is not APPROVED.
 * Super admins always pass. Call after requireRoles().
 */
export async function kycForbiddenResponse(user: {
  id: string;
  role: UserRole;
}): Promise<NextResponse | null> {
  const result = await assertKycApproved(user);
  if (result.ok) return null;
  return NextResponse.json(
    { error: result.error, code: "KYC_REQUIRED" },
    { status: result.status },
  );
}
