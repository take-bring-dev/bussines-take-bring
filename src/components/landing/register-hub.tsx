"use client";

import Link from "next/link";
import { Factory, Truck, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";

export function RegisterHub() {
  const t = useTranslations("auth");

  const roles = [
    {
      href: "/register/shipper",
      icon: Factory,
      title: t("shipper"),
      subtitle: t("shipperHint"),
    },
    {
      href: "/register/carrier/company",
      icon: Truck,
      title: t("carrierCompany"),
      subtitle: t("carrierCompanyHint"),
    },
    {
      href: "/register/carrier/individual",
      icon: UserRound,
      title: t("carrierIndividual"),
      subtitle: t("carrierIndividualHint"),
    },
  ] as const;

  return (
    <AuthSplitShell
      panelTitle={t("panelHelloTitle")}
      panelBody={t("panelHelloBody")}
      panelCtaHref="/"
      panelCtaLabel={t("panelSignInCta")}
    >
      <div className="flex w-full max-w-[310px] flex-col items-center">
        <h2 className="mb-1.5 text-[2rem] font-bold text-[#556500] lowercase">
          {t("createAccount")}
        </h2>
        <p className="mb-5 text-[0.88rem] text-[#454836]">{t("registerHint")}</p>

        <ul className="flex w-full flex-col gap-3">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <li key={role.href}>
                <Link
                  href={role.href}
                  className="flex w-full items-center gap-3 rounded-full border border-white/70 bg-[#ECF8DF]/80 px-5 py-3.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-md transition hover:bg-white/85 hover:shadow-[0_0_0_2px_rgba(171,198,41,0.45)]"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#556500] text-white">
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.88rem] font-semibold text-[#151E10]">
                      {role.title}
                    </span>
                    <span className="block text-[0.72rem] text-[#767964]">
                      {role.subtitle}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="mt-4 text-[0.82rem] text-[#454836]">
          {t("alreadyAccount")}
          <Link
            href="/"
            className="ml-1 font-semibold text-[#556500] hover:underline"
          >
            {t("signIn")}
          </Link>
        </p>
      </div>
    </AuthSplitShell>
  );
}
