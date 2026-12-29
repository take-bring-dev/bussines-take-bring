"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Bell, X } from "lucide-react";
import { AllowNotificationsButton } from "@/components/notifications/allow-notifications-button";
import { LiveNotifications } from "@/components/notifications/live-notifications";
import { cn } from "@/lib/utils";

export function NotificationsDrawer({
  open,
  onClose,
  title,
  description,
  onUnreadChange,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  onUnreadChange?: (count: number) => void;
}) {
  const t = useTranslations("notifications");
  const tc = useTranslations("common");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  const heading = title || t("title");
  const sub = description || t("empty");

  return (
    <div
      className={cn(
        "fixed inset-0 z-[80] transition-[visibility] duration-300",
        open ? "visible" : "invisible pointer-events-none",
      )}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label={tc("close")}
        className={cn(
          "absolute inset-0 bg-[#1A1F16]/40 backdrop-blur-[1px] transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0",
        )}
        onClick={onClose}
      />

      <aside
        role="dialog"
        aria-modal
        aria-label={heading}
        className={cn(
          "absolute inset-y-0 right-0 flex w-full max-w-full flex-col bg-card shadow-2xl transition-transform duration-300 ease-out",
          "sm:max-w-md sm:border-l sm:border-border",
          open ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:h-16">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
              <Bell className="size-4" />
            </span>
            <div className="min-w-0">
              <h2 className="truncate text-base font-bold tracking-tight sm:text-lg">
                {heading}
              </h2>
              <p className="truncate text-[11px] text-muted-foreground">{sub}</p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <AllowNotificationsButton />
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface-low px-3 text-sm font-semibold text-foreground transition-colors hover:bg-surface-high"
              aria-label={tc("close")}
            >
              <X className="size-4" />
              <span>{tc("close")}</span>
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {open ? (
            <LiveNotifications
              onNavigate={onClose}
              onUnreadChange={onUnreadChange}
            />
          ) : null}
        </div>
      </aside>
    </div>
  );
}
