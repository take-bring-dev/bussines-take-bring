import type { DocumentType, UserRole } from "@prisma/client";

export const KYC_REJECT_REASON_MIN = 8;

export function roleNeedsInsuranceDates(role: UserRole) {
  return role === "CARRIER_COMPANY_ADMIN" || role === "CARRIER_INDIVIDUAL";
}

export function roleNeedsRefrigeratedConsent(role: UserRole) {
  return role === "CARRIER_COMPANY_ADMIN" || role === "CARRIER_INDIVIDUAL";
}

export function parseDateOnly(value: unknown): Date | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return null;
  }
  const date = new Date(`${value.trim()}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function dateOnlyIso(value: Date | null | undefined) {
  return value ? value.toISOString().slice(0, 10) : null;
}

export function insuranceDateError(
  startsAt: Date | null,
  expiresAt: Date | null,
): string | null {
  if (!startsAt || !expiresAt) {
    return "Enter the insurance start date and expiry date.";
  }
  if (expiresAt.getTime() <= startsAt.getTime()) {
    return "Insurance expiry must be after the start date.";
  }
  const today = new Date();
  const todayUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  if (expiresAt.getTime() < todayUtc) {
    return "This insurance policy has already expired.";
  }
  return null;
}

export function latestDocumentOfType<T extends { type: DocumentType }>(
  documents: T[],
  type: DocumentType,
) {
  return documents.find((doc) => doc.type === type) ?? null;
}
