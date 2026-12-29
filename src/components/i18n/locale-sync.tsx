"use client";

import { useLocale } from "next-intl";
import { useEffect } from "react";
import { persistClientLocale } from "@/lib/language-client";
import { normalizeLocale } from "@/i18n/config";

/** Keep localStorage + IndexedDB aligned with the server locale (push fallback). */
export function LocaleSync() {
  const locale = useLocale();
  useEffect(() => {
    void persistClientLocale(normalizeLocale(locale));
  }, [locale]);
  return null;
}
