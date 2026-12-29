"use client";

import { useTranslations } from "next-intl";
import { Copy, ExternalLink, QrCode, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export type TraccarSetupCreds = {
  serverUrl: string;
  token: string;
  deviceIdentifier?: string;
  gpsLoggerUrl: string;
  deepLink: string;
  androidIntent: string;
  qrUrl: string;
  storeUrl: string;
};

export function TraccarSetupPanel({
  creds,
  title,
}: {
  creds: TraccarSetupCreds;
  title?: string;
}) {
  const { push } = useToast();
  const t = useTranslations("gps");
  const token = creds.deviceIdentifier || creds.token;
  const heading = title || t("openTraccar");

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      push(t("copied", { label }), "success");
    } catch {
      push(t("copyFailed"), "error");
    }
  }

  function openTraccar() {
    const ua = navigator.userAgent || "";
    const isAndroid = /Android/i.test(ua);
    window.location.href = isAndroid ? creds.androidIntent : creds.deepLink;
  }

  return (
    <div className="space-y-3">
      <p className="rounded-md border border-border bg-surface-low px-2.5 py-2 text-[11px] text-muted-foreground">
        {t("publicUrlHint")}
      </p>

      <Button
        type="button"
        className="h-12 w-full gap-2 bg-[#ABC629] text-sm font-bold text-[#151E10] hover:bg-[#8FA622]"
        onClick={openTraccar}
      >
        <Smartphone className="size-4" />
        {heading}
      </Button>

      <div className="flex flex-wrap items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={creds.qrUrl}
          alt={t("qrAlt")}
          width={120}
          height={120}
          className="rounded-lg border border-border bg-white p-1"
        />
        <div className="min-w-0 flex-1 space-y-2 text-[11px] text-muted-foreground">
          <p className="inline-flex items-center gap-1 font-semibold text-foreground">
            <QrCode className="size-3.5" />
            {t("scanIfFail")}
          </p>
          <ol className="list-decimal space-y-1 pl-4">
            <li>
              {t("install")}{" "}
              <a
                className="font-semibold text-brand-hover underline"
                href={creds.storeUrl}
                target="_blank"
                rel="noreferrer"
              >
                Traccar Client
              </a>
            </li>
            <li>{t("tapButton")}</li>
            <li>{t("allowAlways")}</li>
            <li>{t("startService")}</li>
          </ol>
          <a
            href={creds.storeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-brand-hover underline"
          >
            {t("getClient")} <ExternalLink className="size-3" />
          </a>
        </div>
      </div>

      <Field
        label={t("serverUrl")}
        value={creds.serverUrl}
        copyLabel={t("copy")}
        onCopy={() => void copy(creds.serverUrl, t("serverUrl"))}
      />
      <Field
        label={t("deviceId")}
        value={token}
        copyLabel={t("copy")}
        onCopy={() => void copy(token, t("deviceId"))}
      />
      <Field
        label={t("loggerUrl")}
        value={creds.gpsLoggerUrl}
        copyLabel={t("copy")}
        onCopy={() => void copy(creds.gpsLoggerUrl, t("loggerUrl"))}
      />
    </div>
  );
}

function Field({
  label,
  value,
  copyLabel,
  onCopy,
}: {
  label: string;
  value: string;
  copyLabel: string;
  onCopy: () => void;
}) {
  return (
    <div className="rounded-md border border-border bg-card p-2 text-[11px]">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-semibold text-foreground">{label}</span>
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
        >
          <Copy className="size-3" />
          {copyLabel}
        </button>
      </div>
      <p className="break-all font-mono text-[10px] leading-relaxed text-muted-foreground">
        {value}
      </p>
    </div>
  );
}
