import { redirect } from "next/navigation";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { KycApprovalWatcher } from "@/components/auth/kyc-approval-watcher";
import { KycDocumentUploader } from "@/components/auth/kyc-document-uploader";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getSessionUser, roleHome } from "@/lib/auth/session";
import { userNeedsKycGate } from "@/lib/kyc";
import { prisma } from "@/lib/db";

export const metadata = {
  title: "KYC verification",
  description:
    "Upload EU compliance documents. Marketplace access unlocks after super admin approval.",
};

export default async function ActivationPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/activation");

  if (user.role === "SUPER_ADMIN") redirect("/admin");

  if (!(await userNeedsKycGate(user))) {
    redirect(roleHome(user.role));
  }

  const profile = await prisma.profile.findUnique({
    where: { userId: user.id },
    select: { kycStatus: true, kycNote: true },
  });

  const refCode = `ACT-${user.id.slice(-5).toUpperCase()}-EU`;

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
            EU KYC · REF {refCode}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Compliance verification required
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your account is locked from the marketplace until a super admin
            approves your KYC. You can only use this activation page and sign out.
            Upload the documents for your role, submit for review, then wait for
            approval.
          </p>
          <p className="mt-2 text-xs font-medium">
            Current status:{" "}
            <span className="text-foreground">
              {(profile?.kycStatus || "DRAFT").replace(/_/g, " ")}
            </span>
            {profile?.kycNote ? (
              <span className="text-destructive"> — {profile.kycNote}</span>
            ) : null}
          </p>
        </div>
      </header>

      <KycApprovalWatcher userId={user.id} homeHref={roleHome(user.role)} />
      <KycDocumentUploader />
    </div>
  );
}
