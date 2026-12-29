"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { CheckCircle2, Loader2, RefreshCw, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  TraccarSetupPanel,
  type TraccarSetupCreds,
} from "@/components/location/traccar-setup-panel";
import { translateApiError } from "@/lib/api-error";

type StatusPayload = {
  configured: boolean;
  needsSetup: boolean;
  gps: TraccarSetupCreds | null;
};

export function TraccarLockClient({ homeHref }: { homeHref: string }) {
  const router = useRouter();
  const { push } = useToast();
  const t = useTranslations("gps");
  const te = useTranslations("apiErrors");
  const [data, setData] = useState<StatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [rotating, setRotating] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/driver/gps-setup");
      const json = await res.json();
      if (!res.ok) {
        push(translateApiError(te, json.error, t("loadFailed")), "error");
        return;
      }
      setData(json);
      if (json.configured) {
        router.replace(homeHref);
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }, [homeHref, push, router, t, te]);

  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 8_000);
    return () => clearInterval(timer);
  }, [load]);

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

  return (
    <div className="space-y-5">
      <div
        className={
          data.configured
            ? "rounded-lg border border-success/30 bg-success-container/40 p-3 text-sm"
            : "rounded-lg border border-destructive/30 bg-error-container/50 p-3 text-sm"
        }
      >
        <p className="flex items-center gap-2 font-semibold">
          {data.configured ? (
            <CheckCircle2 className="size-4 text-success" />
          ) : (
            <ShieldAlert className="size-4 text-destructive" />
          )}
          {data.configured ? t("traccarReady") : t("traccarRequired")}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{t("traccarWait")}</p>
      </div>

      <section className="space-y-3 rounded-lg border border-border bg-card p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold">{t("traccarStepTitle")}</h2>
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
        <p className="text-xs text-muted-foreground">{t("traccarStepBody")}</p>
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
        {t("recheckTraccar")}
      </Button>
    </div>
  );
}
