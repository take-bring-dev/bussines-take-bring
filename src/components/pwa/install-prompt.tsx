"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Download, Share, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const STORAGE_KEY = "tbd-pwa-install-dismissed";

function isStandalone() {
  if (typeof window === "undefined") return true;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    ("standalone" in navigator &&
      Boolean((navigator as Navigator & { standalone?: boolean }).standalone))
  );
}

function isMobileViewport() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(max-width: 768px)").matches ||
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
  );
}

function isIos() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

export function PwaInstallPrompt() {
  const t = useTranslations("pwa");
  const tc = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [iosMode, setIosMode] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    if (!isMobileViewport()) return;
    if (localStorage.getItem(STORAGE_KEY) === "1") return;

    const ios = isIos();
    setIosMode(ios);

    if ("serviceWorker" in navigator) {
      void navigator.serviceWorker
        .register("/firebase-messaging-sw.js", { scope: "/" })
        .catch(() => undefined);
    }

    const onBip = (e: Event) => {
      e.preventDefault();
      setDeferred(e as BeforeInstallPromptEvent);
      setOpen(true);
    };
    window.addEventListener("beforeinstallprompt", onBip);

    const timer = window.setTimeout(() => {
      setOpen(true);
    }, 1600);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBip);
      window.clearTimeout(timer);
    };
  }, []);

  function dismiss() {
    localStorage.setItem(STORAGE_KEY, "1");
    setOpen(false);
  }

  async function install() {
    if (!deferred) {
      setIosMode(true);
      return;
    }
    setBusy(true);
    try {
      await deferred.prompt();
      const choice = await deferred.userChoice;
      if (choice.outcome === "accepted") {
        localStorage.setItem(STORAGE_KEY, "1");
        setOpen(false);
      }
    } finally {
      setBusy(false);
      setDeferred(null);
    }
  }

  if (!open) return null;

  const canNativeInstall = Boolean(deferred);

  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center">
      <button
        type="button"
        aria-label={tc("close")}
        className="absolute inset-0 bg-[#1A1F16]/45 backdrop-blur-[1px]"
        onClick={dismiss}
      />
      <div
        role="dialog"
        aria-modal
        aria-label={t("installTitle")}
        className={cn(
          "relative z-10 w-full max-w-md rounded-t-2xl border border-border bg-card p-5 shadow-2xl sm:rounded-2xl",
          "pb-[max(1.25rem,env(safe-area-inset-bottom))]",
        )}
      >
        <button
          type="button"
          onClick={dismiss}
          className="absolute top-3 right-3 rounded-lg p-1.5 text-muted-foreground hover:bg-surface-low"
          aria-label={tc("close")}
        >
          <X className="size-4" />
        </button>

        <div className="flex items-start gap-3 pr-6">
          <Image
            src="/images/icon-192.png"
            alt={brand.name}
            width={56}
            height={56}
            className="size-14 rounded-2xl shadow-sm"
            priority
          />
          <div>
            <p className="text-lg font-bold tracking-tight">{t("installTitle")}</p>
            <p className="mt-0.5 text-xs font-semibold text-primary">
              {brand.fullName}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{t("installBody")}</p>
          </div>
        </div>

        {(iosMode || !canNativeInstall) && (
          <div className="mt-4 space-y-2 rounded-xl border border-border bg-surface-low p-3 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground">
              {iosMode ? t("iosTitle") : t("browserTitle")}
            </p>
            {iosMode ? (
              <ol className="list-decimal space-y-1 pl-4">
                <li>
                  {t("tapShare")}{" "}
                  <Share className="mx-0.5 inline size-3.5 text-foreground" />
                </li>
                <li>{t("addHome")}</li>
                <li>{t("tapAdd")}</li>
              </ol>
            ) : (
              <p>{t("browserInstall")}</p>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          {canNativeInstall ? (
            <button
              type="button"
              disabled={busy}
              onClick={() => void install()}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-primary-container px-4 text-sm font-bold text-on-primary-container disabled:opacity-50"
            >
              <Download className="size-4" />
              {busy ? t("installing") : t("install")}
            </button>
          ) : (
            <button
              type="button"
              onClick={dismiss}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-primary-container px-4 text-sm font-bold text-on-primary-container"
            >
              {tc("gotIt")}
            </button>
          )}
          <button
            type="button"
            onClick={dismiss}
            className="inline-flex h-11 flex-1 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-semibold"
          >
            {tc("notNow")}
          </button>
        </div>
      </div>
    </div>
  );
}
