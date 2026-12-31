import { redirect } from "next/navigation";
import { CheckCircle2, Radar } from "lucide-react";
import { getTranslations } from "next-intl/server";
import {
  CarrierFreightBoard,
  type CarrierBoardLoad,
} from "@/components/loads/carrier-freight-board";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { carrierHasRefrigeratedVehicle } from "@/lib/refrigerated";

const CARRIER_ROLES = [
  "CARRIER_INDIVIDUAL",
  "CARRIER_COMPANY_ADMIN",
  "CARRIER_DRIVER",
  "SUPER_ADMIN",
] as const;

export default async function CarrierHomePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c");
  if (!CARRIER_ROLES.includes(user.role as (typeof CARRIER_ROLES)[number])) {
    redirect("/login");
  }

  if (user.role === "CARRIER_DRIVER") {
    redirect("/c/loads");
  }

  const t = await getTranslations("carrier");
  const myAppWhere = { applicantUserId: user.id };
  const canSeeRefrigerated = await carrierHasRefrigeratedVehicle(user);
  const boardWhere = {
    status: { in: ["PUBLISHED", "RECEIVING_OFFERS"] as Array<"PUBLISHED" | "RECEIVING_OFFERS"> },
    ...(canSeeRefrigerated ? {} : { refrigerated: false }),
  };

  const [openLoads, myActiveBids, wonApps, boardLoads, myApps] =
    await Promise.all([
      prisma.load.count({
        where: boardWhere,
      }),
      prisma.loadApplication.count({
        where: { ...myAppWhere, status: "PENDING" },
      }),
      prisma.loadApplication.count({
        where: { ...myAppWhere, status: "ACCEPTED" },
      }),
      prisma.load.findMany({
        where: boardWhere,
        orderBy: { publishedAt: "desc" },
        take: 50,
        select: {
          id: true,
          reference: true,
          status: true,
          pickupCity: true,
          pickupZip: true,
          pickupCountry: true,
          pickupWindowStart: true,
          pickupWindowEnd: true,
          deliveryCity: true,
          deliveryZip: true,
          deliveryCountry: true,
          deliveryWindowStart: true,
          deliveryWindowEnd: true,
          cargoDescription: true,
          weightKg: true,
          palletCount: true,
          hazardous: true,
          refrigerated: true,
          requiredVehicleClass: true,
          publishedAt: true,
          createdAt: true,
          _count: { select: { applications: true } },
        },
      }),
      prisma.loadApplication.findMany({
        where: myAppWhere,
        select: { loadId: true, status: true },
      }),
    ]);

  const myLoadIds = new Set(myApps.map((a) => a.loadId));

  const cards: CarrierBoardLoad[] = boardLoads.map((load) => ({
    id: load.id,
    reference: load.reference,
    status: load.status,
    pickupCity: load.pickupCity,
    pickupZip: load.pickupZip,
    pickupCountry: load.pickupCountry,
    pickupWindowStart: load.pickupWindowStart.toISOString(),
    pickupWindowEnd: load.pickupWindowEnd.toISOString(),
    deliveryCity: load.deliveryCity,
    deliveryZip: load.deliveryZip,
    deliveryCountry: load.deliveryCountry,
    deliveryWindowStart: load.deliveryWindowStart.toISOString(),
    deliveryWindowEnd: load.deliveryWindowEnd.toISOString(),
    cargoDescription: load.cargoDescription,
    weightKg: load.weightKg,
    palletCount: load.palletCount,
    hazardous: load.hazardous,
    refrigerated: load.refrigerated,
    requiredVehicleClass: load.requiredVehicleClass,
    createdAt: load.createdAt.toISOString(),
    offerCount: load._count.applications,
    alreadyApplied: myLoadIds.has(load.id),
  }));

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
          {t("boardTitle")}
        </h1>
        <p className="max-w-4xl text-sm text-muted-foreground">{t("boardHint")}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="flex items-start justify-between rounded-xl bg-card p-4 shadow-sm">
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {t("openCount")}
            </span>
            <span className="mt-1 text-4xl font-bold tracking-tight md:text-5xl">
              {openLoads}
            </span>
          </div>
          <div className="flex size-10 items-center justify-center rounded-lg bg-surface-low text-primary">
            <Radar className="size-[22px]" />
          </div>
        </div>

        <div className="flex items-start justify-between rounded-xl bg-card p-4 shadow-sm">
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {t("myOffers")}
            </span>
            <span className="mt-1 text-4xl font-bold tracking-tight md:text-5xl">
              {myActiveBids}
            </span>
            <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-success">
              <CheckCircle2 className="size-4" />
              {t("waitingTb")}
            </div>
          </div>
        </div>

        <div className="flex items-start justify-between rounded-xl bg-card p-4 shadow-sm">
          <div className="flex flex-col">
            <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              {t("won")}
            </span>
            <span className="mt-1 text-4xl font-bold tracking-tight md:text-5xl">
              {wonApps}
            </span>
            <div className="mt-2 text-xs text-muted-foreground">
              {t("assigned30")}
            </div>
          </div>
        </div>
      </div>

      <CarrierFreightBoard loads={cards} bidderKind="carrier" />
    </div>
  );
}
