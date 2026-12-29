import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export async function generateMetadata() {
  const t = await getTranslations("register");
  return {
    title: t("metaCarrierTitle"),
    description: t("metaCarrierDescription"),
  };
}

export default async function RegisterCarrierPage() {
  const t = await getTranslations("register");
  const ta = await getTranslations("auth");
  const tc = await getTranslations("common");

  return (
    <AuthSplitShell
      panelTitle={ta("panelHelloTitle")}
      panelBody={ta("panelHelloBody")}
      panelCtaHref="/"
      panelCtaLabel={ta("panelSignInCta")}
    >
      <div className="flex w-full flex-col">
        <h2 className="mb-1.5 text-center text-[1.65rem] font-bold text-[#556500]">
          {t("carrierTypeTitle")}
        </h2>
        <p className="mb-4 text-center text-sm text-[#454836]">
          {t("carrierTypeSubtitle")}
        </p>
        <div className="space-y-3">
          <Link href="/register/carrier/individual">
            <Card className="mb-3 transition hover:border-primary">
              <CardHeader>
                <CardTitle>{t("carrierTypeIndividual")}</CardTitle>
                <CardDescription>{t("carrierTypeIndividualHint")}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link href="/register/carrier/company">
            <Card className="transition hover:border-primary">
              <CardHeader>
                <CardTitle>{t("carrierTypeCompany")}</CardTitle>
                <CardDescription>{t("carrierTypeCompanyHint")}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
        <Button variant="ghost" className="mt-4 w-full" asChild>
          <Link href="/register">← {tc("back")}</Link>
        </Button>
      </div>
    </AuthSplitShell>
  );
}
