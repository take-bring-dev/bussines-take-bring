import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, roleHome, setAuthCookies } from "@/lib/auth/session";
import {
  LOCALE_COOKIE,
  isAppLocale,
  localeCookieOptions,
  normalizeLocale,
} from "@/i18n/config";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      language?: string;
    };
    const email = body.email?.trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required." }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.status !== "ACTIVE") {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    const tokens = await createSession(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name || user.email,
      },
      { userAgent: request.headers.get("user-agent") || undefined },
    );

    await prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: "auth.login",
        entityType: "user",
        entityId: user.id,
      },
    });

    let redirectTo = roleHome(user.role);
    if (user.role !== "SUPER_ADMIN") {
      const { userNeedsKycGate } = await import("@/lib/kyc");
      if (
        await userNeedsKycGate({
          id: user.id,
          role: user.role,
        })
      ) {
        redirectTo = "/activation";
      } else if (
        user.role === "CARRIER_DRIVER" ||
        user.role === "CARRIER_INDIVIDUAL"
      ) {
        const { driverNeedsTraccarGate } = await import("@/lib/traccar-gate");
        if (await driverNeedsTraccarGate({ id: user.id, role: user.role })) {
          redirectTo = "/traccar-setup";
        }
      }
    }

    const language = isAppLocale(body.language)
      ? body.language
      : normalizeLocale(user.language);
    if (language !== normalizeLocale(user.language)) {
      await prisma.user.update({
        where: { id: user.id },
        data: { language },
      });
    }

    const response = NextResponse.json({
      ok: true,
      redirectTo,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
    });
    setAuthCookies(response, tokens);
    response.cookies.set({
      name: LOCALE_COOKIE,
      value: language,
      ...localeCookieOptions(),
    });
    return response;
  } catch (error) {
    console.error("login error", error);
    return NextResponse.json({ error: "Login failed." }, { status: 500 });
  }
}
