"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { LanguageWidget } from "@/components/i18n/language-widget";
import { brand } from "@/config/brand";
import { cn } from "@/lib/utils";

export function AuthSplitShell({
  children,
  panelTitle,
  panelBody,
  panelCtaHref = "/register",
  panelCtaLabel,
  showPanelCta = true,
  /** Wider glass card + internal scroll (signup forms) */
  scrollable = false,
  className,
}: {
  children: React.ReactNode;
  panelTitle?: string;
  panelBody?: string;
  panelCtaHref?: string;
  panelCtaLabel?: string;
  showPanelCta?: boolean;
  scrollable?: boolean;
  className?: string;
}) {
  const t = useTranslations("auth");
  const ts = useTranslations("authShell");
  const title = panelTitle ?? t("panelHelloTitle");
  const body = panelBody ?? t("panelHelloBody");
  const ctaLabel = panelCtaLabel ?? t("panelSignInCta");

  return (
    <div
      className={cn(
        "flex h-screen w-screen overflow-hidden bg-[#1a1f16] font-sans",
        className,
      )}
    >
      <LanguageWidget />
      <main className="relative flex h-full w-full overflow-hidden max-md:flex-col md:shadow-[0_20px_50px_rgba(0,0,0,0.28)]">
        {/* Shared truck background — both panels sit on this */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/login-truck-bg.webp"
            alt=""
            className="h-full w-full scale-105 object-cover object-center select-none"
          />
          <div className="absolute inset-0 bg-black/10" />
        </div>

        {/* Left curved panel — brand olive over shared truck */}
        <section className="relative z-[1] flex h-full w-[42%] shrink-0 flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#556500] to-[#3d4a00] px-9 pb-7 pt-12 text-center text-white shadow-[12px_0_40px_rgba(0,0,0,0.18)] max-md:h-auto max-md:w-full max-md:shrink-0 max-md:rounded-b-[50%_90px] max-md:px-6 max-md:pb-11 max-md:pt-9 md:rounded-tr-[240px_280px] md:rounded-br-[240px_280px] xl:w-[40%]">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-[90px] -top-[60px] h-[520px] w-[380px] rounded-full bg-white/5"
          />

          <div className="relative z-[1] flex flex-col items-center gap-2">
            <div className="grid size-[58px] place-items-center rounded-full bg-white shadow-[0_6px_16px_rgba(0,0,0,0.14)]">
              <svg
                viewBox="0 0 24 24"
                width="28"
                height="28"
                fill="#556500"
                aria-hidden
              >
                <path d="M12 2C9.5 6 7 8.5 7 13a5 5 0 0 0 10 0c0-2.1-.9-3.9-2.2-5.4-.2 1.4-1.1 2.4-2.1 2.4-.9 0-1.5-.7-1.5-1.7 0-1.8 1.2-4.1.8-6.3z" />
              </svg>
            </div>
            <span className="text-[1.05rem] font-medium tracking-[0.3px] lowercase">
              take&amp;bring
            </span>
          </div>

          <div className="relative z-[1] my-auto hidden md:block">
            <h1
              className="mb-3 text-[1.85rem] font-bold leading-tight"
              suppressHydrationWarning
            >
              {title}
            </h1>
            <p
              className="mb-8 text-[0.85rem] leading-relaxed text-white/90 whitespace-pre-line"
              suppressHydrationWarning
            >
              {body}
            </p>
            {showPanelCta ? (
              <Link
                href={panelCtaHref}
                className="inline-flex w-[195px] items-center justify-center rounded-full border-[1.5px] border-white/75 px-6 py-[11px] text-[0.8rem] font-semibold tracking-[1px] text-white transition hover:bg-[#ABC629] hover:border-[#ABC629] hover:text-[#151E10]"
              >
                {ctaLabel}
              </Link>
            ) : null}
          </div>

          <footer className="relative z-[3] hidden text-[0.62rem] tracking-[0.8px] text-white/80 md:block">
            <span>
              {brand.legalName.split(" ")[0]} <strong>{ts("footerBusiness")}</strong>
            </span>
            <span className="mx-1.5">|</span>
            <span>
              {ts("footerFreight")}
            </span>
          </footer>
        </section>

        {/* Right panel — frosted glass card */}
        <section
          className={cn(
            "relative z-[1] flex min-h-0 flex-1 flex-col items-center px-4 text-center sm:px-6 md:px-8",
            scrollable
              ? "overflow-hidden py-4 md:py-6"
              : "overflow-y-auto py-8 md:justify-center md:py-10",
          )}
        >
          <div
            className={cn(
              "relative z-[1] flex w-full flex-col overflow-hidden rounded-[28px] border border-white/50 shadow-[0_24px_80px_rgba(21,30,16,0.22),inset_0_1px_0_rgba(255,255,255,0.75)]",
              scrollable
                ? "my-0 h-full max-h-full max-w-[560px]"
                : "my-auto max-w-[440px]",
            )}
            style={{
              background: "rgba(255, 255, 255, 0.48)",
              backdropFilter: "blur(28px) saturate(160%)",
              WebkitBackdropFilter: "blur(28px) saturate(160%)",
            }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[28px] bg-gradient-to-br from-white/70 via-white/25 to-white/5"
            />
            <div
              className={cn(
                "relative z-[1] flex min-h-0 w-full flex-col",
                scrollable
                  ? "h-full overflow-y-auto overscroll-contain px-6 py-7 sm:px-8 sm:py-8 custom-scroll"
                  : "px-7 py-9 sm:px-10 sm:py-11",
              )}
            >
              {children}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
