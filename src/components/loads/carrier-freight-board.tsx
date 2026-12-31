"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Lock,
  Search,
  Shield,
  Scale,
  Timer,
} from "lucide-react";
import { ApplyButton } from "@/components/loads/apply-button";
import { localeTag } from "@/lib/format";
import { labelIfPresent } from "@/lib/i18n-labels";
import { cn } from "@/lib/utils";

export type CarrierBoardLoad = {
  id: string;
  reference: string | null;
  status: string;
  pickupCity: string;
  pickupZip: string;
  pickupCountry: string;
  pickupWindowStart: string;
  pickupWindowEnd: string;
  deliveryCity: string;
  deliveryZip: string;
  deliveryCountry: string;
  deliveryWindowStart: string;
  deliveryWindowEnd: string;
  cargoDescription: string;
  weightKg: number;
  palletCount: number | null;
  hazardous: boolean;
  refrigerated?: boolean;
  requiredVehicleClass: string;
  createdAt: string;
  offerCount: number;
  alreadyApplied: boolean;
};

type SortKey = "departure" | "rate" | "created";

const PAGE_SIZE = 4;

function hoursUntil(iso: string) {
  return (new Date(iso).getTime() - Date.now()) / 3_600_000;
}

export function CarrierFreightBoard({
  loads,
  bidderKind = "carrier",
}: {
  loads: CarrierBoardLoad[];
  bidderKind?: "carrier" | "driver";
}) {
  const t = useTranslations("carrier");
  const tc = useTranslations("common");
  const tt = useTranslations("time");
  const tv = useTranslations("vehicle");
  const locale = useLocale();
  const tag = localeTag(locale);

  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("departure");
  const [mode, setMode] = useState<"all" | "ftl" | "ltl">("all");
  const [adrOnly, setAdrOnly] = useState(false);
  const [page, setPage] = useState(1);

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

  function formatWhen(iso: string) {
    return new Date(iso).toLocaleString(tag, {
      weekday: "short",
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function vehicleLabel(cls: string) {
    return labelIfPresent(tv, cls, cls);
  }

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    let rows = [...loads];
    if (query) {
      rows = rows.filter((l) =>
        [
          l.reference,
          l.pickupCity,
          l.deliveryCity,
          l.pickupZip,
          l.deliveryZip,
          l.cargoDescription,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query),
      );
    }
    if (adrOnly) rows = rows.filter((l) => l.hazardous);
    if (mode === "ftl") rows = rows.filter((l) => l.weightKg >= 10000);
    if (mode === "ltl") rows = rows.filter((l) => l.weightKg < 10000);

    rows.sort((a, b) => {
      if (sort === "rate") {
        return b.offerCount - a.offerCount;
      }
      if (sort === "created") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
      return (
        new Date(a.pickupWindowStart).getTime() -
        new Date(b.pickupWindowStart).getTime()
      );
    });
    return rows;
  }, [loads, q, sort, mode, adrOnly]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 rounded-xl bg-card p-4 shadow-sm">
        <div className="grid grid-cols-1 items-center gap-2 md:grid-cols-12">
          <div className="relative flex items-center md:col-span-5">
            <Search className="absolute left-3 size-5 text-outline" />
            <input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              className="h-10 w-full rounded-lg bg-surface-low pr-4 pl-10 text-sm outline-none transition-all placeholder:text-outline focus:bg-card focus:ring-2 focus:ring-primary"
              placeholder={t("searchLoads")}
              type="search"
            />
          </div>
          <div className="flex items-center rounded-lg bg-surface-low p-1 md:col-span-3">
            {(
              [
                ["all", t("filterAll")],
                ["ftl", t("filterFull")],
                ["ltl", t("filterPart")],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setMode(key);
                  setPage(1);
                }}
                className={cn(
                  "flex-1 rounded py-1 text-center text-xs",
                  mode === key
                    ? "bg-card font-semibold shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="md:col-span-4">
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as SortKey);
                setPage(1);
              }}
              className="h-10 w-full cursor-pointer rounded-lg bg-surface-low px-3 text-sm font-medium outline-none"
            >
              <option value="departure">{t("sortDeparture")}</option>
              <option value="created">{t("sortCreated")}</option>
              <option value="rate">{t("sortOffers")}</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-primary-container px-3 py-1 text-[11px] font-semibold text-on-primary-container">
              {t("allLoadsCount", { count: filtered.length })}
            </span>
          </div>
          <label className="flex cursor-pointer items-center gap-2 select-none">
            <input
              type="checkbox"
              checked={adrOnly}
              onChange={(e) => {
                setAdrOnly(e.target.checked);
                setPage(1);
              }}
              className="size-4 rounded accent-[var(--brand-dark)]"
            />
            <span className="text-[11px] font-medium text-muted-foreground">
              {t("hazardousOnly")}
            </span>
          </label>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {!pageRows.length ? (
          <div className="rounded-xl bg-card p-10 text-center shadow-sm">
            <p className="text-sm font-semibold">{t("emptyBoardTitle")}</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {t("emptyBoardBody")}
            </p>
          </div>
        ) : null}

        {pageRows.map((load) => {
          const ref =
            load.reference || `TB-${load.id.slice(0, 8).toUpperCase()}`;
          const urgent = hoursUntil(load.pickupWindowStart) < 24;
          const route = `${load.pickupCity} → ${load.deliveryCity}`;

          return (
            <article
              key={load.id}
              className="relative flex flex-col gap-6 overflow-hidden rounded-xl bg-card p-6 shadow-sm transition-all hover:shadow-md xl:flex-row"
            >
              <div
                className={cn(
                  "absolute top-0 bottom-0 left-0 w-1.5",
                  urgent ? "bg-primary-container" : "bg-primary",
                )}
              />

              <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-bold tracking-tight">
                      {ref}
                    </span>
                    <span className="rounded bg-surface-high px-2 py-0.5 text-[11px] font-semibold">
                      {vehicleLabel(load.requiredVehicleClass)}
                    </span>
                    {load.refrigerated ? (
                      <span className="rounded bg-surface-high px-2 py-0.5 text-[11px] font-semibold">
                        {t("refrigeratedCargo")}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1 rounded bg-surface-high px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">
                      <Lock className="size-3.5" />
                      {t("shipperPrivate")}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {urgent ? (
                      <span className="flex items-center gap-1 rounded-full bg-error-container px-2.5 py-0.5 text-[11px] font-semibold text-destructive">
                        <span className="size-1.5 animate-ping rounded-full bg-destructive" />
                        {t("urgentLoading")}
                      </span>
                    ) : null}
                    <span
                      className="text-[11px] text-muted-foreground"
                      suppressHydrationWarning
                    >
                      {t("postedAgo", { ago: timeAgo(load.createdAt) })}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-4 py-1 md:grid-cols-12">
                  <div className="flex items-start gap-2 md:col-span-4">
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-high text-xs font-bold text-primary">
                      A
                    </div>
                    <div className="flex flex-col">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-lg font-bold">
                          {load.pickupCity}
                        </span>
                        <span className="text-[11px] text-muted-foreground uppercase">
                          {load.pickupCountry}-{load.pickupZip}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-muted-foreground">
                        {t("addressAfterAward")}
                      </span>
                      <span
                        className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-primary"
                        suppressHydrationWarning
                      >
                        {t("pickupAt", {
                          when: formatWhen(load.pickupWindowStart),
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-center justify-center px-1 text-center md:col-span-4">
                    <span className="text-[11px] font-semibold text-muted-foreground">
                      {load.weightKg.toLocaleString(tag)} {tc("kg")} ·{" "}
                      {load.hazardous ? t("hazardousCargo") : t("standardCargo")}
                    </span>
                    <div className="my-1 flex w-full items-center gap-2">
                      <span className="size-2.5 shrink-0 rounded-full bg-primary" />
                      <div className="relative flex h-0.5 flex-1 items-center justify-center bg-outline">
                        <span className="bg-card px-2 text-[11px] text-muted-foreground">
                          {t("route")}
                        </span>
                      </div>
                      <span className="size-2.5 shrink-0 rounded-full bg-primary-container" />
                    </div>
                  </div>

                  <div className="flex items-start gap-2 md:col-span-4">
                    <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-container text-xs font-bold text-on-primary-container">
                      B
                    </div>
                    <div className="flex flex-col">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-lg font-bold">
                          {load.deliveryCity}
                        </span>
                        <span className="text-[11px] text-muted-foreground uppercase">
                          {load.deliveryCountry}-{load.deliveryZip}
                        </span>
                      </div>
                      <span className="text-sm font-medium text-muted-foreground">
                        {t("addressAfterAward")}
                      </span>
                      <span
                        className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-muted-foreground"
                        suppressHydrationWarning
                      >
                        {t("deliveryAt", {
                          when: formatWhen(load.deliveryWindowEnd),
                        })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="flex items-center gap-1 rounded-md bg-surface-container px-2.5 py-1 text-[11px]">
                    <Scale className="size-4" />
                    <strong>
                      {load.weightKg.toLocaleString(tag)} {tc("kg")}
                    </strong>
                  </span>
                  {load.palletCount != null ? (
                    <span className="rounded-md bg-surface-container px-2.5 py-1 text-[11px]">
                      {t("palletsCount", { count: load.palletCount })}
                    </span>
                  ) : null}
                  <span className="rounded-md bg-surface-container px-2.5 py-1 text-[11px]">
                    {load.cargoDescription.slice(0, 40)}
                    {load.cargoDescription.length > 40 ? "…" : ""}
                  </span>
                  <span className="rounded-md bg-surface-high px-2 py-1 text-[11px] font-semibold text-muted-foreground uppercase">
                    {load.hazardous ? t("hazardousCargo") : t("noHazardous")}
                  </span>
                </div>
              </div>

              <div className="flex w-full shrink-0 flex-col justify-between gap-4 rounded-xl bg-surface-low p-4 xl:w-80">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>{t("yourOffer")}</span>
                    <span className="flex items-center gap-0.5 font-semibold text-muted-foreground">
                      <Lock className="size-3.5" />
                      {t("priceHidden")}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {t("offerHint")}
                  </p>

                  <div className="mt-2 flex items-center justify-between rounded-lg bg-card p-2">
                    <div className="flex flex-col">
                      <span className="text-base font-bold text-foreground">
                        {t("offersCount", { count: load.offerCount })}
                      </span>
                    </div>
                    <div className="text-right">
                      {urgent ? (
                        <div className="flex items-center justify-end gap-0.5 text-[11px] font-semibold text-destructive">
                          <Timer className="size-3.5" />
                          {t("urgent")}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  {load.alreadyApplied ? (
                    <div className="flex h-11 items-center justify-center rounded-lg bg-success-container/50 text-sm font-bold text-success">
                      {t("offerSent")}
                    </div>
                  ) : (
                    <ApplyButton
                      loadId={load.id}
                      defaultPrice={null}
                      routeLabel={route}
                      loadRef={ref}
                      bidderKind={bidderKind}
                      refrigerated={Boolean(load.refrigerated)}
                    />
                  )}
                  <Link
                    href={`/c/loads/${load.id}`}
                    className="flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-card text-xs font-medium transition-colors hover:bg-surface-high"
                  >
                    <Eye className="size-[18px]" />
                    {load.alreadyApplied ? t("viewOffer") : t("viewLoad")}
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="flex flex-col items-center justify-between gap-4 rounded-xl bg-card p-4 shadow-sm sm:flex-row">
        <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <span>
            {t("showingLoads", {
              shown: pageRows.length,
              total: filtered.length,
            })}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="flex h-9 items-center gap-1 rounded-lg bg-surface-low px-3 text-[11px] font-medium disabled:opacity-50"
          >
            <ChevronLeft className="size-4" />
            {t("previous")}
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(
            (n) => (
              <button
                key={n}
                type="button"
                onClick={() => setPage(n)}
                className={cn(
                  "size-9 rounded-lg text-[11px] font-bold",
                  n === safePage
                    ? "bg-primary-container text-on-primary-container shadow-sm"
                    : "bg-surface-low hover:bg-surface-high",
                )}
              >
                {n}
              </button>
            ),
          )}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="flex h-9 items-center gap-1 rounded-lg bg-surface-low px-3 text-[11px] font-medium disabled:opacity-50"
          >
            {t("next")}
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 py-1 md:grid-cols-3">
        {[
          {
            icon: Building2,
            title: t("trustPayTitle"),
            body: t("trustPayBody"),
          },
          {
            icon: Shield,
            title: t("trustChoiceTitle"),
            body: t("trustChoiceBody"),
          },
          {
            icon: Lock,
            title: t("trustAddressTitle"),
            body: t("trustAddressBody"),
          },
        ].map((item) => (
          <div
            key={item.title}
            className="flex items-start gap-2 rounded-xl bg-surface-low p-4"
          >
            <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-card text-primary">
              <item.icon className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">{item.title}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
