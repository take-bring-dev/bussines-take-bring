"use client";

import { TrackingLiveMap } from "@/components/location/tracking-live-map";

export function FleetLiveMap({ className }: { className?: string }) {
  return (
    <TrackingLiveMap
      mode="fleet"
      title="Live fleet map"
      subtitle="Your drivers · hover vehicle for details · Traccar or TBD open"
      loadHrefPrefix="/c/loads"
      className={className}
      height={360}
    />
  );
}
