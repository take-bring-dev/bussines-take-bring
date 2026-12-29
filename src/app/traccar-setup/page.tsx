import { redirect } from "next/navigation";
import Link from "next/link";
import { MapPinned } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { LanguageWidget } from "@/components/i18n/language-widget";
import { TraccarLockClient } from "@/components/location/traccar-lock-client";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getSessionUser, roleHome } from "@/lib/auth/session";
import { userNeedsKycGate } from "@/lib/kyc";
import { driverNeedsTraccarGate, roleUsesTraccarGate } from "@/lib/traccar-gate";

export async function generateMetadata() {
  const t = await getTranslations("gps");
  return {
    title: t("traccarLockTitle"),
    description: t("traccarLockBody"),
  };
}

export default async function TraccarSetupPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/traccar-setup");

  if (!roleUsesTraccarGate(user.role)) {
    redirect(roleHome(user.role));
  }

  if (await userNeedsKycGate(user)) redirect("/activation");

  const homeHref = user.role === "CARRIER_DRIVER" ? "/c/loads" : roleHome(user.role);
  if (!(await driverNeedsTraccarGate(user))) redirect(homeHref);

  const t = await getTranslations("gps");

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href="/traccar-setup" className="text-sm font-semibold text-brand-dark">
          Take &amp; Bring Business
        </Link>
        <div className="flex items-center gap-2">
          <LanguageWidget />
          <SignOutButton />
        </div>
      </div>

      <header className="mb-6 flex items-start gap-3">
        <div className="flex size-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <MapPinned className="size-6" />
        </div>
        <div>
          <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
            {t("required")}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("traccarLockTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("traccarLockBody")}</p>
        </div>
      </header>

      <TraccarLockClient homeHref={homeHref} />
    </div>
  );
}
