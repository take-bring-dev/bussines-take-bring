import { getTranslations } from "next-intl/server";
import { RegisterHub } from "@/components/landing/register-hub";

export async function generateMetadata() {
  const t = await getTranslations("register");
  return {
    title: t("metaRegisterTitle"),
    description: t("metaRegisterDescription"),
  };
}

export default function RegisterPage() {
  return <RegisterHub />;
}
