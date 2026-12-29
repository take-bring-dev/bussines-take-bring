type Translator = {
  (key: string, values?: Record<string, string | number>): string;
  has: (key: string) => boolean;
};

export function labelIfPresent(t: Translator, key: string, fallback = key) {
  const safe = key.replaceAll(".", "_");
  if (t.has(safe)) return t(safe);
  if (!key.includes(".") && t.has(key)) return t(key);
  return fallback;
}
