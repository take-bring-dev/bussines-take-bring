import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { KycApprovalWatcher } from "@/components/auth/kyc-approval-watcher";
import { KycDocumentUploader } from "@/components/auth/kyc-document-uploader";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getSessionUser, roleHome } from "@/lib/auth/session";
import { userNeedsKycGate } from "@/lib/kyc";
import { prisma } from "@/lib/db";
import { labelIfPresent } from "@/lib/i18n-labels";

export async function generateMetadata() {
  const t = await getTranslations("kyc");
  return {
    title: t("title"),
    description: t("metaDescription"),
  };
}

export default async function ActivationPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/activation");

  if (user.role === "SUPER_ADMIN") redirect("/admin");

  if (!(await userNeedsKycGate(user))) {
    redirect(roleHome(user.role));
  }

  const t = await getTranslations("kyc");
  const ts = await getTranslations("status");

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: { kycStatus: true, kycNote: true },
  });

  const refCode = `ACT-${user.id.slice(-5).toUpperCase()}-EU`;
  const rawStatus = profile?.kycStatus || "DRAFT";
  const statusKey = rawStatus === "REJECTED" ? "KYC_REJECTED" : rawStatus;
  const statusLabel = labelIfPresent(ts, statusKey, statusKey);

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-3xl flex-col px-4 py-8">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Link href="/" className="text-sm font-semibold text-brand-dark">
          Take &amp; Bring Business
        </Link>
        <SignOutButton />
      </div>

      <header className="mb-6 flex items-start gap-3">
        <div className="flex size-11 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <ShieldCheck className="size-6" />
        </div>
        <div>
          <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
            {t("refLabel", { code: refCode })}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            {t("lockedTitle")}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("lockedBody")}</p>
          <p className="mt-2 text-xs font-medium">
            {t("currentStatus")}:{" "}
            <span className="text-foreground">{statusLabel}</span>
            {profile?.kycNote ? (
              <span className="text-destructive"> — {profile.kycNote}</span>
            ) : null}
          </p>
          {rawStatus === "REJECTED" ? (
            <p className="mt-2 rounded-md bg-error-container px-2.5 py-2 text-xs text-destructive">
              {profile?.kycNote || t("rejected")}
            </p>
          ) : null}
        </div>
      </header>

      <KycApprovalWatcher userId={user.id} homeHref={roleHome(user.role)} />
      <KycDocumentUploader />
    </div>
  );
}
