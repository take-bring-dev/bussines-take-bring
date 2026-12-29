"use client";

import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Headset,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { brand } from "@/config/brand";

export function ActivationKyc({
  dashboardHref,
  refCode = "ACT-99402-EU",
}: {
  dashboardHref: string;
  refCode?: string;
}) {
  const t = useTranslations("kyc");
  const tc = useTranslations("common");

  return (
    <div className="flex min-h-svh flex-col bg-surface text-foreground antialiased">
      <header className="fixed top-0 z-50 w-full border-b border-outline/40 bg-surface/90 shadow-[0_1px_8px_rgba(21,30,16,0.04)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between px-4 lg:px-8">
          <Link href="/" className="flex items-baseline gap-1.5">
            <span className="text-xl font-semibold tracking-tight text-brand-dark">
              T&amp;B
            </span>
            <span className="text-xl font-semibold tracking-tight text-foreground">
              Take &amp; Bring
            </span>
          </Link>
          <SignOutButton />
        </div>
      </header>

      <main className="relative flex flex-1 flex-col items-center overflow-hidden px-4 pb-10 pt-24 lg:px-8">
        <div className="relative z-10 w-full max-w-[620px] overflow-hidden rounded-[8px] bg-card p-4 shadow-md sm:p-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-high px-2.5 py-1 text-[11px] font-semibold tracking-wide text-success">
              <CheckCircle2 className="size-4" aria-hidden />
              {t("accountCreated")}
            </div>
            <div className="rounded bg-surface-low px-2 py-0.5 font-mono text-[11px] tracking-tight text-muted-foreground">
              {t("refLabel", { code: refCode })}
            </div>
          </div>

          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h1 className="mb-1.5 text-2xl font-semibold tracking-tight text-foreground">
                {t("reviewTitle")}
              </h1>
              <p className="text-sm text-muted-foreground">{t("reviewBody")}</p>
            </div>
            <div className="hidden size-12 shrink-0 items-center justify-center rounded-[8px] bg-surface-low text-brand-dark sm:flex">
              <ShieldCheck className="size-7" aria-hidden />
            </div>
          </div>

          <div className="mb-4 rounded-[8px] bg-surface-low p-3 text-xs font-semibold">
            {t("underReview")}
          </div>

          <div className="-mx-4 mb-6 bg-surface-low/40 px-4 pt-4 sm:-mx-6 sm:px-6">
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-foreground">
              {t("nextSteps")}
            </h2>
            <div className="space-y-4">
              {[
                { n: "1", title: t("stepReview"), body: t("stepReviewBody") },
                { n: "2", title: t("stepNotify"), body: t("stepNotifyBody") },
                { n: "3", title: t("stepUse"), body: t("stepUseBody") },
              ].map((step) => (
                <div key={step.n} className="flex items-start gap-2">
                  <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-surface-container text-[11px] font-bold text-muted-foreground">
                    {step.n}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-foreground">{step.title}</h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">{step.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Button className="h-12 w-full text-sm font-bold" asChild>
              <Link href={dashboardHref}>
                {t("goDashboard")}
                <ArrowRight />
              </Link>
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              {t("readOnlyUntil")}
            </p>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-[8px] bg-surface-low p-3">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-surface-container text-brand-dark">
              <Headset className="size-[18px]" aria-hidden />
            </div>
            <div className="flex-1 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">{t("needHelp")}</span>
              <div className="mt-0.5">
                <a
                  className="font-semibold text-brand-dark hover:underline"
                  href="tel:+49408221490"
                >
                  {tc("officePhone")}
                </a>{" "}
                <span>{t("hotlineHours")}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-6 w-full max-w-2xl text-center">
          <div className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Lock className="size-3.5 text-success" aria-hidden />
            {t("lockedBody")}
          </div>
        </div>
      </main>

      <footer className="mt-auto w-full bg-surface-low py-4">
        <div className="mx-auto flex w-full max-w-[1600px] items-center justify-center px-4 text-xs text-muted-foreground">
          <span>{brand.legalName}</span>
        </div>
      </footer>
    </div>
  );
}
