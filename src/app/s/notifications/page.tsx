import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { LiveNotifications } from "@/components/notifications/live-notifications";
import { getSessionUser } from "@/lib/auth/session";

export default async function ShipperNotificationsPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/s/notifications");
  if (user.role !== "SHIPPER" && user.role !== "SUPER_ADMIN") redirect("/login");

  const t = await getTranslations("notificationsPage");

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6 md:px-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{t("title")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t("hint")}</p>
      </header>
      <LiveNotifications />
    </div>
  );
}
