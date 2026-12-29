import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import {
  LOCALE_COOKIE,
  isAppLocale,
  localeCookieOptions,
} from "@/i18n/config";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const language = body.language;
  if (!isAppLocale(language)) {
    return NextResponse.json(
      { error: "Language must be English, German, or Romanian." },
      { status: 400 },
    );
  }

  const session = await getSessionUser();
  if (session) {
    await prisma.user.update({
      where: { id: session.id },
      data: { language },
    });
  }

  const response = NextResponse.json({ ok: true, language });
  response.cookies.set({
    name: LOCALE_COOKIE,
    value: language,
    ...localeCookieOptions(),
  });
  return response;
}
