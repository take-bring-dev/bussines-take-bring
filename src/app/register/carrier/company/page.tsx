import { getTranslations } from "next-intl/server";
import { CarrierCompanyRegisterForm } from "@/components/auth/carrier-company-register-form";

export async function generateMetadata() {
  const t = await getTranslations("register");
  return {
    title: t("metaCompanyTitle"),
    description: t("metaCompanyDescription"),
  };
}

export default function RegisterCarrierCompanyPage() {
  return <CarrierCompanyRegisterForm />;
}
