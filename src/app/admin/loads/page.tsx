import Link from "next/link";
import { redirect } from "next/navigation";
import { Package, Truck } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { StatusBadge } from "@/components/ui/status-badge";
import { RouteWaypoint } from "@/components/loads/route-waypoint";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { formatStatus, formatWindow, translatedLabel } from "@/lib/format";

export default async function AdminLoadsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const user = await getSessionUser();
  if (!user || user.role !== "SUPER_ADMIN") redirect("/login");

  const t = await getTranslations("admin");
  const tn = await getTranslations("nav");
  const ts = await getTranslations("status");
  const tv = await getTranslations("vehicle");
  const locale = await getLocale();

  const { status: raw } = await searchParams;
  const statusFilter =
    raw &&
    [
      "PENDING_ADMIN",
      "PUBLISHED",
      "RECEIVING_OFFERS",
      "ASSIGNED",
      "IN_TRANSIT",
      "DELIVERED",
      "CANCELLED",
    ].includes(raw)
      ? raw
      : null;

  const loads = await prisma.load.findMany({
    where: statusFilter ? { status: statusFilter as never } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    omit: { temperatureReportBytes: true },
    include: {
      shipper: { select: { email: true, name: true } },
      _count: { select: { applications: true } },
    },
  });

  const chips = [
    { key: null, label: t("filterAll"), href: "/admin/loads" },
    { key: "PENDING_ADMIN", label: t("awaitingPublish"), href: "/admin/loads?status=PENDING_ADMIN" },
    {
      key: "RECEIVING_OFFERS",
      label: ts("RECEIVING_OFFERS"),
      href: "/admin/loads?status=RECEIVING_OFFERS",
    },
    { key: "ASSIGNED", label: t("filterAssigned"), href: "/admin/loads?status=ASSIGNED" },
    { key: "IN_TRANSIT", label: t("filterInTransit"), href: "/admin/loads?status=IN_TRANSIT" },
    { key: "DELIVERED", label: t("filterDelivered"), href: "/admin/loads?status=DELIVERED" },
  ] as const;

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col px-4 py-4 md:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-primary uppercase">
            <span className="size-2 rounded-full bg-primary-container" />
            <span>
              {tn("platformOps")} · {t("loadsTitle")}
            </span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
            {t("loadsTitle")}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            {t("loadsHint")}
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-surface-container px-2 py-1.5 text-[11px] font-medium text-muted-foreground shadow-sm">
          <Package className="size-4 text-primary" />
          <span>{t("loadsShown", { count: loads.length })}</span>
        </div>
      </div>

      <div className="mb-3 flex gap-1.5 overflow-x-auto rounded-lg bg-surface-low p-2">
        {chips.map((chip) => {
          const active = statusFilter === chip.key || (!statusFilter && chip.key === null);
          return (
            <Link
              key={chip.href}
              href={chip.href}
              className={
                active
                  ? "shrink-0 rounded-full bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container shadow-sm"
                  : "shrink-0 rounded-full bg-surface-container px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-surface-high"
              }
            >
              {chip.label}
            </Link>
          );
        })}
      </div>

      <div className="flex flex-col gap-3">
        {!loads.length ? (
          <div className="rounded-lg bg-card px-4 py-12 text-center text-sm text-muted-foreground shadow-sm">
            {t("loadsEmptyFilter")}
          </div>
        ) : null}
        {loads.map((l) => (
          <Link
            key={l.id}
            href={`/admin/loads/${l.id}`}
            className="rounded-lg bg-card p-4 shadow-sm transition-colors hover:bg-surface-high"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  {l.reference || `#${l.id.slice(0, 8).toUpperCase()}`}
                </span>
                <StatusBadge status={l.status} />
              </div>
              <span className="text-xs font-semibold text-primary">
                {t("offersCount", { count: l._count.applications })}
              </span>
            </div>
            <RouteWaypoint
              from={l.pickupCity}
              to={l.deliveryCity}
              fromCountry={l.pickupCountry}
              toCountry={l.deliveryCountry}
              fromMeta={formatWindow(l.pickupWindowStart, l.pickupWindowEnd, locale)}
            />
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <Truck className="size-3.5" />
                {translatedLabel(tv, l.requiredVehicleClass, formatStatus(l.requiredVehicleClass))}{" "}
                · {t("weightKg", { weight: l.weightKg })}
              </span>
              <span>
                {t("shipperLabel", { name: l.shipper.name || l.shipper.email })}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
