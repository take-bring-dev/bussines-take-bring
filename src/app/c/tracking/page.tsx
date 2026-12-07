import { redirect } from "next/navigation";
import { MapPinned } from "lucide-react";
import { TrackingLiveMap } from "@/components/location/tracking-live-map";
import { getSessionUser } from "@/lib/auth/session";

export default async function CarrierTrackingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c/tracking");
  if (
    user.role !== "CARRIER_COMPANY_ADMIN" &&
    user.role !== "SUPER_ADMIN"
  ) {
    redirect("/c/fleet");
  }

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-4 py-4 md:px-6">
      <header className="flex items-start gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <MapPinned className="size-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">Driver tracking</h1>
          <p className="text-sm text-muted-foreground">
            Live locations for your company drivers. Hover a vehicle for driver,
            truck, and the load they are carrying.
          </p>
        </div>
      </header>

      <TrackingLiveMap
        mode="fleet"
        title="Company fleet"
        subtitle="Your drivers only · same data as Fleet map"
        loadHrefPrefix="/c/loads"
        height={440}
      />
    </div>
  );
}
