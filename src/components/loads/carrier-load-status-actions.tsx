"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckCircle2, PackageCheck, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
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
}: {
  loadId: string;
  loadStatus: string;
  bidAccepted: boolean;
  className?: string;
}) {
  const router = useRouter();
  const { push } = useToast();
  const t = useTranslations("carrier");
  const tc = useTranslations("common");
  const te = useTranslations("apiErrors");
  const [pending, setPending] = useState<Action | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!bidAccepted) return null;

  const canStart =
    loadStatus === "ASSIGNED" || loadStatus === "OFFER_SELECTED";
  const canDeliver = loadStatus === "IN_TRANSIT";
  const done = loadStatus === "DELIVERED";

  if (!canStart && !canDeliver && !done) return null;

  async function confirm() {
    if (!pending) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/loads/${loadId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: pending }),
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
