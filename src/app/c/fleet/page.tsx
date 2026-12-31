import { redirect } from "next/navigation";
import { FleetManager } from "@/components/fleet/fleet-manager";
import { IndividualVehicleCard } from "@/components/fleet/individual-vehicle-card";
import { prisma } from "@/lib/db";
import { getTranslations } from "next-intl/server";
import { getSessionUser } from "@/lib/auth/session";
import { labelIfPresent } from "@/lib/i18n-labels";

export default async function CarrierFleetPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c/fleet");

  if (user.role === "CARRIER_DRIVER") {
    redirect("/c/loads");
  }

  const company = await prisma.carrierCompanyProfile.findUnique({
    where: { adminUserId: user.id },
    include: {
      vehicles: {
        orderBy: { createdAt: "desc" },
        include: {
          drivers: {
            select: { id: true, fullName: true, status: true, userId: true },
          },
        },
      },
      drivers: {
        orderBy: { createdAt: "desc" },
        include: {
          vehicle: true,
          user: {
            select: {
              id: true,
              email: true,
            },
          },
        },
      },
    },
  });

  const individual = !company
    ? await prisma.carrierIndividualProfile.findUnique({
        where: { userId: user.id },
      })
    : null;

  const t = await getTranslations("carrier");
  const tf = await getTranslations("fleet");
  const tv = await getTranslations("vehicle");
  const vehicleLabel = individual?.vehicleClass
    ? labelIfPresent(tv, individual.vehicleClass, individual.vehicleClass)
    : "";

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 md:px-6 lg:px-8">
      {company ? (
        <FleetManager
          companyName={company.companyName}
          initialVehicles={company.vehicles}
          initialDrivers={company.drivers.map((d) => ({
            id: d.id,
            fullName: d.fullName,
            email: d.email,
            phone: d.phone,
            licenceClass: d.licenceClass,
            status: d.status,
            trackingEnabled: d.trackingEnabled,
            vehicleId: d.vehicleId,
            vehicle: d.vehicle,
            user: d.user,
          }))}
        />
      ) : individual ? (
        <div className="space-y-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("vehicleTitle")}</h1>
            <p className="text-sm text-muted-foreground">{tf("vehicleProfile")}</p>
          </div>
          <IndividualVehicleCard
            fullName={individual.fullName}
            plateNumber={individual.plateNumber}
            vehicleLabel={vehicleLabel}
            payloadLabel={tf("maxPayload", { kg: individual.maxPayloadKg })}
            cityLine={`${individual.addressCity}, ${individual.addressCountry}`}
            refrigerated={individual.refrigerated}
          />
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card px-4 py-10 text-center text-sm text-muted-foreground">
          {tf("noProfile")}
        </div>
      )}
    </div>
  );
}
