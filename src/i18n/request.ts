import { getRequestConfig } from "next-intl/server";
import { resolveRequestLocale } from "./locale";
import en from "../../messages/en.json";
import de from "../../messages/de.json";
import ro from "../../messages/ro.json";
import extraShipperEn from "../../messages/extra-shipper.en.json";
import extraShipperDe from "../../messages/extra-shipper.de.json";
import extraShipperRo from "../../messages/extra-shipper.ro.json";
import extraCarrierEn from "../../messages/extra-carrier.en.json";
import extraCarrierDe from "../../messages/extra-carrier.de.json";
import extraCarrierRo from "../../messages/extra-carrier.ro.json";
import extraAdminEn from "../../messages/extra-admin.en.json";
import extraAdminDe from "../../messages/extra-admin.de.json";
import extraAdminRo from "../../messages/extra-admin.ro.json";

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function deepMerge(
  base: Record<string, unknown>,
  extra: Record<string, unknown>,
): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(extra)) {
    const current = out[key];
    if (isRecord(current) && isRecord(value)) {
      out[key] = deepMerge(current, value);
    } else {
      out[key] = value;
    }
  }
  return out;
}

const BASE = { en, de, ro } as const;
const EXTRAS = {
  en: [extraShipperEn, extraCarrierEn, extraAdminEn],
  de: [extraShipperDe, extraCarrierDe, extraAdminDe],
  ro: [extraShipperRo, extraCarrierRo, extraAdminRo],
} as const;

export default getRequestConfig(async () => {
  const locale = await resolveRequestLocale();
  const messages = EXTRAS[locale].reduce(
    (acc, extra) => deepMerge(acc, extra as Record<string, unknown>),
    BASE[locale] as unknown as Record<string, unknown>,
  );
  return { locale, messages };
});
