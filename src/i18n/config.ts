export const LOCALES = ["en", "de", "ro"] as const;

export type AppLocale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "en";

export const LOCALE_COOKIE = "tb_biz_lang";

export const LOCALE_STORAGE_KEY = "tb_biz_lang";

export const LOCALE_EXPLICIT_KEY = "tb_biz_lang_set";

export const LOCALE_IDB_NAME = "tbd-i18n";

export const LOCALE_IDB_STORE = "prefs";

export const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "English",
  de: "Deutsch",
  ro: "Română",
};

export function isAppLocale(value: unknown): value is AppLocale {
  return value === "en" || value === "de" || value === "ro";
}

export function normalizeLocale(value: unknown): AppLocale {
  if (typeof value !== "string") return DEFAULT_LOCALE;
  const short = value.trim().toLowerCase().slice(0, 2);
  return isAppLocale(short) ? short : DEFAULT_LOCALE;
}

export function localeCookieOptions() {
  return {
    httpOnly: false,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  };
}
