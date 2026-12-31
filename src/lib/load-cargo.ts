export const TEMPERATURE_MODES = [
  "AMBIENT",
  "CHILLED",
  "FROZEN",
  "CONTROLLED",
] as const;

export type TemperatureMode = (typeof TEMPERATURE_MODES)[number];

export function parseTemperatureMode(raw: unknown): TemperatureMode {
  const value = String(raw || "AMBIENT").toUpperCase();
  return TEMPERATURE_MODES.includes(value as TemperatureMode)
    ? (value as TemperatureMode)
    : "AMBIENT";
}

export function parsePositiveInt(raw: unknown) {
  const value = Number(raw);
  if (!Number.isFinite(value) || value <= 0) return null;
  return Math.round(value);
}

export function formatDimensions(
  lengthCm: number | null | undefined,
  widthCm: number | null | undefined,
  heightCm: number | null | undefined,
) {
  if (lengthCm == null && widthCm == null && heightCm == null) return null;
  return `${lengthCm ?? "—"} × ${widthCm ?? "—"} × ${heightCm ?? "—"} cm`;
}

export const TEMP_REPORT_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const TEMP_REPORT_MAX_BYTES = 5 * 1024 * 1024;
