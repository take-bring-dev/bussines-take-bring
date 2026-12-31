import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, Package, Truck, Wallet } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { StatusBadge } from "@/components/ui/status-badge";
import { RouteWaypoint } from "@/components/loads/route-waypoint";
import {
  AdminAwardBids,
  AdminPublishButton,
} from "@/components/loads/admin-load-actions";
import { DriverLiveMap } from "@/components/location/driver-live-map";
import { prisma } from "@/lib/db";
import {
  cargoExtraRows,
  TemperatureReportFileLink,
} from "@/components/loads/load-cargo-extra";
import { getSessionUser } from "@/lib/auth/session";
import {
  formatMoney,
  formatStatus,
  formatWindow,
  localeTag,
  translatedLabel,
} from "@/lib/format";

export default async function AdminLoadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin/loads");
  if (user.role !== "SUPER_ADMIN") redirect("/login");

  const t = await getTranslations("admin");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");
  const tv = await getTranslations("vehicle");
  const locale = await getLocale();

  const { id } = await params;

  const load = await prisma.load.findUnique({
    where: { id },
    omit: { temperatureReportBytes: true },
    include: {
      shipper: { select: { id: true, email: true, name: true } },
      applications: {
        orderBy: { createdAt: "desc" },
        include: {
          applicant: { select: { id: true, name: true, email: true } },
          driver: { select: { id: true, fullName: true, userId: true } },
        },
      },
    },
  });

  if (!load) notFound();

  const ref = load.reference || `#${load.id.slice(0, 8).toUpperCase()}`;
  const canPublish = ["PENDING_ADMIN", "DRAFT"].includes(load.status);
  const canAward = ["PUBLISHED", "RECEIVING_OFFERS", "OFFER_SELECTED"].includes(
    load.status,
  );
  const shipperPrice = load.suggestedBudgetEur
    ? Number(load.suggestedBudgetEur)
    : null;
  const accepted = load.applications.find((a) => a.status === "ACCEPTED");
  const trackerUserId = accepted?.driver?.userId || accepted?.applicantUserId;
  const showLiveMap =
    Boolean(trackerUserId) &&
    ["ASSIGNED", "IN_TRANSIT", "DELIVERED"].includes(load.status);
  const vehicleLabel = translatedLabel(
    tv,
    load.requiredVehicleClass,
    formatStatus(load.requiredVehicleClass),
  );

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col px-4 py-4 md:px-6 lg:px-8">
      <Link
        href="/admin/loads"
        className="mb-4 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-3.5" />
        {tn("adminLoads")}
      </Link>

      <div className="flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-primary uppercase">
            <span className="size-2 rounded-full bg-primary-container" />
            <span>{t("loadDetailEyebrow", { ref })}</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
            {load.pickupCity} → {load.deliveryCity}
          </h1>
          <p className="text-sm text-muted-foreground">
            {t("shipperLabel", { name: load.shipper.name || load.shipper.email })} ·{" "}
            {vehicleLabel} · {t("weightKg", { weight: load.weightKg })}
            {shipperPrice != null
              ? ` · ${t("shipperPrice", { price: formatMoney(shipperPrice, "EUR", locale) })}`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={load.status} />
          {canPublish ? <AdminPublishButton loadId={load.id} /> : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <article className="rounded-lg bg-card p-4 shadow-sm">
            <h2 className="mb-3 text-sm font-bold">{t("route")}</h2>
            <RouteWaypoint
              from={load.pickupCity}
              to={load.deliveryCity}
              fromCountry={load.pickupCountry}
              toCountry={load.deliveryCountry}
              fromMeta={formatWindow(load.pickupWindowStart, load.pickupWindowEnd, locale)}
              toMeta={formatWindow(load.deliveryWindowStart, load.deliveryWindowEnd, locale)}
            />
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-lg bg-surface-low p-3">
                <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  <MapPin className="size-3.5" /> {tc("pickup")}
                </p>
                <p className="text-sm font-semibold">
                  {load.pickupCompany || load.pickupStreet}
                </p>
                <p className="text-xs text-muted-foreground">
                  {load.pickupZip} {load.pickupCity}, {load.pickupCountry}
                </p>
              </div>
              <div className="rounded-lg bg-surface-low p-3">
                <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                  <MapPin className="size-3.5" /> {tc("delivery")}
                </p>
                <p className="text-sm font-semibold">
                  {load.deliveryCompany || load.deliveryStreet}
                </p>
                <p className="text-xs text-muted-foreground">
                  {load.deliveryZip} {load.deliveryCity}, {load.deliveryCountry}
                </p>
              </div>
            </div>
          </article>

          <article className="rounded-lg bg-card p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold">
                {t("offersHeading", { count: load.applications.length })}
              </h2>
              <Truck className="size-4 text-primary" />
            </div>
            {!load.applications.length ? (
              <p className="text-sm text-muted-foreground">
                {canPublish ? t("publishToCollect") : t("noOffersYet")}
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {load.applications.map((app) => (
                  <li
                    key={app.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">
                        {app.applicant.name || app.applicant.email}
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        {app.createdAt.toLocaleString(localeTag(locale))}
                        {app.message ? ` · ${app.message}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold tabular-nums">
                        {formatMoney(Number(app.proposedPrice), app.currency, locale)}
                      </p>
                      <StatusBadge status={app.status} />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <AdminAwardBids
              loadId={load.id}
              canAward={canAward}
              bids={load.applications.map((app) => ({
                id: app.id,
                status: app.status,
                proposedPrice: Number(app.proposedPrice),
                currency: app.currency,
                carrierName: app.applicant.name || app.applicant.email,
              }))}
            />
          </article>

          {showLiveMap && trackerUserId ? (
            <DriverLiveMap
              userId={trackerUserId}
              loadId={load.id}
              label={
                accepted?.driver?.fullName ||
                accepted?.applicant.name ||
                t("carrierFallback")
              }
            />
          ) : null}
        </div>

        <aside className="flex flex-col gap-4 lg:col-span-4">
          <article className="rounded-lg bg-card p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
              <Package className="size-4 text-primary" />
              {t("cargo")}
            </h2>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{t("description")}</dt>
                <dd className="text-right font-medium">{load.cargoDescription}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{t("weight")}</dt>
                <dd className="font-medium">{t("weightKg", { weight: load.weightKg })}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{t("pallets")}</dt>
                <dd className="font-medium">{load.palletCount ?? "—"}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">{t("vehicle")}</dt>
                <dd className="font-medium">{vehicleLabel}</dd>
              </div>
              {cargoExtraRows(load, {
                dimensions: t("dimensions"),
                dangerousGoods: t("dangerousGoodsWhat"),
                forklift: t("forkliftRequired"),
                refrigerated: t("refrigeratedLoad"),
                tempReportRequired: t("tempReportRequired"),
                temperatureMode: t("temperature"),
                deliveryTemp: t("deliveryTemp"),
                temperatureLogs: t("temperatureLogs"),
                yes: tc("yes"),
                no: tc("no"),
                dash: "—",
                modeLabel: (mode) =>
                  mode === "CHILLED"
                    ? t("tempChilled")
                    : mode === "FROZEN"
                      ? t("tempFrozen")
                      : mode === "CONTROLLED"
                        ? t("tempControlled")
                        : t("tempAmbient"),
              }).map(([label, value], index) => (
                <div key={`${index}-${label}`} className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="max-w-[60%] text-right font-medium">{value}</dd>
                </div>
              ))}
            </dl>
            <TemperatureReportFileLink
              loadId={load.id}
              fileName={load.temperatureReportFileName}
              label={t("tempReportFile")}
            />
          </article>

          <article className="rounded-lg bg-card p-4 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-bold">
              <Wallet className="size-4 text-primary" />
              {t("settlement")}
            </h2>
            <p className="text-sm text-muted-foreground">{tc("offlinePayment")}</p>
            {shipperPrice != null ? (
              <p className="mt-3 text-sm">
                <span className="text-muted-foreground">{t("shipperAsking")}: </span>
                <strong className="tabular-nums">{formatMoney(shipperPrice, "EUR", locale)}</strong>
              </p>
            ) : null}
          </article>
        </aside>
      </div>
    </div>
  );
}
