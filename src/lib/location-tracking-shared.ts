import type { VehicleClass } from "@prisma/client";

export type ActiveLoadInfo = {
  id: string;
  reference: string | null;
  status: string;
  pickupCity: string;
  pickupCountry: string;
  deliveryCity: string;
  deliveryCountry: string;
  cargoDescription: string;
};

export function vehicleEmoji(vehicleClass: VehicleClass | string | null | undefined) {
  switch (vehicleClass) {
    case "CAR":
      return "🚗";
    case "VAN_3_5T":
      return "🚐";
    case "TRUCK_7_5T":
    case "TRUCK_12T":
      return "🚚";
    case "TRUCK_24T":
    case "TRUCK_40T":
      return "🚛";
    case "OTHER":
      return "🛻";
    default:
      return "🚚";
  }
}

export function formatVehicleClass(vehicleClass: string | null | undefined) {
  if (!vehicleClass) return null;
  return vehicleClass.replace(/_/g, " ");
}

/** Build hover / popup lines for a tracking marker. */
export function trackingTooltipLines(loc: {
  fullName: string;
  companyName?: string | null;
  vehicleLabel?: string | null;
  vehiclePlate?: string | null;
  vehicleClass?: string | null;
  phone?: string | null;
  source?: string;
  recordedAt?: string;
  activeLoad?: ActiveLoadInfo | null;
}) {
  const lines: string[] = [loc.fullName];
  if (loc.companyName) lines.push(loc.companyName);
  const vehicleBits = [
    loc.vehicleLabel,
    loc.vehiclePlate ? `(${loc.vehiclePlate})` : null,
    formatVehicleClass(loc.vehicleClass),
  ].filter(Boolean);
  if (vehicleBits.length) lines.push(vehicleBits.join(" "));
  if (loc.phone) lines.push(loc.phone);

  if (loc.activeLoad) {
    const ref =
      loc.activeLoad.reference ||
      `TB-${loc.activeLoad.id.slice(0, 8).toUpperCase()}`;
    lines.push(`Load ${ref} · ${loc.activeLoad.status.replace(/_/g, " ")}`);
    lines.push(
      `${loc.activeLoad.pickupCity}, ${loc.activeLoad.pickupCountry} → ${loc.activeLoad.deliveryCity}, ${loc.activeLoad.deliveryCountry}`,
    );
    if (loc.activeLoad.cargoDescription) {
      const cargo =
        loc.activeLoad.cargoDescription.length > 80
          ? `${loc.activeLoad.cargoDescription.slice(0, 77)}…`
          : loc.activeLoad.cargoDescription;
      lines.push(cargo);
    }
  } else {
    lines.push("No active load");
  }

  if (loc.recordedAt) {
    lines.push(new Date(loc.recordedAt).toLocaleString("de-DE"));
  }
  if (loc.source) lines.push(`Source: ${loc.source}`);
  return lines;
}
