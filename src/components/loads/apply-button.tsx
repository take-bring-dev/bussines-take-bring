"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Gavel } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet } from "@/components/ui/sheet";
import { useToast } from "@/components/ui/toast";
import { translateApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

type FleetOption = {
  id: string;
  label: string;
  plateNumber?: string;
  vehicleId?: string | null;
};

export function ApplyButton({
  loadId,
  defaultPrice,
  routeLabel,
  loadRef,
  className,
  label,
  variant = "stitch",
  bidderKind = "carrier",
  refrigerated = false,
}: {
  loadId: string;
  defaultPrice?: number | null;
  routeLabel?: string;
  loadRef?: string;
  className?: string;
  label?: string;
  variant?: "default" | "stitch" | "secondary";
  bidderKind?: "carrier" | "driver";
  refrigerated?: boolean;
}) {
  const router = useRouter();
  const { push } = useToast();
  const t = useTranslations("carrier");
  const tc = useTranslations("common");
  const te = useTranslations("apiErrors");
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState(
    defaultPrice != null ? String(defaultPrice) : "",
  );
  const [message, setMessage] = useState("");
  const [vehicleId, setVehicleId] = useState("");
  const [driverId, setDriverId] = useState("");
  const [vehicles, setVehicles] = useState<FleetOption[]>([]);
  const [drivers, setDrivers] = useState<FleetOption[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    void (async () => {
      const [vRes, dRes] = await Promise.all([
        fetch("/api/fleet/vehicles"),
        fetch("/api/fleet/drivers"),
      ]);
      if (vRes.ok) {
        const j = await vRes.json();
        setVehicles(
          (j.vehicles || [])
            .filter((v: { refrigerated?: boolean }) =>
              refrigerated ? Boolean(v.refrigerated) : true,
            )
            .map(
            (v: { id: string; label: string; plateNumber: string }) => ({
              id: v.id,
              label: `${v.label} (${v.plateNumber})`,
              plateNumber: v.plateNumber,
            }),
          ),
        );
      }
      if (dRes.ok) {
        const j = await dRes.json();
        setDrivers(
          (j.drivers || [])
            .filter((d: { status: string }) => d.status !== "SUSPENDED")
            .map(
              (d: {
                id: string;
                fullName: string;
                vehicleId: string | null;
              }) => ({
                id: d.id,
                label: d.fullName,
                vehicleId: d.vehicleId,
              }),
            ),
        );
      }
    })();
  }, [open, refrigerated]);

  const showFleetAssign =
    bidderKind !== "driver" && (vehicles.length > 0 || drivers.length > 0);

  async function apply() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/loads/${loadId}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proposedPrice: Number(price),
          message: message.trim() || undefined,
          vehicleId: vehicleId || undefined,
          driverId: driverId || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(translateApiError(te, data.error, t("applyFailed")));
        return;
      }
      setOpen(false);
      setMessage("");
      push(bidderKind === "driver" ? t("driverSent") : t("carrierSent"), "success");
      router.push(`/c/loads/${loadId}`);
      router.refresh();
    } catch {
      setError(tc("networkError"));
    } finally {
      setLoading(false);
    }
  }

  const triggerLabel = label || t("sendOffer");

  const trigger =
    variant === "default" ? (
      <Button size="sm" onClick={() => setOpen(true)}>
        {triggerLabel}
      </Button>
    ) : (
      <button
        type="button"
        onClick={() => {
          if (defaultPrice != null && !price) setPrice(String(defaultPrice));
          setOpen(true);
        }}
        className={cn(
          "flex h-11 w-full items-center justify-center gap-1.5 rounded-lg text-sm font-bold shadow-sm transition-transform active:scale-[0.99]",
          variant === "secondary"
            ? "bg-primary text-primary-foreground hover:opacity-90"
            : "bg-primary-container text-on-primary-container hover:bg-brand-light",
          className,
        )}
      >
        <Gavel className="size-5" />
        <span>{triggerLabel}</span>
      </button>
    );

  return (
    <>
      {trigger}
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={t("offerSheetTitle")}
        description={
          routeLabel
            ? `${loadRef || ""} · ${routeLabel}`.replace(/^ · /, "")
            : t("offerSheetHint")
        }
      >
        <div className="space-y-4">
          <p className="rounded-lg bg-surface-low px-3 py-2 text-xs text-muted-foreground">
            {t("offerPrivacy")}
          </p>
          <div className="space-y-2">
            <Label htmlFor={`price-${loadId}`}>{t("priceLabel")}</Label>
            <Input
              id={`price-${loadId}`}
              type="number"
              min={1}
              step="0.01"
              placeholder="420.00"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="h-12 text-base font-bold"
            />
          </div>
          {showFleetAssign ? (
            <>
              <div className="space-y-2">
                <Label htmlFor={`driver-${loadId}`}>{t("driverOptional")}</Label>
                <select
                  id={`driver-${loadId}`}
                  className="h-12 w-full rounded-md border border-border bg-background px-3 text-sm"
                  value={driverId}
                  onChange={(e) => {
                    const id = e.target.value;
                    setDriverId(id);
                    const d = drivers.find((x) => x.id === id);
                    if (d?.vehicleId) setVehicleId(d.vehicleId);
                  }}
                >
                  <option value="">{t("assignLater")}</option>
                  {drivers.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor={`vehicle-${loadId}`}>{t("truckOptional")}</Label>
                <select
                  id={`vehicle-${loadId}`}
                  className="h-12 w-full rounded-md border border-border bg-background px-3 text-sm"
                  value={vehicleId}
                  onChange={(e) => setVehicleId(e.target.value)}
                >
                  <option value="">{t("assignLater")}</option>
                  {vehicles.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </>
          ) : bidderKind === "driver" ? (
            <p className="rounded-lg bg-surface-low px-3 py-2 text-xs text-muted-foreground">
              {t("driverBidHint")}
            </p>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor={`msg-${loadId}`}>{t("messageOptional")}</Label>
            <Input
              id={`msg-${loadId}`}
              placeholder={t("messagePlaceholder")}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="h-12"
            />
          </div>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
          <div className="flex gap-2 pt-1">
            <Button className="flex-1" disabled={loading} onClick={() => void apply()}>
              {loading ? t("sending") : t("sendOffer")}
            </Button>
            <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>
              {tc("cancel")}
            </Button>
          </div>
        </div>
      </Sheet>
    </>
  );
}
