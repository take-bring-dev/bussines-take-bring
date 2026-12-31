"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckCircle2, PackageCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { translateApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

type Action = "IN_TRANSIT" | "DELIVERED";

export function CarrierLoadStatusActions({
  loadId,
  loadStatus,
  bidAccepted,
  className,
  refrigerated = false,
  temperatureReportRequired = false,
  temperatureReportAt = null,
}: {
  loadId: string;
  loadStatus: string;
  bidAccepted: boolean;
  className?: string;
  refrigerated?: boolean;
  temperatureReportRequired?: boolean;
  temperatureReportAt?: string | Date | null;
}) {
  const router = useRouter();
  const { push } = useToast();
  const t = useTranslations("carrier");
  const tc = useTranslations("common");
  const te = useTranslations("apiErrors");
  const [pending, setPending] = useState<Action | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deliveryTempC, setDeliveryTempC] = useState("");
  const [temperatureLogs, setTemperatureLogs] = useState("");
  const [file, setFile] = useState<File | null>(null);

  if (!bidAccepted) return null;

  const canStart =
    loadStatus === "ASSIGNED" || loadStatus === "OFFER_SELECTED";
  const canDeliver = loadStatus === "IN_TRANSIT";
  const done = loadStatus === "DELIVERED";
  const needsReportFields =
    pending === "DELIVERED" && (refrigerated || temperatureReportRequired);

  if (!canStart && !canDeliver && !done) return null;

  async function confirm() {
    if (!pending) return;
    setError(null);
    setLoading(true);
    try {
      if (pending === "DELIVERED" && (refrigerated || temperatureReportRequired)) {
        if (temperatureReportRequired && !deliveryTempC && !temperatureReportAt) {
          setError(t("needTempReport"));
          return;
        }
        if (deliveryTempC || file || temperatureLogs.trim()) {
          const form = new FormData();
          form.set("deliveryTempC", deliveryTempC);
          form.set("temperatureLogs", temperatureLogs);
          if (file) form.set("file", file);
          const reportRes = await fetch(`/api/loads/${loadId}/temperature-report`, {
            method: "POST",
            body: form,
          });
          const reportData = await reportRes.json().catch(() => ({}));
          if (!reportRes.ok) {
            setError(
              translateApiError(te, reportData.error, t("tempReportFailed")),
            );
            return;
          }
        }
      }

      const res = await fetch(`/api/loads/${loadId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: pending,
          ...(pending === "DELIVERED" && deliveryTempC
            ? {
                deliveryTempC: Number(deliveryTempC),
                temperatureLogs: temperatureLogs.trim() || undefined,
              }
            : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(translateApiError(te, data.error, t("updateFailed")));
        return;
      }
      setPending(null);
      push(
        pending === "IN_TRANSIT" ? t("markedPickup") : t("markedDelivered"),
        "success",
      );
      router.refresh();
    } catch {
      setError(tc("networkError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {canStart ? (
        <button
          type="button"
          onClick={() => setPending("IN_TRANSIT")}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-primary-container px-3 text-xs font-bold text-on-primary-container shadow-sm transition-colors hover:bg-brand-light"
        >
          <Truck className="size-4" />
          {t("markPickup")}
        </button>
      ) : null}

      {canDeliver ? (
        <button
          type="button"
          onClick={() => setPending("DELIVERED")}
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-success px-3 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90"
        >
          <PackageCheck className="size-4" />
          {t("markDelivered")}
        </button>
      ) : null}

      {done ? (
        <div className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-success-container/50 px-3 py-2.5 text-xs font-bold text-success">
          <CheckCircle2 className="size-4" />
          {t("transferComplete")}
        </div>
      ) : null}

      {loadStatus === "IN_TRANSIT" ? (
        <p className="text-center text-[11px] text-muted-foreground">
          {t("onRoadHint")}
        </p>
      ) : null}

      <Sheet
        open={pending != null}
        onClose={() => {
          if (!loading) {
            setPending(null);
            setError(null);
          }
        }}
        title={
          pending === "IN_TRANSIT"
            ? t("pickupConfirmTitle")
            : t("deliverConfirmTitle")
        }
      >
        <p className="text-sm text-muted-foreground">
          {pending === "IN_TRANSIT"
            ? t("pickupConfirmBody")
            : t("deliverConfirmBody")}
        </p>
        {needsReportFields ? (
          <div className="mt-4 space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor={`temp-${loadId}`}>{t("deliveryTemp")}</Label>
              <Input
                id={`temp-${loadId}`}
                type="number"
                step="0.1"
                value={deliveryTempC}
                onChange={(e) => setDeliveryTempC(e.target.value)}
                placeholder="4.0"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`logs-${loadId}`}>{t("temperatureLogs")}</Label>
              <textarea
                id={`logs-${loadId}`}
                value={temperatureLogs}
                onChange={(e) => setTemperatureLogs(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                placeholder={t("temperatureLogsHint")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={`file-${loadId}`}>{t("tempReportFile")}</Label>
              <Input
                id={`file-${loadId}`}
                type="file"
                accept=".pdf,image/jpeg,image/png,image/webp"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            {temperatureReportRequired ? (
              <p className="text-xs text-muted-foreground">{t("tempReportNeeded")}</p>
            ) : (
              <p className="text-xs text-muted-foreground">{t("tempReportOptional")}</p>
            )}
          </div>
        ) : null}
        {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}
        <div className="mt-5 flex gap-2">
          <Button className="flex-1" disabled={loading} onClick={() => void confirm()}>
            {loading
              ? t("updating")
              : pending === "IN_TRANSIT"
                ? t("confirmPickup")
                : t("confirmDelivery")}
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            disabled={loading}
            onClick={() => {
              setPending(null);
              setError(null);
            }}
          >
            {tc("cancel")}
          </Button>
        </div>
      </Sheet>
    </div>
  );
}
