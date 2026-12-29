import { getTranslations } from "next-intl/server";
import { ShipperRegisterForm } from "@/components/auth/shipper-register-form";

export async function generateMetadata() {
  const t = await getTranslations("register");
  return {
    title: t("metaShipperTitle"),
    description: t("metaShipperDescription"),
  };
}

export default function RegisterShipperPage() {
  return <ShipperRegisterForm />;
}
