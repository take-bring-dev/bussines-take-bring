import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getSessionUser, roleHome } from "@/lib/auth/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("auth");
  return {
    title: t("metaLoginTitle"),
    description: t("metaLoginDescription"),
    robots: { index: true, follow: true },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  if (user) {
    if (user.role !== "SUPER_ADMIN") {
      const { userNeedsKycGate } = await import("@/lib/kyc");
      if (await userNeedsKycGate(user)) redirect("/activation");
    }
    if (user.role === "CARRIER_DRIVER" || user.role === "CARRIER_INDIVIDUAL") {
      const { driverNeedsTraccarGate } = await import("@/lib/traccar-gate");
      if (await driverNeedsTraccarGate(user)) redirect("/traccar-setup");
    }
    const { next } = await searchParams;
    redirect(next || roleHome(user.role));
  }

  const t = await getTranslations("auth");

  return (
    <AuthSplitShell
      panelTitle={t("panelWelcomeTitle")}
      panelBody={t("panelWelcomeBody")}
      panelCtaHref="/register"
      panelCtaLabel={t("panelSignupCta")}
    >
      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">{t("loadingSignIn")}</p>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthSplitShell>
  );
}
