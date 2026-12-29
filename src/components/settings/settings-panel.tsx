"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  Bell,
  BellOff,
  BellRing,
  Building2,
  Globe,
  Loader2,
  User,
} from "lucide-react";
import { isPushSupported } from "@/lib/firebase-client";
import {
  registerPushToken,
  requestAndRegisterPush,
  unregisterPushToken,
} from "@/lib/push-client";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LanguageSwitcher } from "@/components/settings/language-switcher";
import { translateApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

type Tab = "profile" | "language" | "notifications";

type ProfileUser = {
  id: string;
  email: string;
  name: string | null;
  phone: string | null;
  role: string;
  language?: string;
  shipperProfile?: {
    companyName: string | null;
    vatId: string | null;
    contactName: string;
    invoiceEmail: string;
    billingCity: string;
    billingCountry: string;
  } | null;
  carrierIndividual?: {
    fullName: string;
    vatId: string | null;
    addressCity: string;
    addressCountry: string;
  } | null;
  carrierCompanyAdmin?: {
    companyName: string;
    vatId: string;
    adminPhone: string | null;
    addressCity: string;
    addressCountry: string;
  } | null;
  profile?: { kycStatus: string } | null;
};

export function SettingsPanel({
  title,
}: {
  title?: string;
}) {
  const { push } = useToast();
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const ts = useTranslations("status");
  const te = useTranslations("apiErrors");
  const [tab, setTab] = useState<Tab>("profile");
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [pushSupported, setPushSupported] = useState(false);
  const [permission, setPermission] =
    useState<NotificationPermission>("default");
  const [pushBusy, setPushBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const res = await fetch("/api/auth/profile");
        const data = await res.json();
        if (res.ok && data.user) {
          setUser(data.user);
          setName(data.user.name || "");
          setPhone(data.user.phone || "");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    setPushSupported(isPushSupported());
    if ("Notification" in window) {
      setPermission(Notification.permission);
    }
  }, []);

  async function saveProfile() {
    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (!res.ok) {
        push(translateApiError(te, data.error, t("saveFailed")), "error");
        return;
      }
      setUser((u) => (u ? { ...u, ...data.user } : u));
      push(t("profileUpdated"), "success");
    } catch {
      push(tc("networkError"), "error");
    } finally {
      setSaving(false);
    }
  }

  async function enablePush() {
    setPushBusy(true);
    try {
      const res = await requestAndRegisterPush();
      setPermission(
        "Notification" in window ? Notification.permission : "denied",
      );
      if (res.ok) {
        push(t("pushEnabled"), "success");
      } else if (res.reason === "denied") {
        push(t("permissionDenied"), "error");
      } else if (res.reason === "unsupported") {
        push(t("pushUnsupportedToast"), "error");
      } else {
        push(t("pushEnableFailed"), "error");
      }
    } finally {
      setPushBusy(false);
    }
  }

  async function disablePush() {
    setPushBusy(true);
    try {
      await unregisterPushToken();
      push(t("unsubscribed"), "success");
    } finally {
      setPushBusy(false);
    }
  }

  async function refreshToken() {
    setPushBusy(true);
    try {
      const res = await registerPushToken();
      if (res.ok) push(t("deviceReregistered"), "success");
      else push(t("refreshFailed"), "error");
    } finally {
      setPushBusy(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  const company =
    user?.shipperProfile?.companyName ||
    user?.carrierCompanyAdmin?.companyName ||
    null;
  const vat =
    user?.shipperProfile?.vatId ||
    user?.carrierCompanyAdmin?.vatId ||
    user?.carrierIndividual?.vatId ||
    null;

  const kyc = user?.profile?.kycStatus;
  const kycKey = kyc === "REJECTED" ? "KYC_REJECTED" : kyc;
  const kycLabel =
    kycKey && ts.has(kycKey) ? ts(kycKey as "APPROVED") : kyc;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 md:px-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {title || t("title")}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("subtitle")}</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(
          [
            { key: "profile", label: t("profileTab"), icon: User },
            { key: "language", label: t("languageTab"), icon: Globe },
            { key: "notifications", label: t("notificationsTab"), icon: Bell },
          ] as const
        ).map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition-colors",
              tab === key
                ? "bg-primary-container font-bold text-on-primary-container shadow-sm"
                : "bg-surface-low font-medium text-muted-foreground hover:bg-surface-high",
            )}
          >
            <Icon className="size-3.5" />
            {label}
          </button>
        ))}
      </div>

      {tab === "profile" ? (
        <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <User className="size-4 text-primary" />
            <h2 className="text-sm font-bold">{t("profile")}</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="settings-name">{t("displayName")}</Label>
              <Input
                id="settings-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("yourName")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="settings-phone">{tc("phone")}</Label>
              <Input
                id="settings-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+49 …"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>{tc("email")}</Label>
            <p className="rounded-lg border border-border bg-surface-low px-3 py-2 text-sm text-muted-foreground">
              {user?.email}
            </p>
          </div>

          {(company || vat) && (
            <div className="rounded-lg border border-border bg-surface p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider uppercase">
                <Building2 className="size-3.5 text-primary" />
                {tc("company")}
              </div>
              <div className="grid gap-2 text-sm sm:grid-cols-2">
                {company ? (
                  <div>
                    <p className="text-[11px] text-muted-foreground">{tc("name")}</p>
                    <p className="font-semibold">{company}</p>
                  </div>
                ) : null}
                {vat ? (
                  <div>
                    <p className="text-[11px] text-muted-foreground">{tc("vat")}</p>
                    <p className="font-mono font-semibold">{vat}</p>
                  </div>
                ) : null}
              </div>
            </div>
          )}

          {kyc ? (
            <p className="text-xs text-muted-foreground">
              {t("documentStatus")}:{" "}
              <span className="font-semibold text-foreground">{kycLabel}</span>
            </p>
          ) : null}

          <Button disabled={saving} onClick={() => void saveProfile()}>
            {saving ? tc("saving") : t("saveProfile")}
          </Button>
        </div>
      ) : null}

      {tab === "language" ? (
        <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Globe className="size-4 text-primary" />
            <h2 className="text-sm font-bold">{t("language")}</h2>
          </div>
          <LanguageSwitcher />
        </div>
      ) : null}

      {tab === "notifications" ? (
        <div className="space-y-4 rounded-xl border border-border bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <Bell className="size-4 text-primary" />
            <h2 className="text-sm font-bold">{t("pushTitle")}</h2>
          </div>

          <div className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface-low p-4">
            <div className="flex gap-3">
              {permission === "granted" ? (
                <BellRing className="mt-0.5 size-5 text-success" />
              ) : (
                <BellOff className="mt-0.5 size-5 text-muted-foreground" />
              )}
              <div>
                <p className="text-sm font-semibold">{t("pushOnDevice")}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {!pushSupported
                    ? t("pushUnsupported")
                    : permission === "granted"
                      ? t("pushGranted")
                      : permission === "denied"
                        ? t("pushDenied")
                        : t("pushDefault")}
                </p>
                <p className="mt-2 text-[11px] font-medium text-muted-foreground">
                  {tc("status")}:{" "}
                  <span className="text-foreground">
                    {!pushSupported
                      ? t("permUnsupported")
                      : permission === "granted"
                        ? t("permGranted")
                        : permission === "denied"
                          ? t("permDenied")
                          : t("permDefault")}
                  </span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {permission !== "granted" ? (
              <Button
                disabled={pushBusy || !pushSupported}
                onClick={() => void enablePush()}
              >
                {pushBusy ? t("working") : t("enableNotifications")}
              </Button>
            ) : (
              <>
                <Button
                  variant="outline"
                  disabled={pushBusy}
                  onClick={() => void refreshToken()}
                >
                  {t("refreshToken")}
                </Button>
                <Button
                  variant="outline"
                  disabled={pushBusy}
                  onClick={() => void disablePush()}
                >
                  {t("unsubscribe")}
                </Button>
              </>
            )}
          </div>

          <p className="text-[11px] text-muted-foreground">{t("pushHelp")}</p>
        </div>
      ) : null}
    </div>
  );
}
