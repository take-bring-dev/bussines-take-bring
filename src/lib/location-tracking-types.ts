import type { VehicleClass } from "@prisma/client";
import type { ActiveLoadInfo } from "@/lib/location-tracking-shared";

export type TrackingLocation = {
  userId: string;
  driverId: string | null;
  fullName: string;
  companyName: string | null;
  phone: string | null;
  vehicleLabel: string | null;
  vehiclePlate: string | null;
  vehicleClass: VehicleClass | null;
  emoji: string;
  lat: number;
  lng: number;
  speedMps: number | null;
  headingDeg: number | null;
  accuracyM: number | null;
  source: string;
  recordedAt: string;
  activeLoad: ActiveLoadInfo | null;
};
