import type { UserRole } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function carrierHasRefrigeratedVehicle(user: {
  id: string;
  role: UserRole | string;
}) {
  if (user.role === "CARRIER_COMPANY_ADMIN") {
    const company = await prisma.carrierCompanyProfile.findUnique({
      where: { adminUserId: user.id },
      select: { id: true },
    });
    if (!company) return false;
    const count = await prisma.vehicle.count({
      where: {
        companyId: company.id,
        refrigerated: true,
        status: "ACTIVE",
      },
    });
    return count > 0;
  }

  if (user.role === "CARRIER_INDIVIDUAL") {
    const profile = await prisma.carrierIndividualProfile.findUnique({
      where: { userId: user.id },
      select: { refrigerated: true },
    });
    return Boolean(profile?.refrigerated);
  }

  return false;
}

export async function refrigeratedCarrierUserIds() {
  const [companies, individuals] = await Promise.all([
    prisma.carrierCompanyProfile.findMany({
      where: {
        vehicles: { some: { refrigerated: true, status: "ACTIVE" } },
      },
      select: { adminUserId: true },
    }),
    prisma.carrierIndividualProfile.findMany({
      where: { refrigerated: true },
      select: { userId: true },
    }),
  ]);

  return [
    ...companies.map((row) => row.adminUserId),
    ...individuals.map((row) => row.userId),
  ];
}

export async function assignedVehicleIsRefrigerated(input: {
  applicantUserId: string;
  applicantType: string;
  vehicleId: string | null;
  companyId: string | null;
}) {
  if (input.applicantType === "INDIVIDUAL") {
    const profile = await prisma.carrierIndividualProfile.findUnique({
      where: { userId: input.applicantUserId },
      select: { refrigerated: true },
    });
    return Boolean(profile?.refrigerated);
  }

  if (!input.vehicleId) return false;
  const vehicle = await prisma.vehicle.findFirst({
    where: {
      id: input.vehicleId,
      ...(input.companyId ? { companyId: input.companyId } : {}),
    },
    select: { refrigerated: true, status: true },
  });
  return Boolean(vehicle?.refrigerated && vehicle.status === "ACTIVE");
}
