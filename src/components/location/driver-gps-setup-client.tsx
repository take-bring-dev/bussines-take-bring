"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Loader2,
  MapPin,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  TraccarSetupPanel,
  type TraccarSetupCreds,
} from "@/components/location/traccar-setup-panel";
import {
  getCurrentPosition,
  postLocation,
  requestLocationPermission,
} from "@/lib/geo";

type StatusPayload = {
  needsSetup: boolean;
  hasToken: boolean;
  trackingEnabled: boolean;
  lastPingAt: string | null;
  lastSource: string | null;
  fresh: boolean;
  freshWindowMs: number;
  gps: TraccarSetupCreds | null;
};

export function DriverGpsSetupClient() {
  const router = useRouter();
  const { push } = useToast();
  const [data, setData] = useState<StatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [pinging, setPinging] = useState(false);
  const [rotating, setRotating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/driver/gps-setup");
      const json = await res.json();
      if (!res.ok) {
        push(json.error || "Could not load GPS setup", "error");
        return;
      }
      setData(json);
      if (!json.needsSetup) {
        router.replace("/c/loads");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }, [push, router]);

  useEffect(() => {
    void load();
    const t = setInterval(() => void load(), 20_000);
    return () => clearInterval(t);
  }, [load]);

  async function pingNow() {
    setPinging(true);
    try {
      const ok = await requestLocationPermission();
      if (!ok) {
        push("Allow location in the browser first", "error");
        return;
      }
      const pos = await getCurrentPosition();
      if (!pos) {
        push("Could not read GPS", "error");
        return;
      }
      await postLocation({ ...pos, source: "pwa-setup" });
      push("In-app location sent", "success");
      await load();
    } catch {
      push("Location update failed", "error");
    } finally {
      setPinging(false);
    }
  }

  async function rotate() {
    setRotating(true);
    try {
      const res = await fetch("/api/driver/gps-setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rotate: true }),
      });
      const json = await res.json();
      if (!res.ok) {
        push(json.error || "Rotate failed", "error");
        return;
      }
      setData((prev) =>
        prev
          ? {
              ...prev,
              ...json.status,
              gps: json.gps,
              freshWindowMs: prev.freshWindowMs,
            }
          : null,
      );
      push("New GPS link ready — open Traccar again", "success");
    } finally {
      setRotating(false);
    }
  }

  if (loading && !data) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading GPS setup…
      </p>
    );
  }
  if (!data) return null;

  const mins = Math.round(data.freshWindowMs / 60_000);

  return (
    <div className="space-y-5">
      <div
        className={
          data.fresh
            ? "rounded-lg border border-success/30 bg-success-container/40 p-3 text-sm"
            : "rounded-lg border border-destructive/30 bg-error-container/50 p-3 text-sm"
        }
      >
        <p className="flex items-center gap-2 font-semibold">
          {data.fresh ? (
            <CheckCircle2 className="size-4 text-success" />
          ) : (
            <ShieldAlert className="size-4 text-destructive" />
          )}
          {data.fresh
            ? "GPS is live — you can use jobs"
            : "GPS required before you can use the driver app"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Last ping:{" "}
          {data.lastPingAt
            ? `${new Date(data.lastPingAt).toLocaleString()} (${data.lastSource || "—"})`
            : "never"}
          . Must be within the last {mins} minutes (in-app or Traccar).
        </p>
      </div>

      <section className="space-y-3 rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-bold">Step 1 — In-app tracking (app open)</h2>
        <p className="text-xs text-muted-foreground">
          While TBD is open, we send your phone GPS to the fleet. Tap below to
          allow location and send a test ping.
        </p>
        <Button
          type="button"
          variant="outline"
          className="gap-1.5"
          disabled={pinging}
          onClick={() => void pingNow()}
        >
          {pinging ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <MapPin className="size-4" />
          )}
          Send location now
        </Button>
      </section>

      <section className="space-y-3 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">
            Step 2 — Traccar (app closed fallback)
          </h2>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="gap-1 text-xs"
            disabled={rotating}
            onClick={() => void rotate()}
          >
            <RefreshCw className="size-3.5" />
            Rotate link
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">
          One tap opens Traccar Client with Server URL + Device id filled. Keep
          Traccar running on trips so carrier / shipper / admin still see you
          when TBD is closed.
        </p>
        {data.gps ? (
          <TraccarSetupPanel creds={data.gps} />
        ) : (
          <p className="text-xs text-muted-foreground">No GPS credentials yet.</p>
        )}
      </section>

      <Button
        type="button"
        variant="outline"
        className="w-full gap-1.5"
        onClick={() => void load()}
      >
        <RefreshCw className="size-4" />
        Recheck GPS status
      </Button>
    </div>
  );
}
