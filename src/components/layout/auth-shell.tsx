import Link from "next/link";
import { Satellite, Timer, ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { brand } from "@/config/brand";
import { LogoMark } from "@/components/brand/logo-mark";

export async function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  illustration?: string;
}) {
  const t = await getTranslations("authShell");

  return (
    <main className="flex min-h-svh w-full flex-col lg:flex-row">
      <section className="relative flex flex-col justify-between overflow-hidden border-b border-border bg-surface-low p-5 lg:w-[46%] lg:border-b-0 lg:border-r lg:p-8 xl:w-[45%]">
        <div className="blueprint-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="relative z-10">
          <Link href="/" className="mb-8 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded border border-outline bg-primary-container shadow-sm">
              <LogoMark className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-sm font-bold uppercase tracking-wider">{brand.name}</span>
                <span className="rounded border border-border bg-surface-highest px-1 py-0.5 text-[10px] font-semibold text-muted-foreground">
                  BUSINESS
                </span>
              </div>
              <p className="text-[11px] font-semibold text-muted-foreground">
                {t("tagline")}
              </p>
            </div>
          </Link>

          <div className="mb-3 inline-flex items-center gap-1.5 rounded border border-border bg-surface-container px-2 py-1 text-xs font-semibold text-primary">
            <span className="size-2 animate-pulse rounded-full bg-primary-container" />
            {t("network")}
          </div>
          <h1 className="mb-3 max-w-xl text-2xl font-semibold tracking-tight leading-tight md:text-[2rem] md:leading-10">
            {t("headline")}
          </h1>
          <p className="mb-6 max-w-xl text-[0.9375rem] leading-6 text-muted-foreground">
            {t("body")}
          </p>

          <div className="mt-4 hidden max-w-xl flex-col gap-2 sm:flex">
            {[
              {
                icon: Satellite,
                label: t("metricAccounts"),
                value: t("metricAccountsValue"),
                tag: t("metricAccountsTag"),
              },
              {
                icon: Timer,
                label: t("metricReview"),
                value: t("metricReviewValue"),
                tag: t("metricReviewTag"),
              },
              {
                icon: ShieldCheck,
                label: t("metricDocs"),
                value: t("metricDocsValue"),
                tag: t("metricDocsTag"),
              },
            ].map((m) => (
              <div
                key={m.label}
                className="flex items-center justify-between rounded border border-border bg-card p-3 transition hover:border-primary-container"
              >
                <div className="flex items-center gap-3">
                  <div className="flex size-8 items-center justify-center rounded bg-surface-container text-primary">
                    <m.icon className="size-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                      {m.label}
                    </p>
                    <p className="text-sm font-semibold">{m.value}</p>
                  </div>
                </div>
                <span className="hidden rounded border border-border bg-surface-container px-1.5 py-0.5 text-[10px] font-semibold text-primary sm:inline">
                  {m.tag}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-8 flex flex-wrap gap-3 border-t border-border pt-6 text-[11px] font-semibold text-muted-foreground">
          <span>{t("footerOffice")}</span>
          <span>·</span>
          <span>{t("footerDocs")}</span>
          <span>·</span>
          <span suppressHydrationWarning>
            © {new Date().getFullYear()} {brand.legalName}
          </span>
        </div>
      </section>

      <section className="flex min-h-svh flex-col justify-between bg-surface p-5 lg:w-[54%] lg:p-8 xl:w-[55%]">
        <div className="flex w-full items-center justify-between sm:justify-end gap-3">
          <Link
            href="/register"
            className="text-xs font-semibold text-muted-foreground hover:text-primary"
          >
            {t("needAccount")} <span className="text-foreground">{t("signUp")}</span>
          </Link>
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-8">
          <div className="rounded border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="mb-6">
              <div className="mb-2 flex size-8 items-center justify-center rounded border border-border bg-surface-container">
                <LogoMark className="h-4 w-4" />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
              <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p>
            </div>
            {children}
          </div>
        </div>

        <p className="text-center text-[11px] text-muted-foreground lg:text-left">
          {t("sessionNote")}
        </p>
      </section>
    </main>
  );
}
