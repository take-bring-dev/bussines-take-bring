"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { LOCALES, LOCALE_LABELS, type AppLocale } from "@/i18n/config";
import { canonicalizeAuthPath } from "@/i18n/paths";
import { saveLocale } from "@/lib/language-client";
import { cn } from "@/lib/utils";

export function LanguageWidget({ className }: { className?: string }) {
  const locale = useLocale() as AppLocale;
  const t = useTranslations("auth");
  const ts = useTranslations("settings");
  const router = useRouter();
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  async function choose(next: AppLocale) {
    if (next === locale || busy) {
      setOpen(false);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await saveLocale(next);
      setOpen(false);
      const canonical = canonicalizeAuthPath(window.location.pathname);
      if (canonical.pathname !== window.location.pathname) {
        router.replace(`${canonical.pathname}${window.location.search}`);
      }
      router.refresh();
    } catch {
      setError(ts("languageSaveFailed"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      ref={rootRef}
      className={cn(
        "fixed z-50 flex flex-col items-end gap-1",
        "right-4 top-4 max-md:top-auto max-md:bottom-[max(1rem,env(safe-area-inset-bottom))]",
        className,
      )}
    >
      <button
        type="button"
        aria-label={t("language")}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        disabled={busy}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "flex h-10 min-w-[9.5rem] items-center gap-2 rounded-[8px] border border-outline bg-white px-3 text-xs font-semibold text-foreground shadow-sm transition-colors",
          "hover:border-outline-strong hover:bg-surface-low",
          "focus-visible:border-2 focus-visible:border-brand-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgba(171,198,41,0.35)]",
          "disabled:cursor-not-allowed disabled:opacity-50",
          open && "border-brand-dark ring-2 ring-[rgba(171,198,41,0.35)]",
        )}
      >
        <Globe className="size-3.5 shrink-0 text-brand-dark" aria-hidden />
        <span className="flex-1 text-left">{LOCALE_LABELS[locale]}</span>
        <ChevronDown
          className={cn(
            "size-3.5 shrink-0 text-outline-strong transition-transform",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      {open ? (
        <ul
          id={listId}
          role="listbox"
          aria-label={t("language")}
          className={cn(
            "absolute right-0 z-50 min-w-full overflow-hidden rounded-[8px] border border-outline bg-white py-1 shadow-[0_12px_32px_rgba(21,30,16,0.16)]",
            "top-[calc(100%+6px)] max-md:top-auto max-md:bottom-[calc(100%+6px)]",
          )}
        >
          {LOCALES.map((code) => {
            const selected = locale === code;
            return (
              <li key={code} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={busy}
                  onClick={() => void choose(code)}
                  className={cn(
                    "flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-xs font-semibold transition-colors",
                    selected
                      ? "bg-primary-container text-on-primary-container"
                      : "text-foreground hover:bg-surface-low",
                  )}
                >
                  {LOCALE_LABELS[code]}
                  {selected ? (
                    <Check className="size-3.5 shrink-0" aria-hidden />
                  ) : (
                    <span className="size-3.5" aria-hidden />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}

      {error ? (
        <p className="max-w-[12rem] text-right text-xs text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
