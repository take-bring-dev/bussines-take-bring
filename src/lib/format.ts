export function formatStatus(status: string) {
  return status
    .toLowerCase()
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export function localeTag(locale: string) {
  if (locale === "de") return "de-DE";
  if (locale === "ro") return "ro-RO";
  return "en-GB";
}

export function translatedLabel(
  t: { has: (key: string) => boolean; (key: string): string },
  key: string,
  fallback: string,
) {
  const safe = key.replaceAll(".", "_");
  if (t.has(safe)) return t(safe);
  if (!key.includes(".") && t.has(key)) return t(key);
  return fallback;
}

export function formatMoney(
  value: number | string | { toString(): string },
  currency = "EUR",
  locale = "en",
) {
  const n = typeof value === "number" ? value : Number(value.toString());
  return new Intl.NumberFormat(localeTag(locale), {
    style: "currency",
    currency,
  }).format(Number.isFinite(n) ? n : 0);
}

export function formatWindow(
  start: Date | string,
  end: Date | string,
  locale = "en",
) {
  const s = new Date(start);
  const e = new Date(end);
  const tag = localeTag(locale);
  const opts: Intl.DateTimeFormatOptions = {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  };
  return `${s.toLocaleString(tag, opts)} – ${e.toLocaleString(tag, {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}
