import { getTranslations } from "next-intl/server";
import { CarrierIndividualRegisterForm } from "@/components/auth/carrier-individual-register-form";

export async function generateMetadata() {
  const t = await getTranslations("register");
  return {
    title: t("metaIndividualTitle"),
    description: t("metaIndividualDescription"),
  };
}

export default function RegisterCarrierIndividualPage() {
  return <CarrierIndividualRegisterForm />;
}
