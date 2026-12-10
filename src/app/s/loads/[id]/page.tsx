import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Headset,
  MapPin,
  Package,
  Pencil,
  Route,
  ShieldCheck,
  Timer,
  Truck,
} from "lucide-react";
import { DriverLiveMap } from "@/components/location/driver-live-map";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { formatMoney, formatStatus, formatWindow } from "@/lib/format";

function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "C"
  );
}

export default async function ShipperLoadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  const { id } = await params;

  const load = await prisma.load.findUnique({
    where: { id },
    include: {
      escrow: true,
      applications: {
        where: { status: "ACCEPTED" },
        take: 1,
        select: {
          id: true,
          status: true,
          applicantType: true,
          applicantUserId: true,
          applicant: {
            select: { name: true },
          },
          vehicle: {
            select: {
              plateNumber: true,
              label: true,
              vehicleClass: true,
            },
          },
          driver: { select: { fullName: true, userId: true } },
        },
      },
    },
  });

  if (!load || (load.shipperId !== user.id && user.role !== "SUPER_ADMIN")) {
    notFound();
  }

  const ref = load.reference || `TB-${load.id.slice(0, 8).toUpperCase()}`;
  const accepted = load.applications[0] ?? null;
  const trackerUserId =
    accepted?.driver?.userId || accepted?.applicantUserId || null;
  const showLiveMap =
    Boolean(trackerUserId) &&
    ["ASSIGNED", "IN_TRANSIT", "DELIVERED"].includes(load.status);
  const target = load.suggestedBudgetEur
    ? Number(load.suggestedBudgetEur)
    : null;
  const isPendingAdmin = load.status === "PENDING_ADMIN";
  const isOpen =
    load.status === "PUBLISHED" ||
    load.status === "RECEIVING_OFFERS" ||
    load.status === "DRAFT" ||
    isPendingAdmin;
  const awardedName = accepted?.applicant.name?.trim() || null;
  const vehicleLabel = accepted?.vehicle
    ? accepted.vehicle.label ||
      formatStatus(accepted.vehicle.vehicleClass)
    : formatStatus(load.requiredVehicleClass);

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 py-6 md:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <nav className="mb-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            <Link href="/s" className="hover:underline">
              Operations Center
            </Link>
            <span>›</span>
            <Link href="/s/loads" className="hover:underline">
              My Loads
            </Link>
            <span>›</span>
            <span className="font-mono font-semibold text-foreground">{ref}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-2xl font-bold tracking-tight">
              {ref}
            </h1>
            <span className="rounded-full border border-border bg-surface-low px-2.5 py-0.5 text-xs font-bold">
              {formatStatus(load.status)}
            </span>
            <span className="rounded border border-border bg-card px-2 py-0.5 font-mono text-xs text-muted-foreground">
              {formatStatus(load.requiredVehicleClass)}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {load.pickupCity} ({load.pickupCountry}) to {load.deliveryCity} (
            {load.deliveryCountry}) • Platform-mediated •{" "}
            {load.weightKg.toLocaleString("de-DE")} kg
            {isPendingAdmin ? " • Awaiting admin publish" : ""}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/s/loads"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-semibold text-muted-foreground shadow-sm transition-colors hover:bg-surface-low"
          >
            <ArrowLeft className="size-4" />
            Back to My Loads
          </Link>
          <Link
            href="/s/loads/new"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 py-2 text-xs font-semibold shadow-sm transition-colors hover:bg-surface-low"
          >
            <Pencil className="size-4 text-muted-foreground" />
            New Similar
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3.5 shadow-sm">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Pickup Window
            </p>
            <div className="mt-0.5">
              <span className="font-mono text-sm font-bold text-primary">
                {formatWindow(load.pickupWindowStart, load.pickupWindowEnd)}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] font-medium text-muted-foreground">
              Platform admin awards the carrier
            </p>
          </div>
          <div className="flex size-9 items-center justify-center rounded border border-border bg-surface-low text-primary">
            <Timer className="size-4" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-card p-3.5 shadow-sm">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
              Your target price
            </p>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="font-mono text-xl font-bold">
                {target != null ? formatMoney(target) : "—"}
              </span>
              <span className="text-[10px] font-semibold text-muted-foreground">
                Hidden from carriers
              </span>
            </div>
            <p className="mt-0.5 text-[10px] text-muted-foreground">
              Admin settles offline after award
            </p>
          </div>
          <div className="flex size-9 items-center justify-center rounded border border-border bg-surface-low text-muted-foreground">
            <Package className="size-4" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-surface-low p-3.5">
          <div>
            <p className="text-[11px] font-semibold tracking-wider uppercase">
              Awarded carrier
            </p>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span className="text-xl font-bold">
                {awardedName || "—"}
              </span>
              <span className="text-[10px] font-semibold text-success">
                {accepted ? "Awarded" : "Pending"}
              </span>
            </div>
            <p className="text-[10px] text-muted-foreground">
              Carrier rate stays with platform admin
            </p>
          </div>
          <span className="rounded border border-border bg-card px-2 py-1 text-xs font-bold text-success">
            {accepted ? "AWARDED" : formatStatus(load.status)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {accepted ? (
            <article className="relative overflow-hidden rounded-lg border-2 border-success bg-card p-5 shadow-sm">
              <div className="absolute top-0 right-0 rounded-bl bg-success px-3 py-0.5 text-[10px] font-bold tracking-wider text-white uppercase">
                Awarded
              </div>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded bg-primary text-sm font-bold text-primary-foreground">
                      {initials(awardedName || "C")}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-bold">
                          {awardedName || "Verified carrier"}
                        </h2>
                        <span className="rounded border border-border bg-success-container/40 px-1.5 text-[10px] font-bold text-success">
                          ✓ VERIFIED
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatStatus(accepted.applicantType)} · awarded by
                        platform
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 rounded border border-success-container/40 bg-surface p-2.5 text-xs">
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Vehicle
                      </span>
                      <span className="font-semibold">{vehicleLabel}</span>
                      {accepted.vehicle?.plateNumber ? (
                        <span className="block font-mono text-[10px] text-muted-foreground">
                          Plate: {accepted.vehicle.plateNumber}
                        </span>
                      ) : null}
                    </div>
                    <div>
                      <span className="block text-[10px] text-muted-foreground">
                        Driver
                      </span>
                      <span className="font-semibold">
                        {accepted.driver?.fullName || "Fleet assignment TBD"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col sm:w-48 sm:text-right">
                  <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                    Your target
                  </p>
                  <span className="font-mono text-2xl font-bold">
                    {target != null ? formatMoney(target) : "—"}
                  </span>
                  <div className="mt-3 flex items-center justify-center gap-1.5 rounded-md bg-success-container/50 py-2.5 text-xs font-bold text-success">
                    <CheckCircle2 className="size-4" />
                    Contract awarded
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <div className="rounded-lg border border-border bg-card px-6 py-10 text-center shadow-sm">
              <div className="mx-auto mb-3 flex size-10 items-center justify-center rounded-full bg-surface-low text-primary">
                <Truck className="size-5" />
              </div>
              <p className="text-sm font-semibold">
                {isOpen
                  ? "Awaiting platform award"
                  : "No carrier awarded yet"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                You can track this load here. Carrier bids are reviewed by Take
                & Bring admin — the awarded carrier appears once selected.
              </p>
            </div>
          )}

          {showLiveMap && trackerUserId ? (
            <DriverLiveMap
              userId={trackerUserId}
              loadId={load.id}
              label={accepted?.driver?.fullName || awardedName || "Carrier"}
            />
          ) : null}
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Route className="size-4 text-primary" />
                <h3 className="text-xs font-bold tracking-wider uppercase">
                  Route & Waypoint Corridor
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
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">
                      {load.pickupCountry}-{load.pickupZip} {load.pickupCity}
                    </span>
                    <span className="rounded border border-border bg-card px-1.5 font-mono text-[10px] font-bold text-muted-foreground">
                      {load.pickupCountry}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {load.pickupCompany || load.pickupStreet}
                  </p>
                  <div className="mt-1 font-mono text-[11px]">
                    Pickup:{" "}
                    <strong>
                      {formatWindow(
                        load.pickupWindowStart,
                        load.pickupWindowEnd,
                      )}
                    </strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 pl-3">
                <div className="ml-2.5 h-6 w-0.5 bg-outline" />
                <MapPin className="size-3.5 text-muted-foreground" />
                <span className="font-mono text-[11px] text-muted-foreground">
                  Spot corridor transit
                </span>
              </div>

              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive text-xs font-bold text-white">
                  B
                </span>
                <div className="min-w-0 flex-grow">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold">
                      {load.deliveryCountry}-{load.deliveryZip}{" "}
                      {load.deliveryCity}
                    </span>
                    <span className="rounded border border-border bg-card px-1.5 font-mono text-[10px] font-bold text-muted-foreground">
                      {load.deliveryCountry}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {load.deliveryCompany || load.deliveryStreet}
                  </p>
                  <div className="mt-1 font-mono text-[11px]">
                    Delivery:{" "}
                    <strong>
                      {formatWindow(
                        load.deliveryWindowStart,
                        load.deliveryWindowEnd,
                      )}
                    </strong>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 rounded-lg border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div className="flex items-center gap-2">
                <Package className="size-4 text-primary" />
                <h3 className="text-xs font-bold tracking-wider uppercase">
                  Cargo & Vehicle Specifications
                </h3>
              </div>
              <span className="rounded border border-border bg-success-container/40 px-2 py-0.5 text-[10px] font-bold text-success">
                CMR COMPLIANT
              </span>
            </div>
            <div className="space-y-2 text-xs text-muted-foreground">
              {[
                ["Commodity", load.cargoDescription],
                [
                  "Gross Weight",
                  `${load.weightKg.toLocaleString("de-DE")} kg`,
                ],
                [
                  "Pallets",
                  load.palletCount != null
                    ? `${load.palletCount} units`
                    : "—",
                ],
                ["Vehicle class", formatStatus(load.requiredVehicleClass)],
                [
                  "Hazardous (ADR)",
                  load.hazardous ? "Yes" : "None (standard freight)",
                ],
                [
                  "Temperature",
                  load.temperatureControl ? "Controlled" : "Ambient",
                ],
                [
                  "Target budget",
                  target != null ? formatMoney(target) : "—",
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-3 border-b border-surface-low py-1 last:border-0"
                >
                  <span>{label}:</span>
                  <strong className="max-w-[60%] text-right text-foreground">
                    {value}
                  </strong>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-lg border border-border bg-card p-4 text-sm shadow-sm">
            <p className="font-bold">Settlement</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Online escrow/Stripe is paused. Platform admin handles collection
              and carrier payout offline after award. Carrier bid amounts are
              not shown on the shipper side.
            </p>
            {target != null ? (
              <p className="mt-2 text-xs font-semibold">
                Your target: {formatMoney(target)}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between rounded-lg border border-success-container/40 bg-surface p-4 text-xs">
            <div>
              <p className="font-bold">Frankfurt Dispatch Compliance Desk</p>
              <p className="font-mono text-[11px] text-muted-foreground">
                Hotline: +49 40 8221 490
              </p>
            </div>
            <a
              href="tel:+49408221490"
              className="inline-flex items-center gap-1 rounded border border-border bg-card px-3 py-1.5 text-xs font-bold transition-colors hover:bg-surface-low"
            >
              <Headset className="size-3.5" />
              Call Desk
            </a>
          </div>

          <div className="flex items-center gap-2 rounded-lg bg-surface-low px-3 py-2 text-[11px] text-muted-foreground">
            <ShieldCheck className="size-4 text-success" />
            You see your target rate and the awarded carrier. Carrier offer
            amounts stay with platform admin.
          </div>
        </div>
      </div>
    </div>
  );
}
