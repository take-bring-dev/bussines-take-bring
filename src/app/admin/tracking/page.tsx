import { redirect } from "next/navigation";
import { MapPinned } from "lucide-react";
import { TrackingLiveMap } from "@/components/location/tracking-live-map";
import { getSessionUser } from "@/lib/auth/session";

export default async function AdminTrackingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin/tracking");
  if (user.role !== "SUPER_ADMIN") redirect("/login");

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 py-4 md:px-6 lg:px-8">
      <header className="flex items-start gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <MapPinned className="size-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">Live tracking</h1>
          <p className="text-sm text-muted-foreground">
            All fleet drivers on one map. Hover a pin for driver, vehicle, and
            active load. Open a load for per-shipment tracking.
          </p>
        </div>
      </header>

      <TrackingLiveMap
        mode="fleet"
        title="All drivers"
        subtitle="Platform-wide · emoji = vehicle class · hover for load cargo & route"
        loadHrefPrefix="/admin/loads"
        height={480}
      />
    </div>
  );
}
