"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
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
import { translateApiError } from "@/lib/api-error";
import { localeTag } from "@/lib/format";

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
  const t = useTranslations("gps");
  const te = useTranslations("apiErrors");
  const locale = useLocale();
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
        push(translateApiError(te, json.error, t("loadFailed")), "error");
        return;
      }
      setData(json);
      if (json.needsSetup) {
        router.replace("/traccar-setup");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }, [push, router, t, te]);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 20_000);
    return () => clearInterval(timer);
  }, [load]);

  async function pingNow() {
    setPinging(true);
    try {
      const ok = await requestLocationPermission();
      if (!ok) {
        push(t("allowLocation"), "error");
        return;
      }
      const pos = await getCurrentPosition();
      if (!pos) {
        push(t("couldNotRead"), "error");
        return;
      }
      await postLocation({ ...pos, source: "pwa-setup" });
      push(t("locationSent"), "success");
      await load();
    } catch {
      push(t("locationFailed"), "error");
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
        push(translateApiError(te, json.error, t("rotateFailed")), "error");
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
      push(t("newLinkReady"), "success");
    } finally {
      setRotating(false);
    }
  }

  if (loading && !data) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> {t("loadingSetup")}
      </p>
    );
  }
  if (!data) return null;

  const mins = Math.round(data.freshWindowMs / 60_000);
  const lastWhen = data.lastPingAt
    ? new Date(data.lastPingAt).toLocaleString(localeTag(locale))
    : t("never");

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
          {data.fresh ? t("liveOk") : t("liveRequired")}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          {t("lastPing", { when: lastWhen })} {t("withinMinutes", { mins })}
        </p>
      </div>

      <section className="space-y-3 rounded-lg border border-border bg-card p-4">
        <h2 className="text-sm font-bold">{t("step1Title")}</h2>
        <p className="text-xs text-muted-foreground">{t("step1Body")}</p>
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
          {t("sendNow")}
        </Button>
      </section>

      <section className="space-y-3 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">{t("step2Title")}</h2>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="gap-1 text-xs"
            disabled={rotating}
            onClick={() => void rotate()}
          >
            <RefreshCw className="size-3.5" />
            {t("rotateLink")}
          </Button>
        </div>
        <p className="text-xs text-muted-foreground">{t("step2Body")}</p>
        {data.gps ? (
          <TraccarSetupPanel creds={data.gps} />
        ) : (
          <p className="text-xs text-muted-foreground">{t("noCreds")}</p>
        )}
      </section>

      <Button
        type="button"
        variant="outline"
        className="w-full gap-1.5"
        onClick={() => void load()}
      >
        <RefreshCw className="size-4" />
        {t("recheck")}
      </Button>
    </div>
  );
}
