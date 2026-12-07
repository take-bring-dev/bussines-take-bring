import { redirect } from "next/navigation";
import { DriverGpsSetupClient } from "@/components/location/driver-gps-setup-client";
import { getSessionUser } from "@/lib/auth/session";

export const metadata = {
  title: "GPS setup",
  description: "Enable in-app and Traccar tracking before using driver jobs.",
};

export default async function DriverGpsSetupPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c/gps-setup");
  if (user.role !== "CARRIER_DRIVER") {
    redirect("/c");
  }

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-6">
      <header className="mb-5">
        <p className="text-[11px] font-bold tracking-wider text-muted-foreground uppercase">
          Driver · required
        </p>
        <h1 className="text-2xl font-semibold tracking-tight">GPS setup</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          You cannot open jobs until we receive a recent location ping. Use
          in-app GPS while TBD is open, and Traccar when the app is closed.
        </p>
      </header>
      <DriverGpsSetupClient />
    </div>
  );
}
