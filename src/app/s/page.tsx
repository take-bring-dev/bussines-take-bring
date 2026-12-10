import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Headset,
  Lock,
  Navigation,
  PlusCircle,
  Radio,
  Ruler,
  Search,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { formatMoney, formatStatus } from "@/lib/format";
import { cn } from "@/lib/utils";

const OPEN_STATUSES = ["PUBLISHED", "RECEIVING_OFFERS", "DRAFT", "PENDING_ADMIN"] as const;
const ACTIVE_BOARD = [
  "PUBLISHED",
  "RECEIVING_OFFERS",
  "ASSIGNED",
  "IN_TRANSIT",
] as const;

function timeAgo(date: Date) {
  const mins = Math.max(0, Math.round((Date.now() - date.getTime()) / 60_000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 48) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

function formatPickup(date: Date) {
  return date.toLocaleString("de-DE", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function statusChip(status: string) {
  if (status === "IN_TRANSIT") {
    return {
      label: "IN TRANSIT (GPS LIVE)",
      className: "bg-success-container/60 text-success",
      pulse: true,
      tone: "success" as const,
    };
  }
  if (status === "ASSIGNED") {
    return {
      label: "CARRIER ASSIGNED",
      className: "bg-surface-high text-muted-foreground",
      pulse: false,
      tone: "muted" as const,
    };
  }
  if (status === "PUBLISHED" || status === "RECEIVING_OFFERS") {
    return {
      label: "ON MARKET · ADMIN REVIEWING",
      className: "bg-surface-container text-primary",
      pulse: true,
      tone: "live" as const,
    };
  }
  return {
    label: formatStatus(status).toUpperCase(),
    className: "bg-surface-container text-muted-foreground",
    pulse: false,
    tone: "muted" as const,
  };
}

export default async function ShipperHomePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/s");
  if (user.role !== "SHIPPER" && user.role !== "SUPER_ADMIN") redirect("/login");

  const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [profile, openLoads, awarded30d, loads, recentAwards] =
    await Promise.all([
      prisma.shipperProfile.findUnique({ where: { userId: user.id } }),
      prisma.load.count({
        where: {
          shipperId: user.id,
          status: { in: [...OPEN_STATUSES] },
        },
      }),
      prisma.load.count({
        where: {
          shipperId: user.id,
          status: { in: ["ASSIGNED", "IN_TRANSIT", "DELIVERED"] },
          assignedAt: { gte: since30d },
        },
      }),
      prisma.load.findMany({
        where: {
          shipperId: user.id,
          status: { in: [...ACTIVE_BOARD] },
        },
        orderBy: { createdAt: "desc" },
        take: 7,
        include: {
          applications: {
            where: { status: "ACCEPTED" },
            take: 1,
            select: {
              applicant: { select: { name: true } },
            },
          },
        },
      }),
      prisma.loadApplication.findMany({
        where: {
          status: "ACCEPTED",
          load: { shipperId: user.id },
        },
        orderBy: { updatedAt: "desc" },
        take: 6,
        select: {
          id: true,
          updatedAt: true,
          applicant: { select: { name: true } },
          load: { select: { id: true, reference: true, status: true } },
        },
      }),
    ]);

  const onMarket = loads.filter((l) =>
    ["PUBLISHED", "RECEIVING_OFFERS"].includes(l.status),
  ).length;
  const assignedCount = loads.filter((l) => l.status === "ASSIGNED").length;
  const inTransitCount = loads.filter((l) => l.status === "IN_TRANSIT").length;

  const hq = profile?.billingCity
    ? `${profile.billingCity} HQ`
    : "EU Shipper";
  const companyLabel =
    profile?.companyName?.trim() || user.name || "Your company";

  const shown = loads.slice(0, 4);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col px-4 py-4 md:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-primary uppercase">
            <span className="size-2 rounded-full bg-primary-container" />
            <span>Operations Control Center • EU Corridor System</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
            Shipper overview
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            Track the loads you create and the carriers awarded by platform
            admin.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg bg-surface-container px-2 py-1.5 text-[11px] font-medium text-muted-foreground shadow-sm">
            <ShieldCheck className="size-[18px] text-success" />
            <span>
              KYC Verified: {companyLabel} • {hq}
            </span>
          </div>
          <Link
            href="/s/loads/new"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary-container px-3 text-sm font-semibold text-on-primary-container shadow-sm transition-all hover:bg-brand-light"
          >
            <PlusCircle className="size-5" />
            + Publish Spot Load
          </Link>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between rounded-lg bg-card p-4 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-semibold tracking-wider uppercase">
              Open loads on market
            </span>
            <span className="flex items-center gap-1 rounded-lg bg-surface-container px-2 py-0.5 text-[11px] text-primary">
              <span className="size-2 animate-pulse rounded-full bg-primary-container" />
              LIVE
            </span>
          </div>
          <div className="my-1.5">
            <span className="text-4xl font-semibold tracking-tight tabular-nums md:text-5xl">
              {openLoads}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1.5 text-muted-foreground">
            <span className="text-xs">Awaiting admin award</span>
            <Truck className="size-[18px] text-primary" />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-card p-4 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-semibold tracking-wider uppercase">
              On market
            </span>
            <span className="rounded-lg bg-surface-container px-2 py-0.5 text-[11px]">
              Live board
            </span>
          </div>
          <div className="my-1.5">
            <span className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
              {onMarket} Active tenders
            </span>
          </div>
          <div className="flex items-center justify-between pt-1.5 text-muted-foreground">
            <span className="text-xs">Visible to verified carriers</span>
            <Radio className="size-[18px] text-primary" />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-card p-4 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-semibold tracking-wider uppercase">
              Awarded (30D)
            </span>
            <span className="flex items-center gap-1 text-[11px] font-medium text-success">
              100% CMR
            </span>
          </div>
          <div className="my-1.5">
            <span className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
              {awarded30d} Shipments
            </span>
          </div>
          <div className="flex items-center justify-between pt-1.5 text-muted-foreground">
            <span className="text-xs">Platform-mediated awards</span>
            <Wallet className="size-[18px] text-primary" />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-card p-4 shadow-sm">
          <div className="mb-1.5 flex items-center justify-between text-muted-foreground">
            <span className="text-[11px] font-semibold tracking-wider uppercase">
              In transit now
            </span>
            <span className="rounded-lg bg-surface-container px-2 py-0.5 text-[11px] font-medium text-primary">
              GPS
            </span>
          </div>
          <div className="my-1.5">
            <span className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
              {inTransitCount}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1.5 text-muted-foreground">
            <span className="truncate text-xs">
              {assignedCount} assigned · awaiting pickup
            </span>
            <Navigation className="size-[18px] text-primary" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <div className="flex flex-col items-stretch justify-between gap-2 rounded-lg bg-surface-low p-2 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="absolute top-1/2 left-3 size-[18px] -translate-y-1/2 text-muted-foreground" />
              <input
                readOnly
                className="h-10 w-full rounded-lg bg-card pr-3 pl-9 text-sm shadow-sm placeholder:text-muted-foreground focus:outline-none"
                placeholder="Search REF, city, trailer type..."
                aria-label="Search loads"
              />
            </div>
            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <span className="text-[11px] tracking-wider text-muted-foreground uppercase whitespace-nowrap">
                Sort:
              </span>
              <span className="inline-flex h-10 items-center gap-1 rounded-lg bg-card px-2 text-xs font-medium shadow-sm">
                Latest activity
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-muted-foreground">
            {[
              { label: "All loads", count: loads.length, active: true },
              { label: "On market", count: onMarket, active: false },
              { label: "Assigned", count: assignedCount, active: false },
              { label: "In Transit", count: inTransitCount, active: false },
            ].map((chip) => (
              <span
                key={chip.label}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1 rounded-lg px-3 py-1 text-xs",
                  chip.active
                    ? "bg-primary-container font-semibold text-on-primary-container shadow-sm"
                    : "bg-surface-container font-medium text-foreground",
                )}
              >
                {chip.label}
                <span
                  className={cn(
                    "rounded-lg px-1.5 py-0.5",
                    chip.active ? "bg-card text-foreground" : "bg-card",
                  )}
                >
                  {chip.count}
                </span>
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            {!shown.length ? (
              <div className="rounded-lg bg-card p-8 text-center shadow-sm">
                <p className="text-sm font-semibold">No active spot shipments</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Publish a load — platform admin will award a carrier.
                </p>
                <Link
                  href="/s/loads/new"
                  className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary-container px-4 text-sm font-semibold text-on-primary-container"
                >
                  <PlusCircle className="size-4" />
                  Publish Spot Load
                </Link>
              </div>
            ) : null}

            {shown.map((load) => {
              const ref =
                load.reference || `TB-${load.id.slice(0, 8).toUpperCase()}`;
              const chip = statusChip(load.status);
              const accepted = load.applications[0] ?? null;
              const isLive =
                load.status === "RECEIVING_OFFERS" ||
                load.status === "PUBLISHED";
              const isAssigned = load.status === "ASSIGNED";
              const isTransit = load.status === "IN_TRANSIT";
              const carrierName = accepted?.applicant.name?.trim() || null;

              return (
                <div
                  key={load.id}
                  className="relative rounded-lg bg-card p-4 shadow-sm transition-shadow hover:shadow-md"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-1.5 pb-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-lg bg-surface-high px-2 py-0.5 text-xs font-semibold">
                        {ref}
                      </span>
                      <span
                        className="text-xs text-muted-foreground"
                        suppressHydrationWarning
                      >
                        • Created {timeAgo(load.createdAt)} •{" "}
                        {formatStatus(load.requiredVehicleClass)}
                        {load.palletCount
                          ? ` • ${load.palletCount} pallets`
                          : ""}
                      </span>
                    </div>
                    <div
                      className={cn(
                        "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold",
                        chip.className,
                      )}
                    >
                      <span
                        className={cn(
                          "size-2 rounded-full",
                          chip.tone === "success" && "bg-success",
                          chip.tone === "live" && "bg-primary-container",
                          chip.tone === "muted" && "bg-outline",
                          chip.pulse && "animate-pulse",
                        )}
                      />
                      {chip.label}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 items-center gap-4 py-1.5 md:grid-cols-12">
                    <div className="flex flex-col gap-1.5 md:col-span-8">
                      <div className="flex items-center gap-2">
                        <div className="flex flex-col items-center">
                          <span
                            className={cn(
                              "size-3 rounded-full",
                              isTransit
                                ? "bg-success"
                                : "bg-card ring-2 ring-primary",
                              isAssigned && "ring-outline",
                            )}
                          />
                          <div
                            className={cn(
                              "h-6 w-0.5",
                              isTransit ? "bg-success" : "bg-outline",
                            )}
                          />
                          <span
                            className={cn(
                              "size-3 rounded-full",
                              isAssigned
                                ? "bg-success"
                                : "bg-primary-container",
                            )}
                          />
                        </div>
                        <div className="flex h-full flex-col justify-between py-0.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-semibold">
                              {load.pickupCountry}-{load.pickupZip}{" "}
                              {load.pickupCity}
                            </span>
                            {load.pickupCompany ? (
                              <span className="text-xs text-muted-foreground">
                                ({load.pickupCompany})
                              </span>
                            ) : null}
                          </div>
                          <div className="mt-2 flex flex-wrap items-center gap-1.5">
                            <span className="text-sm font-semibold">
                              {load.deliveryCountry}-{load.deliveryZip}{" "}
                              {load.deliveryCity}
                            </span>
                            {load.deliveryCompany ? (
                              <span className="text-xs text-muted-foreground">
                                ({load.deliveryCompany})
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>

                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-surface-low px-2 py-1.5 text-xs text-muted-foreground">
                        {isLive ? (
                          <>
                            <span className="flex items-center gap-1 font-medium text-foreground">
                              <Ruler className="size-4 text-primary" />
                              {load.weightKg.toLocaleString("de-DE")} kg •{" "}
                              {load.cargoDescription.slice(0, 40)}
                              {load.cargoDescription.length > 40 ? "…" : ""}
                            </span>
                            <span>•</span>
                            <span className="font-medium text-foreground">
                              Pickup: {formatPickup(load.pickupWindowStart)}
                            </span>
                          </>
                        ) : null}
                        {isAssigned || isTransit ? (
                          <>
                            <span className="font-medium text-foreground">
                              Awarded
                              {carrierName ? `: ${carrierName}` : ""}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-0.5 font-semibold text-success">
                              Settle offline
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-center pl-2 text-right md:col-span-4">
                      {isLive ? (
                        <>
                          <div className="text-[11px] tracking-wider text-muted-foreground uppercase">
                            Your target
                          </div>
                          <div className="text-xl font-semibold tracking-tight md:text-2xl">
                            {load.suggestedBudgetEur
                              ? formatMoney(load.suggestedBudgetEur)
                              : "—"}
                          </div>
                          <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">
                            Admin awards the carrier
                          </div>
                          <Link
                            href={`/s/loads/${load.id}`}
                            className="mt-1 inline-flex h-9 items-center gap-1 rounded-lg bg-primary-container px-3 text-xs font-semibold text-on-primary-container shadow-sm transition-all hover:bg-brand-light"
                          >
                            View load
                            <ArrowRight className="size-4" />
                          </Link>
                        </>
                      ) : null}

                      {isAssigned || isTransit ? (
                        <>
                          <div className="text-[11px] tracking-wider text-muted-foreground uppercase">
                            Your target
                          </div>
                          <div className="text-xl font-semibold tracking-tight md:text-2xl">
                            {load.suggestedBudgetEur
                              ? formatMoney(load.suggestedBudgetEur)
                              : "—"}
                          </div>
                          <div
                            className={cn(
                              "mb-1.5 text-[11px]",
                              isTransit
                                ? "font-medium text-success"
                                : "text-muted-foreground",
                            )}
                          >
                            {isTransit
                              ? "GPS tracking active"
                              : carrierName
                                ? `Awarded: ${carrierName}`
                                : "Contract awarded · admin settles offline"}
                          </div>
                          <Link
                            href={`/s/loads/${load.id}`}
                            className="mt-1 inline-flex h-9 items-center gap-1 rounded-lg bg-surface-container px-3 text-xs font-medium shadow-sm transition-colors hover:bg-surface-high"
                          >
                            {isTransit
                              ? "Live Telematics"
                              : "Track Consignment / e-CMR"}
                            {isTransit ? (
                              <Radio className="size-4" />
                            ) : (
                              <ArrowRight className="size-4" />
                            )}
                          </Link>
                        </>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between px-1 py-2 text-[11px] text-muted-foreground">
            <span>
              Showing {shown.length} of {loads.length} active spot shipments
            </span>
            <Link
              href="/s/loads"
              className="rounded-lg bg-surface-container px-2 py-1 text-foreground transition-colors hover:bg-surface-high"
            >
              View all loads
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-lg bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between pb-2">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="size-5 text-success" />
                <h2 className="text-base font-semibold">Recent awards</h2>
              </div>
            </div>

            <div className="mt-1.5 flex flex-col gap-2">
              {!recentAwards.length ? (
                <p className="rounded-lg bg-surface-low p-3 text-xs text-muted-foreground">
                  When admin awards a carrier, it shows up here.
                </p>
              ) : null}

              {recentAwards.map((award) => {
                const name = award.applicant.name?.trim() || "Verified carrier";
                const ref =
                  award.load.reference ||
                  `TB-${award.load.id.slice(0, 8).toUpperCase()}`;

                return (
                  <div
                    key={award.id}
                    className="flex flex-col gap-1.5 rounded-lg bg-surface-low p-2"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="flex items-center gap-1 font-semibold text-success">
                        <CheckCircle2 className="size-4" />
                        Award confirmed
                      </span>
                      <span className="text-muted-foreground">
                        {timeAgo(award.updatedAt)}
                      </span>
                    </div>
                    <p className="text-xs text-foreground">
                      <strong className="font-medium">{name}</strong> awarded on{" "}
                      <strong className="font-medium">{ref}</strong>
                    </p>
                    <Link
                      href={`/s/loads/${award.load.id}`}
                      className="mt-1 h-7 self-end rounded-lg bg-primary-container px-2 text-[11px] font-semibold leading-7 text-on-primary-container shadow-sm transition-colors hover:bg-brand-light"
                    >
                      View load
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 rounded-lg bg-surface-container p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-foreground">
              <Lock className="size-[22px] text-primary" />
              <h3 className="text-sm font-semibold">Offline settlement</h3>
            </div>
            <p className="text-xs text-muted-foreground">
              Carrier bids stay with Take & Bring admin. After award, collection
              and payout are handled offline.
            </p>
            <div className="flex items-center gap-2 pt-1.5 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-success" />
                Admin-mediated award
              </span>
              <span className="flex items-center gap-1">
                <span className="size-1.5 rounded-full bg-success" />
                AR / AP outside the app
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-card p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <div className="flex size-10 items-center justify-center rounded-lg bg-surface-container text-primary">
                <Headset className="size-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-[11px] tracking-wider text-muted-foreground uppercase">
                  Frankfurt Dispatch Hotline
                </span>
                <a
                  href="tel:+49408221490"
                  className="text-sm font-semibold"
                >
                  +49 40 8221 490
                </a>
              </div>
            </div>
            <a
              href="tel:+49408221490"
              className="inline-flex h-8 items-center rounded-lg bg-surface-container px-2 text-[11px] font-semibold transition-colors hover:bg-surface-high"
            >
              Call Desk
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
