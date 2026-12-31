import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  Route,
  Truck,
  XCircle,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { ApplyButton } from "@/components/loads/apply-button";
import { AssignFleetPanel } from "@/components/loads/assign-fleet-panel";
import { CarrierLoadStatusActions } from "@/components/loads/carrier-load-status-actions";
import { RequestPaymentButton } from "@/components/loads/request-payment-button";
import { DriverLiveMap } from "@/components/location/driver-live-map";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";
import { getCompanyForAdmin, getDriverForUser } from "@/lib/fleet";
import { formatMoney, formatWindow, localeTag } from "@/lib/format";
import { labelIfPresent } from "@/lib/i18n-labels";
import { cargoExtraRows, TemperatureReportFileLink } from "@/components/loads/load-cargo-extra";
import { carrierHasRefrigeratedVehicle } from "@/lib/refrigerated";
import { cn } from "@/lib/utils";

const CARRIER_ROLES = [
  "CARRIER_INDIVIDUAL",
  "CARRIER_COMPANY_ADMIN",
  "CARRIER_DRIVER",
  "SUPER_ADMIN",
] as const;

const OPEN_BOARD_STATUSES = [
  "PUBLISHED",
  "RECEIVING_OFFERS",
  "OFFER_SELECTED",
] as const;

const LOAD_SELECT = {
  id: true,
  reference: true,
  status: true,
  pickupCity: true,
  pickupZip: true,
  pickupCountry: true,
  pickupCompany: true,
  pickupStreet: true,
  pickupContactName: true,
  pickupContactPhone: true,
  pickupWindowStart: true,
  pickupWindowEnd: true,
  deliveryCity: true,
  deliveryZip: true,
  deliveryCountry: true,
  deliveryCompany: true,
  deliveryStreet: true,
  deliveryContactName: true,
  deliveryContactPhone: true,
  deliveryWindowStart: true,
  deliveryWindowEnd: true,
  cargoDescription: true,
  weightKg: true,
  palletCount: true,
  lengthCm: true,
  widthCm: true,
  heightCm: true,
  hazardous: true,
  hazardousDescription: true,
  forkliftRequired: true,
  temperatureControl: true,
  temperatureMode: true,
  refrigerated: true,
  temperatureReportRequired: true,
  deliveryTempC: true,
  temperatureLogs: true,
  temperatureReportFileName: true,
  temperatureReportAt: true,
  requiredVehicleClass: true,
} as const;

export default async function CarrierBidDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c/loads");
  if (!CARRIER_ROLES.includes(user.role as (typeof CARRIER_ROLES)[number])) {
    redirect("/login");
  }

  const { id } = await params;
  const t = await getTranslations("carrier");
  const tc = await getTranslations("common");
  const ts = await getTranslations("status");
  const tt = await getTranslations("time");
  const tv = await getTranslations("vehicle");
  const locale = await getLocale();
  const tag = localeTag(locale);
  const isDriver = user.role === "CARRIER_DRIVER";

  function timeAgo(date: Date) {
    const mins = Math.max(0, Math.round((Date.now() - date.getTime()) / 60_000));
    if (mins < 60) return tt("minutesAgo", { count: mins });
    const hrs = Math.round(mins / 60);
    if (hrs < 48) return tt("hoursAgo", { count: hrs });
    return tt("daysAgo", { count: Math.round(hrs / 24) });
  }

  function statusLabel(status: string) {
    return ts.has(status as "DRAFT") ? ts(status as "DRAFT") : status;
  }

  function vehicleLabel(cls: string) {
    return labelIfPresent(tv, cls, cls);
  }

  function applicantLabel(type: string) {
    if (type === "COMPANY" || type === "CARRIER_COMPANY") return t("applicantCompany");
    if (type === "INDIVIDUAL" || type === "CARRIER_INDIVIDUAL") {
      return t("applicantIndividual");
    }
    if (type === "DRIVER" || type === "CARRIER_DRIVER") return t("applicantDriver");
    return labelIfPresent(tv, type, type);
  }

  const [company, driverRow] = await Promise.all([
    user.role === "CARRIER_COMPANY_ADMIN"
      ? getCompanyForAdmin(user.id)
      : null,
    user.role === "CARRIER_DRIVER" ? getDriverForUser(user.id) : null,
  ]);

  const load = await prisma.load.findUnique({
    where: { id },
    select: {
      ...LOAD_SELECT,
      applications: {
        where: {
          OR: [
            { applicantUserId: user.id },
            ...(company
              ? [{ companyId: company.id, status: "ACCEPTED" as const }]
              : []),
            ...(driverRow ? [{ driverId: driverRow.id }] : []),
          ],
        },
        select: {
          id: true,
          status: true,
          proposedPrice: true,
          currency: true,
          message: true,
          applicantType: true,
          applicantUserId: true,
          createdAt: true,
          updatedAt: true,
          vehicle: {
            select: {
              id: true,
              plateNumber: true,
              label: true,
              vehicleClass: true,
            },
          },
          driver: { select: { id: true, fullName: true, userId: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 1,
      },
    },
  });

  if (!load) notFound();

  const bid = load.applications[0] ?? null;
  const onOpenBoard = (
    OPEN_BOARD_STATUSES as readonly string[]
  ).includes(load.status);

  if (!bid && !onOpenBoard) notFound();
  if (!bid && isDriver) notFound();
  if (!bid && load.refrigerated && !(await carrierHasRefrigeratedVehicle(user))) {
    notFound();
  }

  const ref = load.reference || `TB-${load.id.slice(0, 8).toUpperCase()}`;
  const routeLabel = `${load.pickupCity} → ${load.deliveryCity}`;
  const won = bid?.status === "ACCEPTED";
  const boardHref = isDriver ? "/c/loads" : "/c";
  const listHref = "/c/loads";

  const cargoRows: [string, string][] = [
    [t("commodity"), load.cargoDescription],
    [t("grossWeight"), `${load.weightKg.toLocaleString(tag)} ${tc("kg")}`],
    [t("pallets"), load.palletCount != null ? `${load.palletCount}` : "—"],
    [t("vehicleClass"), vehicleLabel(load.requiredVehicleClass)],
    [t("hazardousAdr"), load.hazardous ? tc("yes") : tc("no")],
    ...cargoExtraRows(load, {
      dimensions: t("dimensions"),
      dangerousGoods: t("dangerousGoodsWhat"),
      forklift: t("forkliftRequired"),
      refrigerated: t("refrigeratedCargo"),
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
    }),
  ];

  if (!bid) {
    return (
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <nav className="mb-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
              <Link href={boardHref} className="hover:underline">
                {t("boardTitle")}
              </Link>
              <span>›</span>
              <span className="font-mono font-semibold text-foreground">{ref}</span>
            </nav>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-mono text-2xl font-bold tracking-tight">
                {ref}
              </h1>
              <span className="rounded border border-border bg-card px-2 py-0.5 text-xs text-muted-foreground">
                {statusLabel(load.status)}
              </span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              {load.pickupCity} ({load.pickupCountry}) → {load.deliveryCity} (
              {load.deliveryCountry}) · {load.weightKg.toLocaleString(tag)}{" "}
              {tc("kg")}
            </p>
          </div>
          <Link
            href={boardHref}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-semibold text-muted-foreground shadow-sm transition-colors hover:bg-surface-low"
          >
            <ArrowLeft className="size-4" />
            {t("backToBoard")}
          </Link>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-lg border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                <Truck className="size-4 text-primary" />
                <h2 className="text-xs font-bold tracking-wider uppercase">
                  {t("sendOfferTitle")}
                </h2>
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                {t("sendOfferBody", { route: routeLabel })}
              </p>
              <div className="mt-4">
                <ApplyButton
                  loadId={load.id}
                  defaultPrice={null}
                  routeLabel={routeLabel}
                  loadRef={ref}
                  bidderKind="carrier"
                  refrigerated={load.refrigerated}
                />
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            <div className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <div className="flex items-center gap-2">
                  <Route className="size-4 text-primary" />
                  <h3 className="text-xs font-bold tracking-wider uppercase">
                    {t("route")}
                  </h3>
                </div>
                <span className="rounded border border-border bg-success-container/40 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                  {load.pickupCountry} → {load.deliveryCountry}
                </span>
              </div>
              <div className="space-y-4 rounded-lg border border-success-container/30 bg-surface p-4">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success text-xs font-bold text-white">
                    A
                  </span>
                  <div className="min-w-0 flex-grow">
                    <span className="text-xs font-bold">
                      {load.pickupCountry}-{load.pickupZip} {load.pickupCity}
                    </span>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t("addressAfterAward")}
                    </p>
                    <p className="mt-1 font-mono text-[11px]">
                      {t("pickupAt", {
                        when: formatWindow(
                          load.pickupWindowStart,
                          load.pickupWindowEnd,
                          locale,
                        ),
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 pl-3">
                  <div className="ml-2.5 h-6 w-0.5 bg-outline" />
                  <MapPin className="size-3.5 text-muted-foreground" />
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {t("route")}
                  </span>
                </div>
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive text-xs font-bold text-white">
                    B
                  </span>
                  <div className="min-w-0 flex-grow">
                    <span className="text-xs font-bold">
                      {load.deliveryCountry}-{load.deliveryZip}{" "}
                      {load.deliveryCity}
                    </span>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t("addressAfterAward")}
                    </p>
                    <p className="mt-1 font-mono text-[11px]">
                      {t("deliveryAt", {
                        when: formatWindow(
                          load.deliveryWindowStart,
                          load.deliveryWindowEnd,
                          locale,
                        ),
                      })}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm">
              <div className="flex items-center gap-2 border-b border-border pb-3">
                <Package className="size-4 text-primary" />
                <h3 className="text-xs font-bold tracking-wider uppercase">
                  {t("cargoVehicle")}
                </h3>
              </div>
              <div className="space-y-2 text-xs text-muted-foreground">
                {cargoRows.map(([label, value], index) => (
                  <div
                    key={`${index}-${label}`}
                    className="flex items-center justify-between gap-3 border-b border-surface-low py-1 last:border-0"
                  >
                    <span>{label}</span>
                    <strong className="max-w-[60%] text-right text-foreground">
                      {value}
                    </strong>
                  </div>
                ))}
              </div>
              <TemperatureReportFileLink
                loadId={load.id}
                fileName={load.temperatureReportFileName}
                label={t("tempReportFile")}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const pending = bid.status === "PENDING";
  const rejected = bid.status === "REJECTED";
  const bidPrice = Number(bid.proposedPrice);
  const trackerUserId = bid.driver?.userId || bid.applicantUserId;
  const showLiveMap =
    Boolean(won) &&
    ["ASSIGNED", "IN_TRANSIT", "DELIVERED"].includes(load.status) &&
    Boolean(trackerUserId);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <nav className="mb-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {isDriver ? null : (
              <>
                <Link href="/c" className="hover:underline">
                  {t("boardTitle")}
                </Link>
                <span>›</span>
              </>
            )}
            <Link href={listHref} className="hover:underline">
              {isDriver ? t("jobsTitle") : t("offersTitle")}
            </Link>
            <span>›</span>
            <span className="font-mono font-semibold text-foreground">{ref}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold tracking-tight">
              {ref}
            </h1>
            {won ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success-container/60 px-2.5 py-0.5 text-xs font-bold text-success">
                <CheckCircle2 className="size-3.5" />
                {t("assignedBadge")}
              </span>
            ) : null}
            {pending ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container/40 px-2.5 py-0.5 text-xs font-bold text-on-primary-container">
                <Clock className="size-3.5" />
                {t("waitingBadge")}
              </span>
            ) : null}
            {rejected ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-high px-2.5 py-0.5 text-xs font-bold text-muted-foreground">
                <XCircle className="size-3.5" />
                {t("notSelectedBadge")}
              </span>
            ) : null}
            <span className="rounded border border-border bg-card px-2 py-0.5 text-xs text-muted-foreground">
              {t("loadStatus", { status: statusLabel(load.status) })}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {load.pickupCity} ({load.pickupCountry}) → {load.deliveryCity} (
            {load.deliveryCountry}) · {load.weightKg.toLocaleString(tag)} {tc("kg")}
          </p>
        </div>

        <Link
          href={listHref}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-semibold text-muted-foreground shadow-sm transition-colors hover:bg-surface-low"
        >
          <ArrowLeft className="size-4" />
          {isDriver ? t("backToJobs") : t("backToOffers")}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-border bg-card p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("yourOffer")}
          </p>
          <p className="mt-0.5 font-mono text-2xl font-bold">
            {formatMoney(bidPrice, bid.currency, locale)}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("offerStatus")}
          </p>
          <p className="mt-0.5 text-lg font-bold">{statusLabel(bid.status)}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {won
              ? t("assignedAgo", { ago: timeAgo(bid.updatedAt) })
              : t("submittedAgo", { ago: timeAgo(bid.createdAt) })}
          </p>
        </div>
        <div className="rounded-lg border border-border bg-card p-3.5 shadow-sm">
          <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("shipper")}
          </p>
          <p className="mt-0.5 text-lg font-bold">{t("private")}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">
            {won ? t("contactsAfterAssign") : t("identityAfterAssign")}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div
            className={cn(
              "rounded-lg border bg-card p-5 shadow-sm",
              won && "border-2 border-success",
              pending && "border-border",
              rejected && "border-border opacity-90",
            )}
          >
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Truck className="size-4 text-primary" />
              <h2 className="text-xs font-bold tracking-wider uppercase">
                {t("yourQuotation")}
              </h2>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded border border-border bg-surface p-3">
                <p className="text-[10px] text-muted-foreground">{t("yourOffer")}</p>
                <p className="font-mono text-xl font-bold">
                  {formatMoney(bidPrice, bid.currency, locale)}
                </p>
              </div>
              <div className="rounded border border-border bg-surface p-3">
                <p className="text-[10px] text-muted-foreground">{t("applicantType")}</p>
                <p className="font-semibold">{applicantLabel(bid.applicantType)}</p>
              </div>
              <div className="rounded border border-border bg-surface p-3">
                <p className="text-[10px] text-muted-foreground">{t("vehicle")}</p>
                <p className="font-semibold">
                  {bid.vehicle
                    ? bid.vehicle.label || vehicleLabel(bid.vehicle.vehicleClass)
                    : vehicleLabel(load.requiredVehicleClass)}
                </p>
                {bid.vehicle?.plateNumber ? (
                  <p className="font-mono text-[10px] text-muted-foreground">
                    {t("plate", { plate: bid.vehicle.plateNumber })}
                  </p>
                ) : null}
              </div>
              <div className="rounded border border-border bg-surface p-3">
                <p className="text-[10px] text-muted-foreground">{t("driver")}</p>
                <p className="font-semibold">
                  {bid.driver?.fullName || t("assignLater")}
                </p>
              </div>
            </div>

            {bid.message ? (
              <p className="mt-4 rounded border border-border bg-surface-low p-3 text-sm text-muted-foreground">
                {t("yourNote", { note: bid.message })}
              </p>
            ) : null}

            {won ? (
              <div className="mt-4 space-y-3">
                {load.status === "ASSIGNED" ||
                load.status === "OFFER_SELECTED" ? (
                  <div className="flex items-center justify-center gap-1.5 rounded-md bg-success-container/50 py-2.5 text-xs font-bold text-success">
                    <CheckCircle2 className="size-4" />
                    {t("assignedPickupHint")}
                  </div>
                ) : null}
                {user.role === "CARRIER_COMPANY_ADMIN" ? (
                  <AssignFleetPanel
                    loadId={load.id}
                    initialVehicleId={bid.vehicle?.id}
                    initialDriverId={bid.driver?.id}
                    refrigerated={load.refrigerated}
                  />
                ) : null}
                {showLiveMap && trackerUserId ? (
                  <DriverLiveMap
                    userId={trackerUserId}
                    loadId={load.id}
                    label={bid.driver?.fullName}
                  />
                ) : null}
                <CarrierLoadStatusActions
                  loadId={load.id}
                  loadStatus={load.status}
                  bidAccepted
                  refrigerated={load.refrigerated}
                  temperatureReportRequired={load.temperatureReportRequired}
                  temperatureReportAt={load.temperatureReportAt}
                />
                <RequestPaymentButton
                  loadId={load.id}
                  loadStatus={load.status}
                />
              </div>
            ) : pending ? (
              <div className="mt-4 rounded-md bg-surface-low py-2.5 text-center text-xs font-semibold text-muted-foreground">
                {t("waitingTb")}
              </div>
            ) : (
              <div className="mt-4 rounded-md bg-surface-low py-2.5 text-center text-xs font-semibold text-muted-foreground">
                {t("anotherCarrier")}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Route className="size-4 text-primary" />
                <h3 className="text-xs font-bold tracking-wider uppercase">
                  {t("route")}
                </h3>
              </div>
              <span className="rounded border border-border bg-success-container/40 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                {load.pickupCountry} → {load.deliveryCountry}
              </span>
            </div>

            <div className="space-y-4 rounded-lg border border-success-container/30 bg-surface p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-success text-xs font-bold text-white">
                  A
                </span>
                <div className="min-w-0 flex-grow">
                  <span className="text-xs font-bold">
                    {load.pickupCountry}-{load.pickupZip} {load.pickupCity}
                  </span>
                  {won ? (
                    <>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {load.pickupCompany || load.pickupStreet}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {load.pickupStreet}
                        {load.pickupContactName
                          ? ` · ${load.pickupContactName}`
                          : ""}
                        {load.pickupContactPhone
                          ? ` · ${load.pickupContactPhone}`
                          : ""}
                      </p>
                    </>
                  ) : (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t("addressAfterAward")}
                    </p>
                  )}
                  <p className="mt-1 font-mono text-[11px]">
                    {t("pickupAt", {
                      when: formatWindow(
                        load.pickupWindowStart,
                        load.pickupWindowEnd,
                        locale,
                      ),
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pl-3">
                <div className="ml-2.5 h-6 w-0.5 bg-outline" />
                <MapPin className="size-3.5 text-muted-foreground" />
                <span className="font-mono text-[11px] text-muted-foreground">
                  {t("route")}
                </span>
              </div>

              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive text-xs font-bold text-white">
                  B
                </span>
                <div className="min-w-0 flex-grow">
                  <span className="text-xs font-bold">
                    {load.deliveryCountry}-{load.deliveryZip}{" "}
                    {load.deliveryCity}
                  </span>
                  {won ? (
                    <>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {load.deliveryCompany || load.deliveryStreet}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        {load.deliveryStreet}
                        {load.deliveryContactName
                          ? ` · ${load.deliveryContactName}`
                          : ""}
                        {load.deliveryContactPhone
                          ? ` · ${load.deliveryContactPhone}`
                          : ""}
                      </p>
                    </>
                  ) : (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {t("addressAfterAward")}
                    </p>
                  )}
                  <p className="mt-1 font-mono text-[11px]">
                    {t("deliveryAt", {
                      when: formatWindow(
                        load.deliveryWindowStart,
                        load.deliveryWindowEnd,
                        locale,
                      ),
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center gap-2 border-b border-border pb-3">
              <Package className="size-4 text-primary" />
              <h3 className="text-xs font-bold tracking-wider uppercase">
                {t("cargoVehicle")}
              </h3>
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              {cargoRows.map(([label, value], index) => (
                <div
                  key={`${index}-${label}`}
                  className="flex items-center justify-between gap-3 border-b border-surface-low py-1 last:border-0"
                >
                  <span>{label}</span>
                  <strong className="max-w-[60%] text-right text-foreground">
                    {value}
                  </strong>
                </div>
              ))}
            </div>
            <TemperatureReportFileLink
              loadId={load.id}
              fileName={load.temperatureReportFileName}
              label={t("tempReportFile")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
