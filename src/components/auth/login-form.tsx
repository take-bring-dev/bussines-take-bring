"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password"),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        return;
      }
      const next = search.get("next") || data.redirectTo || "/s";
      router.push(next);
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  const fieldClass =
    "w-full rounded-full border border-white/70 bg-[#ECF8DF]/80 px-[22px] py-3.5 text-center text-[0.88rem] text-[#151E10] shadow-[inset_0_1px_0_rgba(255,255,255,0.85)] outline-none backdrop-blur-md transition placeholder:text-[#767964] focus:border-[#ABC629]/70 focus:bg-white/85 focus:shadow-[0_0_0_2px_rgba(171,198,41,0.45)]";

  return (
    <div className="flex w-full max-w-[310px] flex-col items-center">
      <h2 className="mb-1.5 text-[2rem] font-bold text-[#556500] lowercase">
        welcome
      </h2>
      <p className="mb-8 text-[0.88rem] text-[#454836]">
        Log in to your account to continue
      </p>

      {error ? (
        <p
          className="mb-4 w-full rounded-2xl bg-[#ffdad6] px-3 py-2 text-[0.76rem] font-medium text-[#ba1a1a]"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      <form
        className="flex w-full flex-col items-center gap-4"
        onSubmit={onSubmit}
      >
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="Email.........."
          aria-label="Email"
          className={fieldClass}
        />
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={8}
          placeholder="Password.........."
          aria-label="Password"
          className={fieldClass}
        />

        <span className="mt-[-4px] cursor-default text-[0.76rem] text-[#454836]">
          Forgot your password?
        </span>

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-[155px] rounded-full border-none bg-[#ABC629] px-5 py-[11px] text-[0.82rem] font-bold tracking-[0.8px] text-[#151E10] shadow-[0_6px_16px_rgba(171,198,41,0.4)] transition hover:translate-y-[-1px] hover:bg-[#8FA622] disabled:opacity-70"
        >
          {loading ? "…" : "LOG IN"}
        </button>
      </form>

      <p className="mt-4 text-[0.82rem] text-[#454836]">
        Don&apos;t have an account?
        <Link
          href="/register"
          className="ml-1 font-semibold text-[#556500] hover:underline"
        >
          sign up
        </Link>
      </p>
    </div>
  );
}
