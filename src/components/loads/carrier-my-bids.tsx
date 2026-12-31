"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  Package,
  XCircle,
} from "lucide-react";
import { CarrierLoadStatusActions } from "@/components/loads/carrier-load-status-actions";
import { formatMoney, formatWindow, localeTag } from "@/lib/format";
import { labelIfPresent } from "@/lib/i18n-labels";
import { cn } from "@/lib/utils";

export type CarrierBidRow = {
  id: string;
  status: string;
  proposedPrice: number;
  currency: string;
  message: string | null;
  createdAt: string;
  updatedAt: string;
  load: {
    id: string;
    reference: string | null;
    status: string;
    pickupCity: string;
    pickupCountry: string;
    pickupZip: string;
    deliveryCity: string;
    deliveryCountry: string;
    deliveryZip: string;
    pickupWindowStart: string;
    pickupWindowEnd: string;
    deliveryWindowStart: string;
    deliveryWindowEnd: string;
    weightKg: number;
    cargoDescription: string;
    requiredVehicleClass: string;
    refrigerated?: boolean;
    temperatureReportRequired?: boolean;
    temperatureReportAt?: string | null;
  };
};

type FilterKey = "accepted" | "pending" | "rejected" | "all";

export function CarrierMyBids({
  bids,
  isDriver = false,
}: {
  bids: CarrierBidRow[];
  isDriver?: boolean;
}) {
  const t = useTranslations("carrier");
  const tc = useTranslations("common");
  const ts = useTranslations("status");
  const tt = useTranslations("time");
  const tv = useTranslations("vehicle");
  const locale = useLocale();
  const tag = localeTag(locale);
  const [filter, setFilter] = useState<FilterKey>("accepted");

  function timeAgo(iso: string) {
    const mins = Math.max(
      0,
      Math.round((Date.now() - new Date(iso).getTime()) / 60_000),
    );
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

  const counts = useMemo(
    () => ({
      all: bids.length,
      accepted: bids.filter((b) => b.status === "ACCEPTED").length,
      pending: bids.filter((b) => b.status === "PENDING").length,
      rejected: bids.filter((b) => b.status === "REJECTED").length,
    }),
    [bids],
  );

  const rows = useMemo(() => {
    const list =
      filter === "all"
        ? bids
        : bids.filter((b) => b.status === filter.toUpperCase());
    return [...list].sort((a, b) => {
      if (a.status === "ACCEPTED" && b.status !== "ACCEPTED") return -1;
      if (b.status === "ACCEPTED" && a.status !== "ACCEPTED") return 1;
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });
  }, [bids, filter]);

  const pills: { key: FilterKey; label: string; count: number }[] = [
    { key: "accepted", label: t("filterAssigned"), count: counts.accepted },
    ...(isDriver
      ? []
      : [{ key: "pending" as const, label: t("filterWaiting"), count: counts.pending }]),
    { key: "rejected", label: t("filterNotSelected"), count: counts.rejected },
    {
      key: "all",
      label: isDriver ? t("filterAllJobs") : t("filterAllOffers"),
      count: counts.all,
    },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {pills.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => setFilter(p.key)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors",
              filter === p.key
                ? "bg-primary-container font-bold text-on-primary-container shadow-sm"
                : "bg-surface-low font-medium text-muted-foreground hover:bg-surface-high",
            )}
          >
            {p.label}
            <span
              className={cn(
                "rounded-full px-1.5 text-[10px]",
                filter === p.key ? "bg-card/80" : "bg-surface-high",
              )}
            >
              {p.count}
            </span>
          </button>
        ))}
      </div>

      {!rows.length ? (
        <div className="rounded-xl border border-border bg-card px-6 py-12 text-center shadow-sm">
          <Package className="mx-auto size-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-semibold">
            {filter === "accepted"
              ? t("emptyAssigned")
              : filter === "pending"
                ? t("emptyWaiting")
                : t("emptyFilter")}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {filter === "accepted" ? t("emptyAssignedBody") : t("emptyWaitingBody")}
          </p>
          {isDriver ? null : (
            <Link
              href="/c"
              className="mt-4 inline-flex h-10 items-center rounded-lg bg-primary-container px-4 text-sm font-semibold text-on-primary-container"
            >
              {t("browseBoard")}
            </Link>
          )}
        </div>
      ) : null}

      <div className="flex flex-col gap-3">
        {rows.map((bid) => {
          const ref =
            bid.load.reference ||
            `TB-${bid.load.id.slice(0, 8).toUpperCase()}`;
          const won = bid.status === "ACCEPTED";
          const pending = bid.status === "PENDING";
          const rejected = bid.status === "REJECTED";

          return (
            <article
              key={bid.id}
              className={cn(
                "rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5",
                won && "border-2 border-success",
                pending && "border-border",
                rejected && "border-border opacity-80",
              )}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-bold">{ref}</span>
                    {won ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-success-container/60 px-2.5 py-0.5 text-[11px] font-bold text-success">
                        <CheckCircle2 className="size-3.5" />
                        {bid.load.status === "DELIVERED"
                          ? statusLabel("DELIVERED")
                          : bid.load.status === "IN_TRANSIT"
                            ? statusLabel("IN_TRANSIT")
                            : t("assignedBadge")}
                      </span>
                    ) : null}
                    {pending ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary-container/40 px-2.5 py-0.5 text-[11px] font-bold text-on-primary-container">
                        <Clock className="size-3.5" />
                        {t("waitingBadge")}
                      </span>
                    ) : null}
                    {rejected ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-surface-high px-2.5 py-0.5 text-[11px] font-bold text-muted-foreground">
                        <XCircle className="size-3.5" />
                        {t("notSelectedBadge")}
                      </span>
                    ) : null}
                    <span className="rounded bg-surface-low px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                      {t("loadStatus", { status: statusLabel(bid.load.status) })}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold">
                      {bid.load.pickupCountry}-{bid.load.pickupZip}{" "}
                      {bid.load.pickupCity}
                    </span>
                    <span className="text-muted-foreground">→</span>
                    <span className="font-semibold">
                      {bid.load.deliveryCountry}-{bid.load.deliveryZip}{" "}
                      {bid.load.deliveryCity}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    <span>{t("shipperPrivateShort")}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" />
                      {tc("pickup")}{" "}
                      {formatWindow(
                        bid.load.pickupWindowStart,
                        bid.load.pickupWindowEnd,
                        locale,
                      )}
                    </span>
                    <span>
                      {bid.load.weightKg.toLocaleString(tag)} {tc("kg")} ·{" "}
                      {vehicleLabel(bid.load.requiredVehicleClass)}
                    </span>
                    <span className="truncate max-w-xs">
                      {bid.load.cargoDescription}
                    </span>
                  </div>

                  {bid.message ? (
                    <p className="text-xs text-muted-foreground">
                      {t("yourNote", { note: bid.message })}
                    </p>
                  ) : null}
                </div>

                <div className="flex shrink-0 flex-col gap-2 border-t border-border pt-3 sm:w-48 sm:border-t-0 sm:pt-0 sm:text-right lg:items-end">
                  <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                    {t("yourOffer")}
                  </p>
                  <p className="font-mono text-2xl font-bold">
                    {formatMoney(bid.proposedPrice, bid.currency, locale)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {won
                      ? t("assignedAgo", { ago: timeAgo(bid.updatedAt) })
                      : t("submittedAgo", { ago: timeAgo(bid.createdAt) })}
                  </p>
                  <Link
                    href={`/c/loads/${bid.load.id}`}
                    className={cn(
                      "inline-flex h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold shadow-sm transition-colors",
                      won &&
                        (bid.load.status === "ASSIGNED" ||
                          bid.load.status === "IN_TRANSIT")
                        ? "border border-border bg-card text-foreground hover:bg-surface-low"
                        : "bg-primary-container text-on-primary-container hover:bg-brand-light",
                    )}
                  >
                    <Eye className="size-4" />
                    {t("viewDetails")}
                  </Link>
                  {won ? (
                    <CarrierLoadStatusActions
                      loadId={bid.load.id}
                      loadStatus={bid.load.status}
                      bidAccepted
                      refrigerated={Boolean(bid.load.refrigerated)}
                      temperatureReportRequired={Boolean(
                        bid.load.temperatureReportRequired,
                      )}
                      temperatureReportAt={bid.load.temperatureReportAt}
                      className="w-full sm:w-48"
                    />
                  ) : pending ? (
                    <span className="rounded-lg bg-surface-low px-3 py-2 text-center text-xs font-semibold text-muted-foreground">
                      {t("waitingTb")}
                    </span>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
