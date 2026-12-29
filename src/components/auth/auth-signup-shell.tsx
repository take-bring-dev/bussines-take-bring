"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import { useTranslations } from "next-intl";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { cn } from "@/lib/utils";

export function AuthSignupShell({
  children,
  step2Label,
  step2Error = false,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  step2Label: string;
  step2Error?: boolean;
  title: string;
  subtitle?: string;
}) {
  const t = useTranslations("auth");
  const tr = useTranslations("register");

  return (
    <AuthSplitShell
      panelTitle={t("panelHelloTitle")}
      panelBody={t("panelHelloBody")}
      panelCtaHref="/"
      panelCtaLabel={t("panelSignInCta")}
      scrollable
    >
      <div className="flex w-full flex-col items-center pb-2">
        <nav aria-label={tr("signupProgress")} className="mb-5 w-full shrink-0">
          <div className="relative flex items-start justify-between gap-1 px-1">
            <div className="absolute left-[16%] right-[16%] top-3.5 h-0.5 bg-[#D4E88A]">
              <div className="h-full w-1/2 bg-[#556500]" />
            </div>

            <Step done label={tr("stepRole")} sub="1" />
            <Step
              active={!step2Error}
              error={step2Error}
              label={step2Label}
              sub="2"
              badge={!step2Error ? tr("stepActive") : undefined}
            />
            <Step label={tr("stepKyc")} sub="3" muted />
          </div>
        </nav>

        <header className="mb-5 w-full shrink-0 text-center">
          <h2 className="mb-1.5 text-[1.65rem] font-bold lowercase leading-tight text-[#556500] sm:text-[1.85rem]">
            {title}
          </h2>
          {subtitle ? (
            <p className="text-[0.9rem] leading-relaxed text-[#454836]">
              {subtitle}
            </p>
          ) : null}
        </header>

        <div className="w-full space-y-1 text-left text-[0.95rem] leading-relaxed [&_label]:text-[0.9rem] [&_label]:leading-snug [&_.text-xs]:text-[0.8rem] [&_.text-xs]:leading-relaxed [&_.text-\[11px\]]:text-[0.75rem] [&_.text-\[11px\]]:leading-relaxed">
          {children}
        </div>

        <p className="mt-7 text-center text-[0.85rem] text-[#454836]">
          {t("alreadyAccount")}
          <Link
            href="/"
            className="ml-1 font-semibold text-[#556500] hover:underline"
          >
            {t("signIn")}
          </Link>
        </p>
        <Link
          href="/register"
          className="mt-2 mb-1 text-[0.8rem] text-[#767964] hover:underline"
        >
          ← {tr("changeRole")}
        </Link>
      </div>
    </AuthSplitShell>
  );
}

function Step({
  done,
  active,
  error,
  muted,
  label,
  sub,
  badge,
}: {
  done?: boolean;
  active?: boolean;
  error?: boolean;
  muted?: boolean;
  label: string;
  sub: string;
  badge?: string;
}) {
  return (
    <div
      className={cn(
        "relative z-[1] flex w-1/3 flex-col items-center",
        muted && "opacity-60",
      )}
    >
      <div className="relative">
        <div
          className={cn(
            "grid size-8 place-items-center rounded-full text-xs font-bold shadow-sm",
            done && "bg-[#556500] text-white",
            active && "bg-[#ABC629] text-[#151E10]",
            error && "bg-[#ba1a1a] text-white ring-4 ring-[#ffdad6]",
            !done && !active && !error && "bg-[#ECF8DF] text-[#767964]",
          )}
        >
          {done ? <Check className="size-4" /> : error ? "!" : sub}
        </div>
        {badge ? (
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#556500] px-1.5 text-[9px] font-bold uppercase tracking-wider text-white">
            {badge}
          </span>
        ) : null}
      </div>
      <span
        className={cn(
          "mt-1.5 max-w-[110px] text-center text-[11px] font-semibold leading-tight",
          error
            ? "text-[#ba1a1a]"
            : active || done
              ? "text-[#556500]"
              : "text-[#454836]",
        )}
      >
        {label}
      </span>
    </div>
  );
}
