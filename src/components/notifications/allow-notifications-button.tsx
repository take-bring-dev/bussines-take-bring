"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { BellRing } from "lucide-react";
import { isPushSupported } from "@/lib/firebase-client";
import { requestAndRegisterPush } from "@/lib/push-client";
import { useToast } from "@/components/ui/toast";

export function AllowNotificationsButton() {
  const { push } = useToast();
  const t = useTranslations("notifications");
  const [permission, setPermission] = useState<
    NotificationPermission | "unsupported" | null
  >(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isPushSupported()) {
      setPermission("unsupported");
      return;
    }
    setPermission(Notification.permission);

    const sync = () => setPermission(Notification.permission);
    window.addEventListener("focus", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  if (!permission || permission === "granted" || permission === "unsupported") {
    return null;
  }

  async function allow() {
    setBusy(true);
    try {
      const res = await requestAndRegisterPush();
      if (res.ok) {
        setPermission("granted");
        push(t("enabled"), "success");
        return;
      }
      if (res.reason === "denied") {
        setPermission("denied");
        push(t("blocked"), "error");
        return;
      }
      if (res.reason === "unsupported") {
        setPermission("unsupported");
        push(t("unsupported"), "error");
        return;
      }
      push(t("enableFailed"), "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void allow()}
      disabled={busy}
      className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-primary-container px-3 text-sm font-semibold text-on-primary-container transition-colors hover:bg-primary-container/80 disabled:opacity-60"
    >
      <BellRing className="size-4" />
      <span className="hidden sm:inline">
        {busy ? t("enabling") : t("allow")}
      </span>
      <span className="sm:hidden">{busy ? t("enabling") : t("allowShort")}</span>
    </button>
  );
}
