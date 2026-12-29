import { getTranslations } from "next-intl/server";
import { SettingsPanel } from "@/components/settings/settings-panel";

export default async function AdminSettingsPage() {
  const t = await getTranslations("settings");
  return (
    <div className="mx-auto w-full max-w-[1600px] px-4 py-4 md:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
          {t("title")}
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
          {t("adminSubtitle")}
        </p>
      </div>
      <SettingsPanel title={t("adminAccount")} />
    </div>
  );
}
