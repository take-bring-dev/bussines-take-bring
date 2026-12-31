import { isAppLocale, type AppLocale } from "./config";

export function canonicalizeAuthPath(pathname: string): {
  pathname: string;
  locale: AppLocale | null;
} {
  const segments = pathname.split("/").filter(Boolean);
  let locale: AppLocale | null = null;
  let rest = segments;

  if (segments[0] && isAppLocale(segments[0])) {
    locale = segments[0];
    rest = segments.slice(1);
  }

  if (rest[0] === "signup") {
    rest = ["register", ...rest.slice(1)];
  }

  return {
    pathname: rest.length ? `/${rest.join("/")}` : "/",
    locale,
  };
}
