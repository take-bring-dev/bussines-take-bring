import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isAppLocale,
  normalizeLocale,
  type AppLocale,
} from "./config";

export async function resolveRequestLocale(): Promise<AppLocale> {
  const jar = await cookies();
  const fromCookie = jar.get(LOCALE_COOKIE)?.value;
  if (isAppLocale(fromCookie)) return fromCookie;

  try {
    const session = await getSessionUser();
    if (session) {
      const user = await prisma.user.findUnique({
        where: { id: session.id },
        select: { language: true },
      });
      if (user?.language) return normalizeLocale(user.language);
    }
  } catch {
    /* unauthenticated or DB unavailable */
  }

  return DEFAULT_LOCALE;
}

export async function resolveUserLocale(userId: string): Promise<AppLocale> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { language: true },
  });
  return normalizeLocale(user?.language);
}
