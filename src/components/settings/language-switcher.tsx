"use client";

import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LOCALES, LOCALE_LABELS, type AppLocale } from "@/i18n/config";
import { canonicalizeAuthPath } from "@/i18n/paths";
import { saveLocale } from "@/lib/language-client";
import { cn } from "@/lib/utils";

export function LanguageSwitcher({
  onSaved,
}: {
  onSaved?: (locale: AppLocale) => void;
}) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("settings");
  const router = useRouter();
  const [busy, setBusy] = useState<AppLocale | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function choose(next: AppLocale) {
    if (next === locale || busy) return;
    setBusy(next);
    setError(null);
    try {
      await saveLocale(next);
      onSaved?.(next);
      const canonical = canonicalizeAuthPath(window.location.pathname);
      if (canonical.pathname !== window.location.pathname) {
        router.replace(`${canonical.pathname}${window.location.search}`);
      }
      router.refresh();
    } catch {
      setError(t("languageSaveFailed"));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-foreground">{t("languageHint")}</p>
      <div className="flex flex-wrap gap-1.5">
        {LOCALES.map((code) => (
          <button
            key={code}
            type="button"
            disabled={Boolean(busy)}
            onClick={() => void choose(code)}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
              locale === code
                ? "bg-primary-container text-on-primary-container"
                : "bg-surface-low text-muted-foreground hover:bg-surface-high",
            )}
          >
            {LOCALE_LABELS[code]}
          </button>
        ))}
      </div>
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}
