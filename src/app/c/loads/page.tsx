import Link from "next/link";
import { redirect } from "next/navigation";
import {
  CarrierMyBids,
  type CarrierBidRow,
} from "@/components/loads/carrier-my-bids";
import { getTranslations } from "next-intl/server";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

const CARRIER_ROLES = [
  "CARRIER_INDIVIDUAL",
  "CARRIER_COMPANY_ADMIN",
  "CARRIER_DRIVER",
  "SUPER_ADMIN",
] as const;

export default async function CarrierLoadsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c/loads");
  if (!CARRIER_ROLES.includes(user.role as (typeof CARRIER_ROLES)[number])) {
    redirect("/login");
  }

  const driver =
    user.role === "CARRIER_DRIVER"
      ? await prisma.driver.findUnique({ where: { userId: user.id } })
      : null;
  const company =
    user.role === "CARRIER_COMPANY_ADMIN"
      ? await prisma.carrierCompanyProfile.findUnique({
          where: { adminUserId: user.id },
        })
      : null;

  const applications = await prisma.loadApplication.findMany({
    where: {
      OR: [
        { applicantUserId: user.id },
        // Driver sees bids placed for them + wins assigned to them
        ...(driver ? [{ driverId: driver.id }] : []),
        ...(company
          ? [{ companyId: company.id, status: "ACCEPTED" as const }]
          : []),
      ],
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: {
      load: {
        select: {
          id: true,
          reference: true,
          status: true,
          pickupCity: true,
          pickupCountry: true,
          pickupZip: true,
          deliveryCity: true,
          deliveryCountry: true,
          deliveryZip: true,
          pickupWindowStart: true,
          pickupWindowEnd: true,
          deliveryWindowStart: true,
          deliveryWindowEnd: true,
          weightKg: true,
          cargoDescription: true,
          requiredVehicleClass: true,
          refrigerated: true,
          temperatureReportRequired: true,
          temperatureReportAt: true,
        },
      },
    },
  });

  const bids: CarrierBidRow[] = applications.map((a) => ({
    id: a.id,
    status: a.status,
    proposedPrice: Number(a.proposedPrice),
    currency: a.currency,
    message: a.message,
    createdAt: a.createdAt.toISOString(),
    updatedAt: a.updatedAt.toISOString(),
    load: {
      id: a.load.id,
      reference: a.load.reference,
      status: a.load.status,
      pickupCity: a.load.pickupCity,
      pickupCountry: a.load.pickupCountry,
      pickupZip: a.load.pickupZip,
      deliveryCity: a.load.deliveryCity,
      deliveryCountry: a.load.deliveryCountry,
      deliveryZip: a.load.deliveryZip,
      pickupWindowStart: a.load.pickupWindowStart.toISOString(),
      pickupWindowEnd: a.load.pickupWindowEnd.toISOString(),
      deliveryWindowStart: a.load.deliveryWindowStart.toISOString(),
      deliveryWindowEnd: a.load.deliveryWindowEnd.toISOString(),
      weightKg: a.load.weightKg,
      cargoDescription: a.load.cargoDescription,
      requiredVehicleClass: a.load.requiredVehicleClass,
      refrigerated: a.load.refrigerated,
      temperatureReportRequired: a.load.temperatureReportRequired,
      temperatureReportAt: a.load.temperatureReportAt
        ? a.load.temperatureReportAt.toISOString()
        : null,
    },
  }));

  const accepted = bids.filter((b) => b.status === "ACCEPTED").length;
  const pending = bids.filter((b) => b.status === "PENDING").length;
  const t = await getTranslations("carrier");
  const isDriver = user.role === "CARRIER_DRIVER";

  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-6 md:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {isDriver ? t("jobsTitle") : t("offersTitle")}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isDriver ? t("jobsHint") : t("offersHint")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-lg bg-success-container/50 px-2.5 py-1 font-semibold text-success">
            {accepted} {t("won")}
          </span>
          {isDriver ? null : (
            <span className="rounded-lg bg-surface-low px-2.5 py-1 font-semibold text-muted-foreground">
              {pending} {t("myOffers")}
            </span>
          )}
          {!isDriver ? (
            <Link
              href="/c"
              className="rounded-lg bg-primary-container px-3 py-1.5 font-semibold text-on-primary-container"
            >
              {t("boardTitle")}
            </Link>
          ) : null}
        </div>
      </div>

      <CarrierMyBids bids={bids} isDriver={isDriver} />
    </div>
  );
}
