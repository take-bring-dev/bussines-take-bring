"use client";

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
  title = "Open Traccar (auto-fill)",
}: {
  creds: TraccarSetupCreds;
  title?: string;
}) {
  const { push } = useToast();
  const token = creds.deviceIdentifier || creds.token;

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      push(`${label} copied`, "success");
    } catch {
      push("Copy failed", "error");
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
        Phone must use a <strong className="text-foreground">public</strong>{" "}
        Server URL (production), not localhost — otherwise shipper/admin maps
        stay empty.
      </p>

      <Button
        type="button"
        className="h-12 w-full gap-2 bg-[#ABC629] text-sm font-bold text-[#151E10] hover:bg-[#8FA622]"
        onClick={openTraccar}
      >
        <Smartphone className="size-4" />
        {title}
      </Button>

      <div className="flex flex-wrap items-start gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={creds.qrUrl}
          alt="Traccar config QR"
          width={120}
          height={120}
          className="rounded-lg border border-border bg-white p-1"
        />
        <div className="min-w-0 flex-1 space-y-2 text-[11px] text-muted-foreground">
          <p className="inline-flex items-center gap-1 font-semibold text-foreground">
            <QrCode className="size-3.5" />
            Scan with phone if one-tap fails
          </p>
          <ol className="list-decimal space-y-1 pl-4">
            <li>
              Install{" "}
              <a
                className="font-semibold text-brand-hover underline"
                href={creds.storeUrl}
                target="_blank"
                rel="noreferrer"
              >
                Traccar Client
              </a>
            </li>
            <li>Tap the lime button (autofills URL + device id)</li>
            <li>Allow location Always · unrestricted battery</li>
            <li>Start the service — keeps GPS when TBD is closed</li>
          </ol>
          <a
            href={creds.storeUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-medium text-brand-hover underline"
          >
            Get Traccar Client <ExternalLink className="size-3" />
          </a>
        </div>
      </div>

      <Field
        label="Server URL"
        value={creds.serverUrl}
        onCopy={() => void copy(creds.serverUrl, "Server URL")}
      />
      <Field
        label="Device identifier"
        value={token}
        onCopy={() => void copy(token, "Device id")}
      />
      <Field
        label="GPS Logger URL (Android)"
        value={creds.gpsLoggerUrl}
        onCopy={() => void copy(creds.gpsLoggerUrl, "Logger URL")}
      />
    </div>
  );
}

function Field({
  label,
  value,
  onCopy,
}: {
  label: string;
  value: string;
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
          Copy
        </button>
      </div>
      <p className="break-all font-mono text-[10px] leading-relaxed text-muted-foreground">
        {value}
      </p>
    </div>
  );
}
