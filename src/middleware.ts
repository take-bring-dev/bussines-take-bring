import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/constants";
import { LOCALE_COOKIE, localeCookieOptions } from "@/i18n/config";
import { canonicalizeAuthPath } from "@/i18n/paths";

const PROTECTED = ["/s", "/c", "/admin", "/activation", "/traccar-setup"];

function getSecret() {
  const secret = process.env.PLATFORM_JWT_SECRET?.trim();
  if (!secret) return null;
  return new TextEncoder().encode(secret);
}

async function hasValidToken(request: NextRequest) {
  const secret = getSecret();
  if (!secret) return false;
  const access = request.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = request.cookies.get(REFRESH_COOKIE)?.value;
  for (const token of [access, refresh]) {
    if (!token) continue;
    try {
      await jwtVerify(token, secret);
      return true;
    } catch {
      /* try next */
    }
  }
  return false;
}

export async function middleware(request: NextRequest) {
  const canonical = canonicalizeAuthPath(request.nextUrl.pathname);
  if (
    canonical.pathname !== request.nextUrl.pathname ||
    canonical.locale
  ) {
    const url = request.nextUrl.clone();
    url.pathname = canonical.pathname;
    const redirect = NextResponse.redirect(url);
    if (canonical.locale) {
      redirect.cookies.set({
        name: LOCALE_COOKIE,
        value: canonical.locale,
        ...localeCookieOptions(),
      });
    }
    return redirect;
  }

  const pathname = canonical.pathname;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", pathname);

  const needsAuth = PROTECTED.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (!needsAuth) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  if (await hasValidToken(request)) {
    return NextResponse.next({
      request: { headers: requestHeaders },
    });
  }

  const login = new URL("/login", request.url);
  login.searchParams.set("next", pathname);
  return NextResponse.redirect(login);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
  ],
};
