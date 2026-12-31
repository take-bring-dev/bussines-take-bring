import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Lock,
  Navigation,
  PlusCircle,
  Truck,
  Wallet,
} from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { formatMoney } from "@/lib/format";
import { cn } from "@/lib/utils";

const OPEN_STATUSES = ["PUBLISHED", "RECEIVING_OFFERS", "DRAFT", "PENDING_ADMIN"] as const;
const ACTIVE_BOARD = [
  "PUBLISHED",
  "RECEIVING_OFFERS",
  "ASSIGNED",
  "IN_TRANSIT",
] as const;

export default async function ShipperHomePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/s");
  if (user.role !== "SHIPPER" && user.role !== "SUPER_ADMIN") redirect("/login");

  const t = await getTranslations("shipper");
  const ts = await getTranslations("status");
  const tt = await getTranslations("time");
  const locale = await getLocale();

  function timeAgo(date: Date) {
    const mins = Math.max(0, Math.round((Date.now() - date.getTime()) / 60_000));
    if (mins < 60) return tt("minutesAgo", { count: mins });
    const hrs = Math.round(mins / 60);
    if (hrs < 48) return tt("hoursAgo", { count: hrs });
    return tt("daysAgo", { count: Math.round(hrs / 24) });
  }

  const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [openLoads, awarded30d, loads, recentAwards] = await Promise.all([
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
      omit: { temperatureReportBytes: true },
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
  const shown = loads.slice(0, 4);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col px-4 py-4 md:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
            {t("homeTitle")}
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            {t("homeHint")}
          </p>
        </div>
        <Link
          href="/s/loads/new"
          className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary-container px-3 text-sm font-semibold text-on-primary-container shadow-sm transition-all hover:bg-brand-light"
        >
          <PlusCircle className="size-5" />
          {t("createLoad")}
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col justify-between rounded-lg bg-card p-4 shadow-sm">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("openLoads")}
          </span>
          <span className="my-1.5 text-4xl font-semibold tracking-tight tabular-nums md:text-5xl">
            {openLoads}
          </span>
          <div className="flex items-center justify-between pt-1.5 text-muted-foreground">
            <span className="text-xs">{t("waitingReview")}</span>
            <Truck className="size-[18px] text-primary" />
          </div>
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-card p-4 shadow-sm">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("onMarket")}
          </span>
          <span className="my-1.5 text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
            {onMarket}
          </span>
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-card p-4 shadow-sm">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("awarded30")}
          </span>
          <span className="my-1.5 text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
            {awarded30d}
          </span>
          <Wallet className="size-[18px] self-end text-primary" />
        </div>

        <div className="flex flex-col justify-between rounded-lg bg-card p-4 shadow-sm">
          <span className="text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
            {t("inTransit")}
          </span>
          <span className="my-1.5 text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
            {inTransitCount}
          </span>
          <div className="flex items-center justify-between pt-1.5 text-muted-foreground">
            <span className="truncate text-xs">
              {t("assignedWaiting", { count: assignedCount })}
            </span>
            <Navigation className="size-[18px] text-primary" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <div className="flex flex-col gap-2">
            {!shown.length ? (
              <div className="rounded-lg bg-card p-8 text-center shadow-sm">
                <p className="text-sm font-semibold">{t("emptyTitle")}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t("emptyBody")}</p>
                <Link
                  href="/s/loads/new"
                  className="mt-4 inline-flex h-10 items-center gap-1.5 rounded-lg bg-primary-container px-4 text-sm font-semibold text-on-primary-container"
                >
                  <PlusCircle className="size-4" />
                  {t("createLoad")}
                </Link>
              </div>
            ) : null}

            {shown.map((load) => {
              const ref =
                load.reference || `TB-${load.id.slice(0, 8).toUpperCase()}`;
              const accepted = load.applications[0] ?? null;
              const isLive =
                load.status === "RECEIVING_OFFERS" ||
                load.status === "PUBLISHED";
              const isAssigned = load.status === "ASSIGNED";
              const isTransit = load.status === "IN_TRANSIT";
              const carrierName = accepted?.applicant.name?.trim() || null;
              const statusLabel = ts.has(load.status)
                ? ts(load.status as "DRAFT")
                : load.status;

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
                      <span className="text-xs text-muted-foreground" suppressHydrationWarning>
                        {t("createdAgo", { ago: timeAgo(load.createdAt) })}
                        {load.palletCount
                          ? ` • ${t("palletCount", { count: load.palletCount })}`
                          : ""}
                      </span>
                    </div>
                    <span className="rounded-lg bg-surface-container px-2.5 py-1 text-[11px] font-semibold text-primary">
                      {statusLabel}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 items-center gap-4 py-1.5 md:grid-cols-12">
                    <div className="flex flex-col gap-1.5 md:col-span-8">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold">
                          {load.pickupCountry}-{load.pickupZip} {load.pickupCity}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold">
                          {load.deliveryCountry}-{load.deliveryZip} {load.deliveryCity}
                        </span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-surface-low px-2 py-1.5 text-xs text-muted-foreground">
                        {isLive ? (
                          <span className="font-medium text-foreground">
                            {t("weightWithUnit", {
                              weight: load.weightKg.toLocaleString(locale),
                            })}{" "}
                            •{" "}
                            {load.cargoDescription.slice(0, 40)}
                            {load.cargoDescription.length > 40 ? "…" : ""}
                          </span>
                        ) : null}
                        {isAssigned || isTransit ? (
                          <span className="font-medium text-foreground">
                            {carrierName
                              ? t("assignedTo", { name: carrierName })
                              : statusLabel}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-center pl-2 text-right md:col-span-4">
                      <div className="text-[11px] tracking-wider text-muted-foreground uppercase">
                        {t("yourTarget")}
                      </div>
                      <div className="text-xl font-semibold tracking-tight md:text-2xl">
                        {load.suggestedBudgetEur
                          ? formatMoney(load.suggestedBudgetEur, "EUR", locale)
                          : "—"}
                      </div>
                      <div className="mb-1.5 text-[11px] font-medium text-muted-foreground">
                        {t("adminAwards")}
                      </div>
                      <Link
                        href={`/s/loads/${load.id}`}
                        className={cn(
                          "mt-1 inline-flex h-9 items-center gap-1 rounded-lg px-3 text-xs font-semibold shadow-sm",
                          isLive
                            ? "bg-primary-container text-on-primary-container"
                            : "bg-surface-container",
                        )}
                      >
                        {isTransit ? t("track") : t("viewLoad")}
                        <ArrowRight className="size-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between px-1 py-2 text-[11px] text-muted-foreground">
            <span>{t("showing", { shown: shown.length, total: loads.length })}</span>
            <Link
              href="/s/loads"
              className="rounded-lg bg-surface-container px-2 py-1 text-foreground transition-colors hover:bg-surface-high"
            >
              {t("viewAll")}
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <div className="rounded-lg bg-card p-4 shadow-sm">
            <div className="flex items-center gap-1.5 pb-2">
              <CheckCircle2 className="size-5 text-success" />
              <h2 className="text-base font-semibold">{t("recentAwards")}</h2>
            </div>
            <div className="mt-1.5 flex flex-col gap-2">
              {!recentAwards.length ? (
                <p className="rounded-lg bg-surface-low p-3 text-xs text-muted-foreground">
                  {t("recentEmpty")}
                </p>
              ) : null}
              {recentAwards.map((award) => {
                const name = award.applicant.name?.trim() || "—";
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
                        {t("awardConfirmed")}
                      </span>
                      <span className="text-muted-foreground">
                        {timeAgo(award.updatedAt)}
                      </span>
                    </div>
                    <p className="text-xs text-foreground">
                      {t("assignedTo", { name })} · {ref}
                    </p>
                    <Link
                      href={`/s/loads/${award.load.id}`}
                      className="mt-1 h-7 self-end rounded-lg bg-primary-container px-2 text-[11px] font-semibold leading-7 text-on-primary-container"
                    >
                      {t("viewLoad")}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 rounded-lg bg-surface-container p-4 shadow-sm">
            <div className="flex items-center gap-1.5 text-foreground">
              <Lock className="size-[22px] text-primary" />
              <h3 className="text-sm font-semibold">{t("paymentTitle")}</h3>
            </div>
            <p className="text-xs text-muted-foreground">{t("paymentBody")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
