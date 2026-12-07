import { redirect } from "next/navigation";
import { MapPinned } from "lucide-react";
import { TrackingLiveMap } from "@/components/location/tracking-live-map";
import { getSessionUser } from "@/lib/auth/session";

export default async function ShipperTrackingPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/s/tracking");
  if (user.role !== "SHIPPER" && user.role !== "SUPER_ADMIN") {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-4 py-4 md:px-6">
      <header className="flex items-start gap-3">
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/15 text-primary">
          <MapPinned className="size-5" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight">Track my loads</h1>
          <p className="text-sm text-muted-foreground">
            Live GPS for your assigned / in-transit shipments. Filter by load,
            hover a vehicle for driver and cargo details.
          </p>
        </div>
      </header>

      <TrackingLiveMap
        mode="shipper"
        title="My shipments"
        subtitle="Only your loads · filter chips below · hover pin for details"
        loadHrefPrefix="/s/loads"
        height={440}
        showLoadFilter
      />
    </div>
  );
}
