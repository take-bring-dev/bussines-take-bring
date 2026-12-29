"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Lock,
  Phone,
  RefreshCw,
  Truck,
  Zap,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { normalizeLocale } from "@/i18n/config";
import { AuthSignupShell } from "@/components/auth/auth-signup-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { translateApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

const VEHICLE_OPTIONS = [
  { value: "sprinter", labelKey: "vehicleSprinter", hintKey: "vehicleSprinterHint" },
  { value: "tractor", labelKey: "vehicleTractor", hintKey: "vehicleTractorHint" },
  { value: "rigid", labelKey: "vehicleRigid", hintKey: "vehicleRigidHint" },
  { value: "curtainsider", labelKey: "vehicleCurtain", hintKey: "vehicleCurtainHint" },
  { value: "other", labelKey: "vehicleOther", hintKey: "vehicleOtherHint" },
] as const;

export function CarrierIndividualRegisterForm() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("register");
  const tc = useTranslations("common");
  const te = useTranslations("apiErrors");
  const [error, setError] = useState<string | null>(null);
  const [passwordMismatch, setPasswordMismatch] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [vehicleType, setVehicleType] = useState<string>("sprinter");

  const selected =
    VEHICLE_OPTIONS.find((v) => v.value === vehicleType) ?? VEHICLE_OPTIONS[0];

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPasswordMismatch(false);

    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") || "");
    const confirm = String(fd.get("confirmPassword") || "");

    if (password !== confirm) {
      setPasswordMismatch(true);
      return;
    }
    if (password.length < 10) {
      setError(t("passwordMin"));
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountType: "carrier_individual",
          name: fd.get("name"),
          tradeRegNo: fd.get("tradeRegNo"),
          vatId: String(fd.get("vatId") || "").trim() || undefined,
          vehicleType: fd.get("vehicleType"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          password,
          maxPayloadKg: vehicleType === "rigid" ? 3500 : 1250,
          plateNumber: "PENDING",
          language: normalizeLocale(locale),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(translateApiError(te, data.error, t("registrationFailed")));
        return;
      }
      router.push(data.redirectTo || "/activation");
      router.refresh();
    } catch {
      setError(tc("networkError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthSignupShell
      step2Label={t("stepDetails")}
      step2Error={passwordMismatch}
      title={t("individualTitle")}
      subtitle={t("individualSubtitle")}
    >
      {passwordMismatch ? (
        <div
          className="mb-6 flex items-start gap-2 rounded-[8px] bg-error-container p-4 shadow-sm"
          role="alert"
        >
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-destructive text-sm font-bold text-white shadow-sm">
            !
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-[#93000A]">
              {t("passwordMismatchTitle")}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#93000A]">
              {t("passwordMismatchBody")}
            </p>
          </div>
        </div>
      ) : null}

      {error ? (
        <div
          className="mb-4 rounded-[8px] border border-destructive/30 bg-error-container p-3 text-xs font-medium text-destructive"
          role="alert"
        >
          {error}
        </div>
      ) : null}

      <form className="flex flex-col gap-5" onSubmit={onSubmit} noValidate={passwordMismatch}>
        <div className="flex flex-col gap-1">
          <label htmlFor="name" className="text-sm font-semibold text-foreground">
            {t("fullName")} <span className="text-destructive">*</span>
          </label>
          <Input
            id="name"
            name="name"
            required
            placeholder={t("fullNamePlaceholder")}
          />
          <p className="mt-0.5 text-xs text-outline-strong">{t("fullNameHint")}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="tradeRegNo"
              className="text-sm font-semibold text-foreground"
            >
              {t("tradeRegNo")} <span className="text-destructive">*</span>
            </label>
            <Input
              id="tradeRegNo"
              name="tradeRegNo"
              required
              placeholder={t("tradeRegPlaceholder")}
            />
            <span className="text-[11px] text-outline-strong">{t("tradeRegHint")}</span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="vatId"
                className="text-sm font-semibold text-foreground"
              >
                {t("vatNumber")}
              </label>
              <span className="rounded bg-surface-container px-1.5 py-0.5 text-[11px] text-muted-foreground">
                {tc("optional")}
              </span>
            </div>
            <Input
              id="vatId"
              name="vatId"
              placeholder={t("vatPlaceholder")}
            />
            <span className="text-[11px] text-outline-strong">{t("vatOptionalHint")}</span>
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="vehicleType"
            className="text-sm font-semibold text-foreground"
          >
            {t("vehicleType")} <span className="text-destructive">*</span>
          </label>
          <select
            id="vehicleType"
            name="vehicleType"
            required
            value={vehicleType}
            onChange={(e) => setVehicleType(e.target.value)}
            className="flex h-10 w-full appearance-none rounded-[8px] border border-[#C6C8B0] bg-white px-3 text-xs text-[#151E10] focus-visible:border-2 focus-visible:border-[#0F6B3D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(27,184,90,0.5)]"
          >
            {VEHICLE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {t(o.labelKey)}
              </option>
            ))}
          </select>
          <div className="mt-1 flex items-center gap-1.5 rounded bg-surface-low p-1.5 text-xs text-muted-foreground">
            <Truck className="size-4 text-brand-dark" aria-hidden />
            <span>{t(selected.hintKey)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="email" className="text-sm font-semibold text-foreground">
              {t("driverEmail")} <span className="text-destructive">*</span>
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder={t("driverEmailPlaceholder")}
            />
            <span className="text-[11px] text-outline-strong">{t("driverEmailHint")}</span>
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="phone" className="text-sm font-semibold text-foreground">
              {t("mobilePhone")} <span className="text-destructive">*</span>
            </label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              required
              placeholder={t("mobilePlaceholder")}
            />
            <span className="text-[11px] text-outline-strong">{t("mobileHint")}</span>
          </div>
        </div>

        <div
          className={cn(
            "grid grid-cols-1 gap-4 sm:grid-cols-2",
            passwordMismatch &&
              "rounded-[8px] bg-error-container/40 p-4 shadow-sm",
          )}
        >
          {passwordMismatch ? (
            <div className="col-span-full mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-destructive">
                <Lock className="size-4" aria-hidden />
                {t("securityRequired")}
              </span>
            </div>
          ) : null}
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-sm font-semibold text-foreground"
              >
                {t("createPassword")} <span className="text-destructive">*</span>
              </label>
              <button
                type="button"
                className="rounded px-1.5 py-1 text-[11px] font-bold text-brand-dark hover:bg-surface-container"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? tc("hide") : tc("show")}
              </button>
            </div>
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={10}
              autoComplete="new-password"
              onChange={() => passwordMismatch && setPasswordMismatch(false)}
            />
            <span className="text-[11px] text-outline-strong">
              {t("passwordMinHint")}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <div className="flex items-center justify-between">
              <label
                htmlFor="confirmPassword"
                className={cn(
                  "text-sm font-semibold",
                  passwordMismatch ? "text-destructive" : "text-foreground",
                )}
              >
                {t("confirmPassword")} <span className="text-destructive">*</span>
              </label>
              {passwordMismatch ? (
                <span className="inline-flex items-center gap-1 rounded bg-destructive px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                  {t("mismatch")}
                </span>
              ) : null}
            </div>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type={showPassword ? "text" : "password"}
              required
              minLength={10}
              autoComplete="new-password"
              className={cn(
                passwordMismatch &&
                  "border-2 border-destructive text-destructive focus-visible:border-destructive",
              )}
              aria-invalid={passwordMismatch || undefined}
              onChange={() => passwordMismatch && setPasswordMismatch(false)}
            />
            {passwordMismatch ? (
              <p className="mt-0.5 text-xs font-medium text-destructive">
                {t("passwordMismatchInline")}
              </p>
            ) : (
              <span className="text-[11px] text-success">
                {t("passwordMatchHint")}
              </span>
            )}
          </div>
        </div>

        <div className="mt-1 flex flex-col gap-1.5 rounded-[8px] bg-surface-low p-4">
          <label className="flex cursor-pointer select-none items-start gap-2">
            <input
              type="checkbox"
              name="terms"
              required
              className="mt-0.5 size-4 shrink-0 cursor-pointer rounded accent-[#0F6B3D]"
            />
            <span className="text-xs leading-snug text-foreground">
              {t("termsIndividual")}
            </span>
          </label>
          <div className="flex items-center gap-1 pl-6 text-[11px] text-muted-foreground">
            <BadgeCheck className="size-3.5 text-success" aria-hidden />
            {t("licensePermitNote")}
          </div>
        </div>

        <Button
          type="submit"
          className="mt-1 h-12 w-full rounded-full bg-[#ABC629] text-sm font-bold text-[#151E10] hover:bg-[#8FA622]"
          disabled={loading}
        >
          {loading ? (
            t("creating")
          ) : passwordMismatch ? (
            <>
              <RefreshCw className="size-4" />
              {t("retrySubmit")}
            </>
          ) : (
            <>
              {t("createIndividual")}
              <ArrowRight />
            </>
          )}
        </Button>
      </form>

      <section className="mt-6 rounded-[8px] bg-surface-container p-4 shadow-sm sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-[8px] bg-card text-brand-dark shadow-sm">
            <Zap className="size-6" aria-hidden />
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <h2 className="text-base font-bold tracking-tight text-foreground">
              {t("individualAfterTitle")}
            </h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t("individualAfterBody")}
            </p>
          </div>
        </div>
      </section>

      {passwordMismatch ? (
        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-[8px] bg-surface-container p-4 shadow-sm sm:flex-row">
          <div className="flex items-start gap-2">
            <Phone className="mt-0.5 size-6 shrink-0 text-brand-dark" aria-hidden />
            <div>
              <span className="block text-sm font-semibold text-foreground">
                {t("helpIndividualTitle")}
              </span>
              <span className="text-xs text-muted-foreground">
                {t("helpIndividualBody")}
              </span>
            </div>
          </div>
          <a
            href="tel:+49408221490"
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[8px] bg-card px-4 text-xs font-semibold text-foreground shadow-sm"
          >
            <Phone className="size-4 text-success" aria-hidden />
            +49 40 8221 490
          </a>
        </div>
      ) : null}
    </AuthSignupShell>
  );
}
