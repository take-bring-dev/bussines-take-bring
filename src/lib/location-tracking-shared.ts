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

const SOURCE_KEYS: Record<string, string> = {
  pwa: "sourcePwa",
  "pwa-watch": "sourcePwa",
  "pwa-setup": "sourcePwaSetup",
  "pwa-sw": "sourcePwaSw",
  "pwa-sw-ping": "sourcePwaSw",
  "sw-ping": "sourcePwaSw",
  traccar: "sourceTraccar",
  "traccar-ingest": "sourceTraccar",
};

type SourceTranslator = {
  (key: string, values?: Record<string, string | number>): string;
  has: (key: string) => boolean;
};

/** Show a translated GPS source name in map tooltips. */
export function translateLocationSource(t: SourceTranslator, source: string) {
  const key = SOURCE_KEYS[source];
  const label = key && t.has(key) ? t(key) : source;
  return t.has("source") ? t("source", { source: label }) : label;
}

export function translateVehicleClass(
  t: { (key: string): string; has: (key: string) => boolean },
  vehicleClass: string | null | undefined,
) {
  if (!vehicleClass) return null;
  const safe = vehicleClass.replaceAll(".", "_");
  if (t.has(safe)) return t(safe);
  if (!vehicleClass.includes(".") && t.has(vehicleClass)) return t(vehicleClass);
  return formatVehicleClass(vehicleClass);
}

const FALLBACK_TRACKER_NAMES = new Set(["Driver", "Carrier"]);

/** Replace generic English tracker fallbacks with the active UI language. */
export function translateTrackerName(
  t: { (key: string): string; has: (key: string) => boolean },
  name: string | null | undefined,
) {
  const value = name?.trim() || "";
  if (!value || FALLBACK_TRACKER_NAMES.has(value)) {
    return t.has("driver") ? t("driver") : value || "Driver";
  }
  return value;
}

/** Build hover / popup lines for a tracking marker. */
export function trackingTooltipLines(
  loc: {
    fullName: string;
    companyName?: string | null;
    vehicleLabel?: string | null;
    vehiclePlate?: string | null;
    vehicleClass?: string | null;
    phone?: string | null;
    source?: string;
    recordedAt?: string;
    activeLoad?: ActiveLoadInfo | null;
  },
  labels?: {
    loadLine?: (ref: string, status: string) => string;
    noActiveLoad?: string;
    source?: (source: string) => string;
    localeTag?: string;
  },
) {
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
    const status = loc.activeLoad.status;
    lines.push(
      labels?.loadLine
        ? labels.loadLine(ref, status)
        : `Load ${ref} · ${status.replace(/_/g, " ")}`,
    );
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
    lines.push(labels?.noActiveLoad || "No active load");
  }

  if (loc.recordedAt) {
    lines.push(
      new Date(loc.recordedAt).toLocaleString(labels?.localeTag || "en-GB"),
    );
  }
  if (loc.source) {
    lines.push(labels?.source ? labels.source(loc.source) : `Source: ${loc.source}`);
  }
  return lines;
}
