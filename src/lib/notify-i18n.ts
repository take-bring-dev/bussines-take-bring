import en from "../../messages/en.json";
import de from "../../messages/de.json";
import ro from "../../messages/ro.json";
import { normalizeLocale, type AppLocale } from "@/i18n/config";

type NotifyMessages = typeof en.notify;

const CATALOG: Record<AppLocale, NotifyMessages> = {
  en: en.notify,
  de: de.notify,
  ro: ro.notify,
};

export type NotifyVars = Record<string, string | number | null | undefined>;

function interpolate(template: string, vars: NotifyVars) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = vars[key];
    return value == null ? "" : String(value);
  });
}

function notifyKey(type: string, suffix: "title" | "body") {
  return `${type.replaceAll(".", "_")}_${suffix}` as keyof NotifyMessages;
}

export function localizeNotification(input: {
  locale: string | null | undefined;
  type: string;
  title: string;
  body?: string | null;
  vars?: NotifyVars;
  titleKey?: string;
  bodyKey?: string;
}): { title: string; body: string | null } {
  const locale = normalizeLocale(input.locale);
  const pack = CATALOG[locale];
  const vars = input.vars ?? {};
  const titleKey = (input.titleKey ?? notifyKey(input.type, "title")) as keyof NotifyMessages;
  const bodyKey = (input.bodyKey ?? notifyKey(input.type, "body")) as keyof NotifyMessages;
  const titleTpl = pack[titleKey];
  const bodyTpl = pack[bodyKey];
  return {
    title: typeof titleTpl === "string" ? interpolate(titleTpl, vars) : input.title,
    body:
      typeof bodyTpl === "string"
        ? interpolate(bodyTpl, vars)
        : (input.body ?? null),
  };
}
