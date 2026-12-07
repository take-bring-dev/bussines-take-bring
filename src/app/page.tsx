import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthSplitShell } from "@/components/auth/auth-split-shell";
import { LoginForm } from "@/components/auth/login-form";
import { brand } from "@/config/brand";
import { getSessionUser, roleHome } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: `Sign in · ${brand.name}`,
  description:
    "Log in to Take & Bring Business — EU freight marketplace for shippers, carriers, and admins.",
  robots: { index: true, follow: true },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  if (user) {
    const { next } = await searchParams;
    redirect(next || roleHome(user.role));
  }

  return (
    <AuthSplitShell
      panelTitle="Welcome Back!"
      panelBody={"To stay connected with us\nplease login with your personal info"}
      panelCtaHref="/register"
      panelCtaLabel="SIGN UP"
    >
      <Suspense
        fallback={
          <p className="text-sm text-muted-foreground">Loading sign-in…</p>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthSplitShell>
  );
}
