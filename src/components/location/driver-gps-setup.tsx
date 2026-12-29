"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { translateApiError } from "@/lib/api-error";
import {
  TraccarSetupPanel,
  type TraccarSetupCreds,
} from "@/components/location/traccar-setup-panel";

export function DriverGpsSetup({
  driverId,
  driverName,
}: {
  driverId: string;
  driverName: string;
}) {
  const { push } = useToast();
  const t = useTranslations("gps");
  const te = useTranslations("apiErrors");
  const [loading, setLoading] = useState(false);
  const [creds, setCreds] = useState<TraccarSetupCreds | null>(null);

  async function rotate() {
    setLoading(true);
    try {
      const res = await fetch(`/api/fleet/drivers/${driverId}/ingest-token`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        push(translateApiError(te, data.error, t("createLinkFailed")), "error");
        return;
      }
      setCreds({
        serverUrl: data.serverUrl,
        token: data.token,
        deviceIdentifier: data.deviceIdentifier || data.token,
        gpsLoggerUrl: data.gpsLoggerUrl,
        deepLink: data.deepLink,
        androidIntent: data.androidIntent,
        qrUrl: data.qrUrl,
        storeUrl: data.storeUrl || "https://www.traccar.org/client/",
      });
      push(t("linkReady"), "success");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface-low p-3">
      <div>
        <p className="text-xs font-bold">{t("deviceLink")}</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          {t("deviceHint", { name: driverName })}
        </p>
      </div>

      <Button
        size="sm"
        variant="outline"
        className="gap-1.5 text-xs"
        disabled={loading}
        onClick={() => void rotate()}
      >
        <RefreshCw className="size-3.5" />
        {loading ? t("creating") : creds ? t("rotateGps") : t("showLink")}
      </Button>

      {creds ? (
        <TraccarSetupPanel creds={creds} />
      ) : (
        <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <Link2 className="size-3.5" />
          {t("revealHint")}
        </p>
      )}
    </div>
  );
}
