"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Headset, Lock, Phone, ShieldCheck } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { normalizeLocale } from "@/i18n/config";
import { AuthSignupShell } from "@/components/auth/auth-signup-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { translateApiError } from "@/lib/api-error";
import { cn } from "@/lib/utils";

/** Loose EU VAT shape: 2-letter country + 2–12 alphanumerics (spaces ignored). */
function looksLikeEuVat(raw: string) {
  const v = raw.replace(/[\s.-]/g, "").toUpperCase();
  return /^[A-Z]{2}[A-Z0-9]{2,12}$/.test(v) && !/INVALID|XXX|TEST/.test(v);
}

export function ShipperRegisterForm() {
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("register");
  const tc = useTranslations("common");
  const te = useTranslations("apiErrors");
  const [error, setError] = useState<string | null>(null);
  const [vatError, setVatError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [vatValue, setVatValue] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setVatError(null);

    const fd = new FormData(e.currentTarget);
    const password = String(fd.get("password") || "");
    const confirm = String(fd.get("confirmPassword") || "");
    const vatId = String(fd.get("vatId") || "").trim();

    if (password !== confirm) {
      setError(t("passwordsMismatch"));
      return;
    }
    if (password.length < 10) {
      setError(t("passwordMin"));
      return;
    }
    if (vatId && !looksLikeEuVat(vatId)) {
      setVatError(vatId.replace(/\s/g, "").toUpperCase() || "—");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountType: "shipper",
          companyName: fd.get("companyName"),
          vatId: vatId || undefined,
          contactName: fd.get("contactName"),
          email: fd.get("email"),
          phone: fd.get("phone"),
          password,
          language: normalizeLocale(locale),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const raw = typeof data.error === "string" ? data.error : "";
        if (/vat|vies/i.test(raw)) setVatError(vatId || "—");
        else setError(translateApiError(te, data.error, t("registrationFailed")));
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

  const hasVatError = Boolean(vatError);

  return (
    <AuthSignupShell
      step2Label={t("stepDetails")}
      step2Error={hasVatError}
      title={t("shipperTitle")}
      subtitle={t("shipperSubtitle")}
    >
      {hasVatError ? (
        <div
          className="mb-6 flex items-start gap-2 rounded-[8px] bg-error-container p-4 shadow-sm"
          role="alert"
        >
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-destructive text-xs font-bold text-white">
            !
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold tracking-tight text-destructive">
              {t("vatInvalidTitle")}
            </p>
            <p className="mt-1 text-xs leading-snug text-foreground">
              {t("vatInvalidBody", { vat: vatError ?? "" })}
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

      <form className="space-y-5" onSubmit={onSubmit}>
        <div className="flex flex-col gap-1">
          <label
            htmlFor="companyName"
            className="text-xs font-semibold text-foreground"
          >
            {t("companyName")} <span className="text-destructive">*</span>
          </label>
          <Input
            id="companyName"
            name="companyName"
            required
            placeholder={t("companyPlaceholder")}
          />
        </div>

        <div
          className={cn(
            "flex flex-col gap-1",
            hasVatError && "rounded-[8px] bg-error-container/20 p-3",
          )}
        >
          <label
            htmlFor="vatId"
            className={cn(
              "text-xs font-semibold",
              hasVatError ? "text-destructive" : "text-foreground",
            )}
          >
            {t("vatNumber")} <span className="text-destructive">*</span>
          </label>
          <Input
            id="vatId"
            name="vatId"
            required
            value={vatValue}
            onChange={(e) => {
              setVatValue(e.target.value);
              if (vatError) setVatError(null);
            }}
            placeholder={t("vatPlaceholder")}
            className={cn(
              "uppercase tracking-wide",
              hasVatError &&
                "border-2 border-destructive bg-white font-mono text-destructive focus-visible:border-destructive focus-visible:ring-destructive/30",
            )}
            aria-invalid={hasVatError || undefined}
          />
          {hasVatError ? (
            <p className="mt-0.5 text-xs text-destructive">{t("vatFormatInvalid")}</p>
          ) : (
            <p className="mt-0.5 text-xs text-outline-strong">{t("vatHint")}</p>
          )}
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="contactName"
            className="text-xs font-semibold text-foreground"
          >
            {t("contactPerson")} <span className="text-destructive">*</span>
          </label>
          <Input
            id="contactName"
            name="contactName"
            required
            placeholder={t("contactPlaceholder")}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="email" className="text-xs font-semibold text-foreground">
            {t("workEmail")} <span className="text-destructive">*</span>
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={t("emailPlaceholder")}
          />
          <p className="mt-0.5 text-xs text-outline-strong">{t("emailHint")}</p>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="phone" className="text-xs font-semibold text-foreground">
            {t("phoneWithCode")} <span className="text-destructive">*</span>
          </label>
          <Input
            id="phone"
            name="phone"
            type="tel"
            required
            placeholder={t("phonePlaceholder")}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 pt-1 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label htmlFor="password" className="text-xs font-semibold text-foreground">
              {t("createPassword")} <span className="text-destructive">*</span>
            </label>
            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                required
                minLength={10}
                autoComplete="new-password"
                className="pr-16"
              />
              <button
                type="button"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded px-1.5 py-0.5 text-[11px] font-bold text-brand-dark hover:bg-surface-low"
                onClick={() => setShowPassword((v) => !v)}
              >
                {showPassword ? tc("hide") : tc("show")}
              </button>
            </div>
            <span className="mt-0.5 text-[11px] text-outline-strong">
              {t("passwordMinHint")}
            </span>
          </div>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="confirmPassword"
              className="text-xs font-semibold text-foreground"
            >
              {t("confirmPassword")} <span className="text-destructive">*</span>
            </label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength={10}
              autoComplete="new-password"
            />
          </div>
        </div>

        <div className="pt-2">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              name="terms"
              required
              className="mt-0.5 size-[18px] cursor-pointer rounded accent-[#0F6B3D]"
            />
            <span className="select-none text-xs leading-relaxed text-muted-foreground">
              {t("termsShipper")}
            </span>
          </label>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            className="h-12 w-full rounded-full bg-[#ABC629] text-sm font-bold text-[#151E10] hover:bg-[#8FA622]"
            disabled={loading}
          >
            {loading
              ? t("creating")
              : hasVatError
                ? t("retryCreate")
                : t("createShipper")}
            {!loading ? <ArrowRight /> : null}
          </Button>
        </div>
      </form>

      <div className="mt-6 rounded-[8px] border border-outline bg-surface-container p-4 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-outline bg-surface-high text-brand-dark">
            <ShieldCheck className="size-5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="text-xs font-bold text-foreground">{t("afterSignupTitle")}</h4>
            <p className="mt-1 text-xs leading-normal text-muted-foreground">
              {t("afterSignupBody")}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-3 border-t border-outline/60 pt-2 text-[11px] text-outline-strong">
              <span className="flex items-center gap-1">
                <Lock className="size-3.5 text-success" aria-hidden />
                {t("tlsNote")}
              </span>
            </div>
          </div>
        </div>
      </div>

      {hasVatError ? (
        <div className="mt-4 flex flex-col items-center justify-between gap-2 rounded-[8px] bg-surface-container p-4 text-xs text-muted-foreground sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-high">
              <Headset className="size-[18px]" aria-hidden />
            </div>
            <div>
              <span className="font-semibold text-foreground">{t("needHelp")}</span>
              <p className="text-[12px]">{t("onboardingDesk")}</p>
            </div>
          </div>
          <a
            href="tel:+49408221490"
            className="inline-flex items-center gap-1 rounded-[8px] bg-card px-3 py-1.5 text-[11px] font-semibold text-foreground"
          >
            <Phone className="size-3.5" aria-hidden />
            +49 40 8221 490
          </a>
        </div>
      ) : null}
    </AuthSignupShell>
  );
}
