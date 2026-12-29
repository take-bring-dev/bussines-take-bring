"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Bell,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Eye,
  FilePlus,
  Gavel,
  Globe,
  IdCard,
  Lock,
  MapPin,
  Scale,
  ScrollText,
  Shield,
  Truck,
  Zap,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { brand } from "@/config/brand";

const marketing = brand.marketingUrl;

export function BusinessLanding() {
  return (
    <div className="min-h-svh bg-surface text-foreground antialiased">
      <LandingHeader />
      <main className="w-full pt-16">
        <LiveBar />
        <Hero />
        <HowItWorks />
        <RoleCards />
        <TrustStrip />
        <CtaBanner />
      </main>
      <LandingFooter />
    </div>
  );
}

function LandingHeader() {
  const t = useTranslations("landing");
  return (
    <header className="fixed top-0 z-50 w-full border-b border-outline/40 bg-surface/90 shadow-[0_1px_8px_rgba(21,30,16,0.06)] backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <a
            href={marketing}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2"
          >
            <div className="flex h-8 items-center justify-center gap-1 rounded-full bg-[#2F3221] px-2">
              <Truck className="size-4 text-[#ABC629]" aria-hidden />
              <span className="text-[12px] font-medium tracking-wider text-[#F1F3DA]">
                T&amp;B
              </span>
            </div>
            <span className="hidden text-xl font-semibold tracking-tight text-foreground transition-colors group-hover:text-brand-dark sm:inline">
              Take &amp; Bring{" "}
              <span className="text-sm font-semibold text-brand-dark">Business</span>
            </span>
          </a>
          <div className="hidden items-center gap-1.5 rounded-full bg-surface-container px-2 py-0.5 xl:flex">
            <span className="size-1.5 rounded-full bg-brand-dark" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              {t("marketplace")}
            </span>
          </div>
          <a
            href={marketing}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground lg:inline-flex"
          >
            <ArrowUpRight className="size-3.5" aria-hidden />
            take-bring.eu
          </a>
        </div>

        <nav className="hidden items-center gap-1 md:flex lg:gap-2" aria-label={t("pageSections")}>
          <a
            href="#how-it-works"
            className="rounded-[8px] bg-surface-container px-2 py-1.5 text-sm font-bold text-foreground"
          >
            {t("howItWorks")}
          </a>
          <a
            href="#for-shippers"
            className="px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {t("forShippers")}
          </a>
          <a
            href="#for-carriers"
            className="px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {t("forCarriers")}
          </a>
          <a
            href="#security"
            className="px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            {t("security")}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="secondary" asChild>
            <Link href="/login">{t("logIn")}</Link>
          </Button>
          <Button asChild>
            <Link href="/register">{t("signUp")}</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

function LiveBar() {
  const t = useTranslations("landing");
  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 pb-2 pt-6 md:px-6 lg:px-8">
      <div className="flex items-center justify-center">
        <div className="inline-flex items-center gap-2 rounded-[8px] border border-outline bg-surface-low px-4 py-1.5 shadow-sm">
          <span className="relative flex size-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-success" />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-foreground">
            app.take-bring.eu
          </span>
          <span className="text-xs text-outline-strong">/</span>
          <span className="text-xs font-medium text-muted-foreground">
            {t("liveBar")}
          </span>
        </div>
      </div>
    </section>
  );
}

function Hero() {
  const t = useTranslations("landing");
  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 py-8 md:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-6 lg:col-span-7">
          <div className="flex flex-col gap-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-success">
              <BadgeCheck className="size-[18px]" aria-hidden />
              {t("heroEyebrow")}
            </div>
            <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl md:leading-[1.15]">
              {t("heroTitle")}
            </h1>
            <p className="text-xl font-semibold text-brand-dark">
              {t("heroTagline")}
            </p>
            <p className="max-w-2xl pt-1 text-base leading-relaxed text-muted-foreground">
              {t("heroBody")}
            </p>
          </div>

          <div className="flex flex-col items-stretch gap-2 pt-1 sm:flex-row sm:items-center">
            <Button size="lg" className="h-12 px-6 text-sm" asChild>
              <Link href="/register">
                {t("createAccount")}
                <ArrowRight />
              </Link>
            </Button>
            <Button size="lg" variant="secondary" className="h-12 px-6 text-sm" asChild>
              <Link href="/login">
                <Lock className="text-muted-foreground" />
                {t("loginCta")}
              </Link>
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-success" aria-hidden />
              {t("freeReg")}
            </span>
            <span className="text-outline">•</span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-success" aria-hidden />
              {t("docCheck")}
            </span>
            <span className="text-outline">•</span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-4 text-success" aria-hidden />
              {t("offlinePay")}
            </span>
          </div>
        </div>

        <div className="relative lg:col-span-5">
          <HeroMockCard />
        </div>
      </div>
    </section>
  );
}

function HeroMockCard() {
  const t = useTranslations("landing");
  return (
    <div className="flex w-full flex-col gap-4 rounded-[8px] border border-outline bg-card p-6 shadow-md">
      <div className="flex items-center justify-between border-b border-surface-container pb-2">
        <div className="inline-flex items-center gap-1.5 rounded-md bg-surface-container px-2.5 py-1 text-[11px] font-semibold text-success">
          <span className="size-2 animate-pulse rounded-full bg-success" />
          {t("mockReceiving", { count: 3 })}
        </div>
        <div className="font-mono text-[11px] text-muted-foreground">{t("mockRef")}</div>
      </div>

      <div className="flex flex-col gap-2 rounded-[8px] bg-surface-low/60 p-4">
        <div className="flex items-start gap-2">
          <div className="mt-1 flex flex-col items-center">
            <span className="size-3 rounded-full border-2 border-card bg-brand-dark" />
            <span className="h-7 w-0.5 bg-outline" />
            <span className="size-3 rounded-full border-2 border-card bg-success" />
          </div>
          <div className="flex flex-1 flex-col gap-2">
            <div>
              <div className="flex items-center justify-between text-sm font-semibold text-foreground">
                <span>{t("mockFrom")}</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  {t("mockPickup")}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {t("mockFromPlace")}
              </span>
            </div>
            <div>
              <div className="flex items-center justify-between text-sm font-semibold text-foreground">
                <span>{t("mockTo")}</span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  {t("mockDelivery")}
                </span>
              </div>
              <span className="text-xs text-muted-foreground">
                {t("mockToPlace")}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-surface-high pt-2 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Truck className="size-[15px]" aria-hidden />
            {t("mockVehicle")}
          </span>
          <span className="font-mono">{t("mockWeight")}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {t("mockOffers")}
          </span>
          <span className="text-[11px] font-medium text-success">
            {t("mockFleets", { count: 3 })}
          </span>
        </div>
        <div className="flex items-baseline gap-1.5">
          <span className="font-mono text-2xl font-bold text-foreground md:text-[32px] md:leading-10">
            {t("mockPrice")}
          </span>
          <span className="text-xs text-muted-foreground">{t("mockExclVat")}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Check className="size-[15px] text-success" aria-hidden />
          {t("mockCarrier")}
        </div>
      </div>

      <Button className="h-11 w-full text-sm" type="button" tabIndex={-1}>
        {t("mockAward")}
        <BadgeCheck />
      </Button>
    </div>
  );
}

function HowItWorks() {
  const t = useTranslations("landing");
  const steps = [
    {
      n: "01",
      icon: FilePlus,
      title: t("step1Title"),
      body: t("step1Body"),
      footerIcon: Zap,
      footer: t("step1Footer"),
    },
    {
      n: "02",
      icon: Gavel,
      title: t("step2Title"),
      body: t("step2Body"),
      footerIcon: Bell,
      footer: t("step2Footer"),
    },
    {
      n: "03",
      icon: ClipboardCheck,
      title: t("step3Title"),
      body: t("step3Body"),
      footerIcon: CheckCircle2,
      footer: t("step3Footer"),
    },
  ] as const;

  return (
    <section
      id="how-it-works"
      className="mx-auto w-full max-w-[1600px] scroll-mt-20 px-4 py-8 md:px-6 lg:px-8"
    >
      <div className="mb-8 flex flex-col items-center gap-1.5 text-center">
        <span className="rounded-full bg-surface-container px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-brand-dark">
          {t("workflow")}
        </span>
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-[32px] md:leading-10">
          {t("howTitle")}
        </h2>
        <p className="max-w-2xl text-base text-muted-foreground">
          {t("howBody")}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {steps.map((step) => (
          <div
            key={step.n}
            className="flex flex-col justify-between rounded-[8px] border border-outline bg-card p-6 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="rounded bg-surface-container px-2.5 py-1 font-mono text-[11px] font-bold text-foreground">
                  {t("stepLabel", { n: step.n })}
                </span>
                <div className="flex size-10 items-center justify-center rounded-[8px] bg-surface-low text-brand-dark">
                  <step.icon className="size-[22px]" aria-hidden />
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <h3 className="text-lg font-bold text-foreground">{step.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
              </div>
            </div>
            <div className="mt-6 flex items-center gap-1.5 border-t border-surface-container pt-2 text-[11px] font-semibold text-success">
              <step.footerIcon className="size-4" aria-hidden />
              <span>{step.footer}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function RoleCards() {
  const t = useTranslations("landing");
  return (
    <section className="mx-auto w-full max-w-[1600px] px-4 py-8 md:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div
          id="for-shippers"
          className="flex scroll-mt-20 flex-col justify-between rounded-[8px] border border-outline bg-card p-8 shadow-sm"
        >
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded bg-surface-container px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-foreground">
                <span className="size-2 rounded-full bg-brand-dark" />
                {t("shipperBadge")}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {t("shipperFor")}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-2xl font-bold text-foreground">
                {t("shipperTitle")}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t("shipperBody")}
              </p>
            </div>
            <BenefitList
              color="brand"
              items={[t("shipperB1"), t("shipperB2"), t("shipperB3"), t("shipperB4")]}
            />
          </div>
          <div className="pt-6">
            <Button className="h-11 w-full text-sm" asChild>
              <Link href="/register/shipper">
                {t("registerShipper")}
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>

        <div
          id="for-carriers"
          className="flex scroll-mt-20 flex-col justify-between rounded-[8px] border border-outline bg-card p-8 shadow-sm"
        >
          <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded bg-surface-container px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-foreground">
                <span className="size-2 rounded-full bg-success" />
                {t("carrierBadge")}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {t("carrierFor")}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-2xl font-bold text-foreground">
                {t("carrierTitle")}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t("carrierBody")}
              </p>
            </div>
            <BenefitList
              color="success"
              items={[t("carrierB1"), t("carrierB2"), t("carrierB3"), t("carrierB4")]}
            />
          </div>
          <div className="pt-6">
            <Button variant="secondary" className="h-11 w-full text-sm" asChild>
              <Link href="/register/carrier">
                {t("joinCarrier")}
                <BadgeCheck />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

function BenefitList({
  items,
  color,
}: {
  items: ReactNode[];
  color: "brand" | "success";
}) {
  const iconClass = color === "brand" ? "text-brand-dark" : "text-success";
  return (
    <div className="flex flex-col gap-2 py-2">
      {items.map((item, i) => (
        <div key={i} className="flex items-start gap-2">
          <div className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-surface-container">
            <Check className={`size-3.5 ${iconClass}`} aria-hidden />
          </div>
          <span className="text-sm font-medium text-foreground">{item}</span>
        </div>
      ))}
    </div>
  );
}

function TrustStrip() {
  const t = useTranslations("landing");
  const pillars = [
    {
      icon: IdCard,
      title: t("trust1Title"),
      body: t("trust1Body"),
    },
    {
      icon: ScrollText,
      title: t("trust2Title"),
      body: t("trust2Body"),
    },
    {
      icon: Eye,
      title: t("trust3Title"),
      body: t("trust3Body"),
    },
    {
      icon: Shield,
      title: t("trust4Title"),
      body: t("trust4Body"),
    },
  ] as const;

  return (
    <section
      id="security"
      className="mx-auto w-full max-w-[1600px] scroll-mt-20 px-4 py-8 md:px-6 lg:px-8"
    >
      <div className="rounded-[8px] border border-outline bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col justify-between gap-2 border-b border-surface-container pb-4 md:flex-row md:items-center">
            <div>
              <h3 className="text-xl font-bold text-foreground">
                {t("trustTitle")}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t("trustBody")}
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 rounded-[8px] bg-surface-container px-3 py-1.5 text-[11px] font-semibold text-success">
              <Scale className="size-4" aria-hidden />
              {t("trustLaw")}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="flex flex-col gap-1.5 rounded-[8px] bg-surface-low/40 p-2"
              >
                <div className="flex items-center gap-1.5 font-semibold text-brand-dark">
                  <p.icon className="size-5" aria-hidden />
                  <span className="text-sm">{p.title}</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {p.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function CtaBanner() {
  const t = useTranslations("landing");
  return (
    <section className="mx-auto mb-6 w-full max-w-[1600px] px-4 py-8 md:px-6 lg:px-8">
      <div className="flex flex-col items-center gap-4 rounded-[8px] border border-outline bg-surface-container p-8 text-center shadow-sm">
        <div className="flex max-w-2xl flex-col items-center gap-1.5">
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-[32px] md:leading-10">
            {t("ctaTitle")}
          </h2>
          <p className="text-base text-muted-foreground">
            {t("ctaBody")}
          </p>
        </div>
        <div className="flex flex-col items-center gap-2 pt-1 sm:flex-row">
          <Button size="lg" className="h-11 px-6 text-sm" asChild>
            <Link href="/register">
              {t("ctaCreate")}
              <ArrowRight />
            </Link>
          </Button>
          <Button size="lg" variant="secondary" className="h-11 px-6 text-sm" asChild>
            <Link href="/login">{t("ctaSignIn")}</Link>
          </Button>
        </div>
        <div className="pt-1">
          <a
            href={marketing}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-brand-dark"
          >
            {t("returnMarketing")}
            <ArrowUpRight className="size-4" aria-hidden />
          </a>
        </div>
      </div>
    </section>
  );
}

function LandingFooter() {
  const t = useTranslations("landing");
  return (
    <footer className="w-full bg-surface-low shadow-[0_-1px_8px_rgba(21,30,16,0.03)]">
      <div className="mx-auto max-w-[1600px] px-4 py-8 md:px-6 lg:px-8">
        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-1.5">
              <div className="flex h-7 items-center justify-center gap-1 rounded-full bg-[#2F3221] px-2">
                <Truck className="size-3.5 text-[#ABC629]" aria-hidden />
                <span className="text-[11px] font-medium tracking-wider text-[#F1F3DA]">
                  T&amp;B
                </span>
              </div>
              <span className="text-xl font-semibold text-foreground">
                Take &amp; Bring{" "}
                <span className="text-sm font-semibold text-brand-dark">GmbH</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              {t("footerBlurb")}
            </p>
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="size-4 text-success" aria-hidden />
              <span>{t("footerAddress")}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold uppercase tracking-wider text-foreground">
              {t("platform")}
            </span>
            <div className="flex flex-col gap-1.5 text-sm">
              <a
                href="#how-it-works"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("howItWorks")}
              </a>
              <Link
                href="/register/shipper"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("shipperPortal")}
              </Link>
              <Link
                href="/register/carrier"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("carrierBoard")}
              </Link>
              <Link
                href="/login"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("loginLink")}
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold uppercase tracking-wider text-foreground">
              {t("legal")}
            </span>
            <div className="flex flex-col gap-1.5 text-sm">
              <a
                href={`${marketing}/en/impressum`}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("impressum")}
              </a>
              <a
                href={`${marketing}/en/impressum`}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("terms")}
              </a>
              <a
                href={`${marketing}/en/datenschutz`}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("privacy")}
              </a>
              <a
                href="#security"
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {t("security")}
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold uppercase tracking-wider text-foreground">
              {t("trustFooter")}
            </span>
            <div className="flex flex-col gap-1.5 rounded-[8px] bg-surface-container p-4">
              <div className="flex items-center gap-1.5">
                <BadgeCheck className="size-[18px] text-success" aria-hidden />
                <span className="text-xs font-medium text-foreground">
                  {t("reviewed")}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("vatIdLine")}. {t("vatIdBody")}
              </p>
              <div className="inline-flex items-center gap-1.5 text-[11px] text-success">
                <span className="size-2 rounded-full bg-success" />
                {t("reviewed")}
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-2 rounded-[8px] bg-surface-high/40 px-4 py-2 md:flex-row">
          <span className="text-xs text-muted-foreground">
            {t("rights", { year: 2026 })}
          </span>
          <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <Globe className="size-3.5" aria-hidden />
              {t("hq")}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" aria-hidden />
              {t("officeHours")}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
