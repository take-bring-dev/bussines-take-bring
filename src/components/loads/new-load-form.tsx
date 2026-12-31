"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Bookmark,
  CheckCircle2,
  Package,
  Rocket,
  Save,
  Share2,
  Truck,
  Wallet,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import {
  LocationSearchMap,
  type SelectedPlace,
} from "@/components/loads/location-search-map";
import { useToast } from "@/components/ui/toast";
import { localeTag } from "@/lib/format";
import { cn } from "@/lib/utils";

const BODY_TYPES = [
  { value: "CURTAINSIDER", labelKey: "bodyCurtainsider", hintKey: "bodyCurtainsiderHint", trailerKey: "trailerCurtainsider", vehicle: "40t" },
  { value: "MEGA", labelKey: "bodyMega", hintKey: "bodyMegaHint", trailerKey: "trailerMega", vehicle: "40t" },
  { value: "BOX_RIGID", labelKey: "bodyBox", hintKey: "bodyBoxHint", trailerKey: "trailerBox", vehicle: "12t" },
  { value: "FRIGO", labelKey: "bodyFrigo", hintKey: "bodyFrigoHint", trailerKey: "trailerFrigo", vehicle: "24t" },
  { value: "PLATFORM", labelKey: "bodyPlatform", hintKey: "bodyPlatformHint", trailerKey: "trailerPlatform", vehicle: "40t" },
  { value: "VAN_EXPRESS", labelKey: "bodyVan", hintKey: "bodyVanHint", trailerKey: "trailerVan", vehicle: "van" },
] as const;

function tomorrowISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

function dayAfterISO() {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().slice(0, 10);
}

function combineDateTime(date: string, time: string) {
  return new Date(`${date}T${time || "09:00"}:00`).toISOString();
}

export function NewLoadForm() {
  const router = useRouter();
  const { push } = useToast();
  const t = useTranslations("loadForm");
  const ts = useTranslations("shipper");
  const tc = useTranslations("common");
  const locale = useLocale();
  const tag = localeTag(locale);

  function formatEuro(n: number) {
    return new Intl.NumberFormat(tag, {
      style: "currency",
      currency: "EUR",
    }).format(n);
  }
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<"draft" | "publish" | null>(null);

  const [originPlace, setOriginPlace] = useState<SelectedPlace | null>(null);
  const [destPlace, setDestPlace] = useState<SelectedPlace | null>(null);
  const [originFacility, setOriginFacility] = useState("");
  const [destFacility, setDestFacility] = useState("");
  const [pickupDate, setPickupDate] = useState(tomorrowISO);
  const [pickupTime, setPickupTime] = useState("06:30");
  const [deliveryDate, setDeliveryDate] = useState(dayAfterISO);
  const [deliveryTime, setDeliveryTime] = useState("14:00");
  const [commodity, setCommodity] = useState("");
  const [weightKg, setWeightKg] = useState(24500);
  const [palletCount, setPalletCount] = useState(33);
  const [stackable, setStackable] = useState(false);
  const [hazardous, setHazardous] = useState(false);
  const [hazardousDescription, setHazardousDescription] = useState("");
  const [lengthCm, setLengthCm] = useState(120);
  const [widthCm, setWidthCm] = useState(80);
  const [heightCm, setHeightCm] = useState(100);
  const [forkliftRequired, setForkliftRequired] = useState(false);
  const [refrigerated, setRefrigerated] = useState(false);
  const [tempReportRequired, setTempReportRequired] = useState(true);
  const [tempControl, setTempControl] = useState("AMBIENT");
  const [bodyType, setBodyType] = useState<string>("CURTAINSIDER");
  const [mode, setMode] = useState<"FTL" | "LTL">("FTL");
  const [targetRate, setTargetRate] = useState(1250);
  const [loadingHelp, setLoadingHelp] = useState(false);
  const [tailLift, setTailLift] = useState(false);

  const originPreview = useMemo(
    () =>
      originPlace
        ? {
            country: originPlace.country,
            zip: originPlace.zip,
            city: originPlace.city,
            street: originPlace.street,
          }
        : { country: "—", zip: "", city: t("selectPickup"), street: "" },
    [originPlace, t],
  );
  const destPreview = useMemo(
    () =>
      destPlace
        ? {
            country: destPlace.country,
            zip: destPlace.zip,
            city: destPlace.city,
            street: destPlace.street,
          }
        : { country: "—", zip: "", city: t("selectDelivery"), street: "" },
    [destPlace, t],
  );

  const selectedBody = BODY_TYPES.find((b) => b.value === bodyType);
  const trailerLabel = selectedBody ? t(selectedBody.trailerKey) : bodyType;
  const tempLabel =
    tempControl === "AMBIENT"
      ? t("ambient")
      : tempControl === "CHILLED"
        ? t("chilled")
        : tempControl === "FROZEN"
          ? t("frozen")
          : t("controlled");

  async function submit(publish: boolean) {
    setError(null);
    if (!originPlace || !destPlace) {
      setError(t("needPlaces"));
      return;
    }
    if (!pickupDate || !deliveryDate) {
      setError(t("needDates"));
      return;
    }
    if (publish && (lengthCm <= 0 || widthCm <= 0 || heightCm <= 0)) {
      setError(t("needDimensions"));
      return;
    }
    if (publish && hazardous && !hazardousDescription.trim()) {
      setError(t("needDangerousGoods"));
      return;
    }
    setLoading(publish ? "publish" : "draft");

    const origin = {
      country: originPlace.country,
      zip: originPlace.zip,
      city: originPlace.city,
      street: originPlace.street,
    };
    const dest = {
      country: destPlace.country,
      zip: destPlace.zip,
      city: destPlace.city,
      street: destPlace.street,
    };
    const vehicle =
      BODY_TYPES.find((b) => b.value === bodyType)?.vehicle ||
      (weightKg >= 20000 ? "40t" : weightKg >= 7500 ? "7.5t" : "van");

    const notesParts = [
      `bodyType=${bodyType}`,
      `mode=${mode}`,
      refrigerated || tempControl !== "AMBIENT" ? `temp=${tempControl}` : null,
      tailLift ? "tailLift=1" : null,
    ].filter(Boolean);

    const payload = {
      publish,
      reference: `TB-${Date.now().toString().slice(-6)}`,
      title: commodity.trim() || null,
      pickupCity: origin.city,
      pickupZip: origin.zip,
      pickupCountry: origin.country,
      pickupStreet: origin.street,
      pickupCompany: originFacility.trim() || null,
      pickupLat: originPlace.lat,
      pickupLng: originPlace.lng,
      pickupWindowStart: combineDateTime(pickupDate, pickupTime),
      pickupWindowEnd: combineDateTime(pickupDate, pickupTime),
      deliveryCity: dest.city,
      deliveryZip: dest.zip,
      deliveryCountry: dest.country,
      deliveryStreet: dest.street,
      deliveryCompany: destFacility.trim() || null,
      deliveryLat: destPlace.lat,
      deliveryLng: destPlace.lng,
      deliveryWindowStart: combineDateTime(deliveryDate, deliveryTime),
      deliveryWindowEnd: combineDateTime(deliveryDate, deliveryTime),
      cargoDescription: commodity.trim() || ts("generalCargo"),
      weightKg,
      palletCount,
      lengthCm,
      widthCm,
      heightCm,
      stackable,
      hazardous,
      hazardousDescription: hazardous ? hazardousDescription.trim() : null,
      forkliftRequired,
      refrigerated: refrigerated || tempControl !== "AMBIENT" || bodyType === "FRIGO",
      temperatureMode: tempControl,
      temperatureControl: refrigerated || tempControl !== "AMBIENT" || bodyType === "FRIGO",
      temperatureReportRequired:
        (refrigerated || tempControl !== "AMBIENT" || bodyType === "FRIGO") &&
        tempReportRequired,
      loadingHelpNeeded: loadingHelp || tailLift,
      requiredVehicleClass: vehicle,
      suggestedBudgetEur: targetRate,
      notes: notesParts.join("; "),
    };

    try {
      const res = await fetch("/api/loads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(t("saveFailed"));
        push(t("saveFailed"), "error");
        return;
      }
      push(publish ? t("savedReview") : t("savedDraft"), "success");
      router.push(data.load?.id ? `/s/loads/${data.load.id}` : "/s/loads");
      router.refresh();
    } catch {
      setError(tc("networkError"));
      push(tc("networkError"), "error");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="flex flex-col">
      <div className="border-b border-border/40 bg-surface-low/70 px-4 py-4 backdrop-blur-md md:px-6 lg:px-8">
        <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex flex-col gap-1.5">
            <h1 className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
              {ts("newTitle")}
            </h1>
            <p className="max-w-4xl text-sm text-muted-foreground">
              {ts("newHint")}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 self-start lg:self-center">
            <Link
              href="/s/loads"
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-surface-container px-3 text-sm text-muted-foreground shadow-sm transition-all hover:bg-surface-high hover:text-foreground"
            >
              <X className="size-[18px]" />
              {t("cancelReturn")}
            </Link>
            <button
              type="button"
              disabled={!!loading}
              onClick={() => void submit(false)}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-card px-3 text-sm shadow-sm transition-all hover:bg-surface-container disabled:opacity-50"
            >
              <Save className="size-[18px]" />
              {loading === "draft" ? tc("saving") : t("saveDraft")}
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 items-start gap-6 px-4 py-8 md:px-6 lg:px-8 xl:grid-cols-12">
        <form
          className="flex flex-col gap-8 xl:col-span-8"
          onSubmit={(e) => {
            e.preventDefault();
            void submit(true);
          }}
        >
          <section className="flex flex-col gap-6 rounded-xl bg-card p-6 shadow-sm">
            <div className="flex items-start justify-between pb-2">
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-surface-low text-primary">
                  <Share2 className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{t("sectionRoute")}</h2>
                  <p className="text-xs text-muted-foreground">
                    {t("sectionRouteHint")}
                  </p>
                </div>
              </div>
            </div>

            <div className="relative grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="flex flex-col gap-4 rounded-lg bg-surface-low/50 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary/20 text-[11px] font-bold text-primary">
                      A
                    </span>
                    <span className="text-sm font-semibold tracking-wider uppercase">
                      {t("pickupPlace")}
                    </span>
                  </div>
                  <span className="rounded bg-surface px-2 py-0.5 text-[10px] font-bold">
                    {originPreview.country}
                  </span>
                </div>
                <LocationSearchMap
                  label={t("searchPickup")}
                  value={originPlace}
                  onChange={setOriginPlace}
                  accent="pickup"
                  placeholder={t("searchPlace")}
                />
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-muted-foreground">
                    {t("facilityName")}
                  </label>
                  <input
                    value={originFacility}
                    onChange={(e) => setOriginFacility(e.target.value)}
                    className="h-10 w-full rounded-lg bg-card px-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-primary"
                    placeholder={t("facilityPlaceholder")}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground">
                      {t("pickupDate")}
                    </label>
                    <input
                      required
                      type="date"
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      suppressHydrationWarning
                      className="h-10 w-full rounded-lg bg-card px-2 font-mono text-xs shadow-sm outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground">
                      {t("pickupTime")}
                    </label>
                    <input
                      required
                      type="time"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="h-10 w-full rounded-lg bg-card px-2 font-mono text-xs shadow-sm outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 rounded-lg bg-surface-low/50 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="flex size-6 items-center justify-center rounded-full bg-success/20 text-[11px] font-bold text-success">
                      B
                    </span>
                    <span className="text-sm font-semibold tracking-wider uppercase">
                      {t("deliveryPlace")}
                    </span>
                  </div>
                  <span className="rounded bg-surface px-2 py-0.5 text-[10px] font-bold">
                    {destPreview.country}
                  </span>
                </div>
                <LocationSearchMap
                  label={t("searchDelivery")}
                  value={destPlace}
                  onChange={setDestPlace}
                  accent="delivery"
                  placeholder={t("searchPlace")}
                />
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] text-muted-foreground">
                    {t("consigneeName")}
                  </label>
                  <input
                    value={destFacility}
                    onChange={(e) => setDestFacility(e.target.value)}
                    className="h-10 w-full rounded-lg bg-card px-3 text-sm shadow-sm outline-none focus:ring-2 focus:ring-primary"
                    placeholder={t("consigneePlaceholder")}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground">
                      {t("deliveryDate")}
                    </label>
                    <input
                      required
                      type="date"
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      suppressHydrationWarning
                      className="h-10 w-full rounded-lg bg-card px-2 font-mono text-xs shadow-sm outline-none"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] text-muted-foreground">
                      {t("deliveryTime")}
                    </label>
                    <input
                      required
                      type="time"
                      value={deliveryTime}
                      onChange={(e) => setDeliveryTime(e.target.value)}
                      className="h-10 w-full rounded-lg bg-card px-2 font-mono text-xs shadow-sm outline-none"
                    />
                  </div>
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-1 text-[11px]">
                  <input
                    type="checkbox"
                    checked={tailLift}
                    onChange={(e) => setTailLift(e.target.checked)}
                    className="size-4 rounded accent-[var(--brand-dark)]"
                  />
                  {t("noLoadingBay")}
                </label>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-6 rounded-xl bg-card p-6 shadow-sm">
            <div className="flex items-start justify-between pb-2">
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-surface-low text-primary">
                  <Package className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{t("sectionCargo")}</h2>
                  <p className="text-xs text-muted-foreground">
                    {t("sectionCargoHint")}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="flex flex-col gap-1 md:col-span-12">
                <label className="text-[11px] text-muted-foreground">
                  {t("cargo")}
                </label>
                <input
                  required
                  value={commodity}
                  onChange={(e) => setCommodity(e.target.value)}
                  className="h-10 w-full rounded-lg bg-card px-3 text-sm shadow-sm outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
                  placeholder={t("cargoPlaceholder")}
                />
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-6">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] text-muted-foreground">
                    {t("weightLabel")}
                  </label>
                  <div className="flex items-center gap-1">
                    {[
                      [3500, t("weight35")],
                      [7500, t("weight75")],
                      [12000, t("weight12")],
                      [24500, t("weight245")],
                    ].map(([w, label]) => (
                      <button
                        key={String(w)}
                        type="button"
                        onClick={() => {
                          setWeightKg(Number(w));
                          setMode(Number(w) >= 20000 ? "FTL" : "LTL");
                        }}
                        className={cn(
                          "rounded px-1.5 py-0.5 font-mono text-[10px]",
                          weightKg === Number(w)
                            ? "bg-primary-container font-bold text-on-primary-container"
                            : "bg-surface-container text-muted-foreground hover:bg-surface-high",
                        )}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="relative flex items-center">
                  <input
                    required
                    type="number"
                    min={1}
                    value={weightKg}
                    onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
                    className="h-10 w-full rounded-lg bg-card px-3 font-mono text-base font-bold shadow-sm outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
                  />
                  <span className="absolute right-3 font-mono text-[11px] text-muted-foreground">
                    {tc("kg")}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 md:col-span-12">
                {(
                  [
                    ["lengthCm", lengthCm, setLengthCm, t("lengthCm")],
                    ["widthCm", widthCm, setWidthCm, t("widthCm")],
                    ["heightCm", heightCm, setHeightCm, t("heightCm")],
                  ] as const
                ).map(([key, value, setter, label]) => (
                  <div key={key} className="flex flex-col gap-1.5">
                    <label className="text-[11px] text-muted-foreground">{label}</label>
                    <div className="relative flex items-center">
                      <input
                        required
                        type="number"
                        min={1}
                        value={value}
                        onChange={(e) => setter(Number(e.target.value) || 0)}
                        className="h-10 w-full rounded-lg bg-card px-3 font-mono text-base font-bold shadow-sm outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
                      />
                      <span className="absolute right-3 font-mono text-[11px] text-muted-foreground">
                        cm
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-6">
                <label className="text-[11px] text-muted-foreground">
                  {t("palletsLabel")}
                </label>
                <div className="relative flex items-center">
                  <input
                    required
                    type="number"
                    min={1}
                    max={66}
                    value={palletCount}
                    onChange={(e) =>
                      setPalletCount(Number(e.target.value) || 0)
                    }
                    className="h-10 w-full rounded-lg bg-card px-3 font-mono text-base font-bold shadow-sm outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
                  />
                  <span className="absolute right-3 font-mono text-[11px] text-muted-foreground">
                    {tc("pallets")}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 pt-1 md:col-span-12 md:grid-cols-3">
                <div className="flex items-center justify-between rounded-lg bg-surface-low p-2">
                  <div>
                    <p className="text-sm font-semibold">{t("stackable")}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("stackableHint")}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={stackable}
                    onClick={() => setStackable((v) => !v)}
                    className={cn(
                      "relative h-6 w-11 rounded-full transition-colors",
                      stackable ? "bg-primary" : "bg-outline",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform",
                        stackable && "translate-x-5",
                      )}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-surface-low p-2">
                  <div>
                    <p className="text-sm font-semibold">{t("hazardous")}</p>
                    <p className="text-xs text-muted-foreground">
                      {t("hazardousHint")}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={hazardous}
                    onClick={() => setHazardous((v) => !v)}
                    className={cn(
                      "relative h-6 w-11 rounded-full transition-colors",
                      hazardous ? "bg-destructive" : "bg-outline",
                    )}
                  >
                    <span
                      className={cn(
                        "absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform",
                        hazardous && "translate-x-5",
                      )}
                    />
                  </button>
                </div>
                <div className="flex items-center justify-between rounded-lg bg-surface-low p-2">
                  <div>
                    <p className="text-sm font-semibold">{t("temperature")}</p>
                    <p className="text-xs text-muted-foreground">{tempLabel}</p>
                  </div>
                  <select
                    value={tempControl}
                    onChange={(e) => {
                      const next = e.target.value;
                      setTempControl(next);
                      if (next !== "AMBIENT") {
                        setRefrigerated(true);
                        setTempReportRequired(true);
                      }
                    }}
                    className="h-8 rounded bg-card px-2 text-[11px] shadow-sm outline-none"
                  >
                    <option value="AMBIENT">{t("ambient")}</option>
                    <option value="CHILLED">{t("chilled")}</option>
                    <option value="FROZEN">{t("frozen")}</option>
                    <option value="CONTROLLED">{t("controlled")}</option>
                  </select>
                </div>
              </div>

              {hazardous ? (
                <div className="flex flex-col gap-1.5 md:col-span-12">
                  <label className="text-[11px] text-muted-foreground">
                    {t("dangerousGoodsWhat")}
                  </label>
                  <textarea
                    required
                    value={hazardousDescription}
                    onChange={(e) => setHazardousDescription(e.target.value)}
                    rows={3}
                    className="w-full rounded-lg bg-card px-3 py-2 text-sm shadow-sm outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
                    placeholder={t("dangerousGoodsPlaceholder")}
                  />
                </div>
              ) : null}

              <label className="flex cursor-pointer items-center gap-2 text-sm md:col-span-12">
                <input
                  type="checkbox"
                  checked={forkliftRequired}
                  onChange={(e) => setForkliftRequired(e.target.checked)}
                  className="size-4 rounded accent-[var(--brand-dark)]"
                />
                {t("forkliftRequired")}
              </label>

              <div className="flex items-center justify-between rounded-lg bg-surface-low p-2 md:col-span-12">
                <div>
                  <p className="text-sm font-semibold">{t("refrigeratedLoad")}</p>
                  <p className="text-xs text-muted-foreground">
                    {t("refrigeratedLoadHint")}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={refrigerated || tempControl !== "AMBIENT" || bodyType === "FRIGO"}
                  onClick={() => {
                    const next = !(refrigerated || tempControl !== "AMBIENT" || bodyType === "FRIGO");
                    setRefrigerated(next);
                    if (next) setTempReportRequired(true);
                    if (!next) setTempControl("AMBIENT");
                  }}
                  className={cn(
                    "relative h-6 w-11 rounded-full transition-colors",
                    refrigerated || tempControl !== "AMBIENT" || bodyType === "FRIGO"
                      ? "bg-primary"
                      : "bg-outline",
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 left-0.5 size-5 rounded-full bg-white transition-transform",
                      (refrigerated || tempControl !== "AMBIENT" || bodyType === "FRIGO") &&
                        "translate-x-5",
                    )}
                  />
                </button>
              </div>

              {refrigerated || tempControl !== "AMBIENT" || bodyType === "FRIGO" ? (
                <label className="flex cursor-pointer items-start gap-2 text-sm md:col-span-12">
                  <input
                    type="checkbox"
                    checked={tempReportRequired}
                    onChange={(e) => setTempReportRequired(e.target.checked)}
                    className="mt-0.5 size-4 rounded accent-[var(--brand-dark)]"
                  />
                  <span>
                    {t("tempReportRequired")}
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {t("tempReportRequiredHint")}
                    </span>
                  </span>
                </label>
              ) : null}
            </div>
          </section>

          <section className="flex flex-col gap-6 rounded-xl bg-card p-6 shadow-sm">
            <div className="flex items-start justify-between pb-2">
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-surface-low text-primary">
                  <Truck className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{t("sectionVehicle")}</h2>
                  <p className="text-xs text-muted-foreground">
                    {t("sectionVehicleHint")}
                  </p>
                </div>
              </div>
              <div className="inline-flex rounded-lg bg-surface-container p-1">
                <button
                  type="button"
                  onClick={() => setMode("FTL")}
                  className={cn(
                    "rounded px-3 py-1 text-xs",
                    mode === "FTL"
                      ? "bg-card font-bold shadow-sm"
                      : "text-muted-foreground",
                  )}
                >
                  {t("ftl")}
                </button>
                <button
                  type="button"
                  onClick={() => setMode("LTL")}
                  className={cn(
                    "rounded px-3 py-1 text-xs",
                    mode === "LTL"
                      ? "bg-card font-bold shadow-sm"
                      : "text-muted-foreground",
                  )}
                >
                  {t("ltl")}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {BODY_TYPES.map((b) => (
                <label
                  key={b.value}
                  className={cn(
                    "relative flex cursor-pointer items-center gap-2 rounded-lg bg-surface-low p-4 transition-all hover:bg-surface-container",
                    bodyType === b.value && "ring-2 ring-primary-container",
                  )}
                >
                  <input
                    type="radio"
                    name="bodyType"
                    value={b.value}
                    checked={bodyType === b.value}
                    onChange={() => {
                      setBodyType(b.value);
                      if (b.value === "FRIGO") {
                        setRefrigerated(true);
                        setTempReportRequired(true);
                      }
                    }}
                    className="size-4 accent-[var(--brand-dark)]"
                  />
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">{t(b.labelKey)}</span>
                    <span className="text-xs text-muted-foreground">{t(b.hintKey)}</span>
                  </div>
                </label>
              ))}
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={loadingHelp}
                onChange={(e) => setLoadingHelp(e.target.checked)}
                className="size-4 rounded accent-[var(--brand-dark)]"
              />
              {t("loadingHelp")}
            </label>
          </section>

          <section className="flex flex-col gap-6 rounded-xl bg-card p-6 shadow-sm">
            <div className="flex items-start justify-between pb-2">
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg bg-surface-low text-primary">
                  <Wallet className="size-5" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">{t("sectionPrice")}</h2>
                  <p className="text-xs text-muted-foreground">
                    {t("sectionPriceHint")}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 rounded bg-surface-container px-2 py-1 text-[11px] text-muted-foreground">
                <CheckCircle2 className="size-4 text-success" />
                {t("reviewBeforeOpen")}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
              <div className="flex flex-col gap-1 md:col-span-6">
                <label className="text-[11px] font-medium text-muted-foreground">
                  {t("price")}
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 font-mono text-xs font-bold text-muted-foreground">
                    €
                  </span>
                  <input
                    required
                    type="number"
                    step={1}
                    min={1}
                    value={targetRate}
                    onChange={(e) => setTargetRate(Number(e.target.value) || 0)}
                    className="h-11 w-full rounded-lg bg-card pr-3 pl-8 font-mono text-xl font-bold shadow-sm outline-none ring-1 ring-border focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="flex flex-col justify-end gap-2 md:col-span-6">
                <p className="rounded-lg bg-surface-low p-3 text-xs text-muted-foreground">
                  {t("priceHint")}
                </p>
              </div>
            </div>
          </section>

          {error ? (
            <p className="text-sm text-destructive">{error}</p>
          ) : null}

          <div className="flex flex-wrap gap-2 xl:hidden">
            <button
              type="submit"
              disabled={!!loading}
              className="inline-flex h-12 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary-container px-4 text-sm font-bold text-on-primary-container shadow-md disabled:opacity-50"
            >
              <Rocket className="size-5" />
              {loading === "publish" ? t("submitting") : t("submit")}
            </button>
            <button
              type="button"
              disabled={!!loading}
              onClick={() => void submit(false)}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-surface-container px-4 text-xs font-semibold disabled:opacity-50"
            >
              <Bookmark className="size-4" />
              {t("saveDraft")}
            </button>
          </div>
        </form>

        <aside className="sticky top-20 flex flex-col gap-6 xl:col-span-4">
          <div className="flex flex-col gap-6 rounded-xl bg-card p-6 shadow-md">
            <div className="flex items-center justify-between border-b border-surface-container pb-2">
              <span className="text-sm font-bold tracking-wider uppercase">
                {t("summary")}
              </span>
            </div>

            <div className="relative flex h-44 flex-col justify-between overflow-hidden rounded-lg bg-surface-container p-3">
              <div className="z-10 flex items-center justify-between">
                <span className="rounded bg-foreground/85 px-2 py-1 font-mono text-[11px] font-bold text-surface backdrop-blur-sm">
                  {originPreview.city.slice(0, 12)} → {destPreview.city.slice(0, 12)}
                </span>
              </div>
              <div className="z-10 flex w-full items-center justify-between px-2">
                <div className="flex flex-col items-center">
                  <div className="flex size-8 items-center justify-center rounded-full bg-foreground text-[11px] font-bold text-surface shadow-md">
                    {originPreview.country}
                  </div>
                  <span className="mt-1 rounded bg-card/90 px-1 text-[11px] font-bold">
                    {originPreview.city}
                  </span>
                </div>
                <div className="relative mx-3 flex h-1.5 flex-1 items-center rounded-full bg-primary/40">
                  <div className="h-full w-full rounded-full bg-primary/30" />
                </div>
                <div className="flex flex-col items-center">
                  <div className="flex size-8 items-center justify-center rounded-full bg-foreground text-[11px] font-bold text-surface shadow-md">
                    {destPreview.country}
                  </div>
                  <span className="mt-1 rounded bg-card/90 px-1 text-[11px] font-bold">
                    {destPreview.city}
                  </span>
                </div>
              </div>
              <div className="z-10 flex items-center justify-between rounded bg-card/80 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                <span>
                  {tc("pickup")} {pickupDate} {pickupTime}
                </span>
                <span>
                  {tc("delivery")} {deliveryDate} {deliveryTime}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 rounded-lg bg-surface-low p-4">
              <div className="mt-1 flex items-baseline justify-between">
                <span className="text-xs text-muted-foreground">{t("yourPrice")}</span>
                <span className="font-mono text-base font-bold">
                  {formatEuro(targetRate)}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between border-b border-surface-container py-1">
                <span className="text-muted-foreground">{t("palletsLabel")}</span>
                <span className="font-mono font-semibold">
                  {ts("palletCount", { count: palletCount })}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-surface-container py-1">
                <span className="text-muted-foreground">{t("weightLabel")}</span>
                <span className="font-mono font-semibold">
                  {weightKg.toLocaleString(tag)} {tc("kg")} ({mode === "FTL" ? t("ftl") : t("ltl")})
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-surface-container py-1">
                <span className="text-muted-foreground">{t("vehicle")}</span>
                <span className="font-semibold">{trailerLabel}</span>
              </div>
              <div className="flex items-center justify-between border-b border-surface-container py-1">
                <span className="text-muted-foreground">{t("dimensions")}</span>
                <span className="font-mono font-semibold">
                  {lengthCm} × {widthCm} × {heightCm} cm
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-muted-foreground">{t("temperature")}</span>
                <span className="font-semibold text-success">
                  {tempLabel}
                  {hazardous ? ` · ${t("adr")}` : ` · ${t("nonHazardous")}`}
                  {forkliftRequired ? ` · ${t("forkliftShort")}` : ""}
                </span>
              </div>
            </div>

            <div className="hidden flex-col gap-2 pt-1 xl:flex">
              <button
                type="button"
                disabled={!!loading}
                onClick={() => void submit(true)}
                className="flex h-12 w-full items-center justify-center gap-1.5 rounded-lg bg-primary-container text-sm font-bold text-on-primary-container shadow-md transition-all hover:bg-brand-light active:scale-[0.98] disabled:opacity-50"
              >
                <Rocket className="size-5" />
                {loading === "publish" ? t("submitting") : t("submit")}
              </button>
              <button
                type="button"
                disabled={!!loading}
                onClick={() => void submit(false)}
                className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-surface-container text-xs font-semibold transition-all hover:bg-surface-high disabled:opacity-50"
              >
                <Bookmark className="size-[18px]" />
                {loading === "draft" ? tc("saving") : t("saveDraft")}
              </button>
            </div>

            <div className="flex flex-col gap-1 rounded-lg bg-surface-low p-2 text-[11px] leading-relaxed text-muted-foreground">
              <p>{t("priceHint")}</p>
              <p>{ts("settlement")}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
