"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

/**
 * On /activation: when admin sets profiles.kyc_status = APPROVED, leave the lock screen.
 */
export function KycApprovalWatcher({
  userId,
  homeHref,
}: {
  userId: string;
  homeHref: string;
}) {
  const router = useRouter();

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      const id = window.setInterval(() => {
        void fetch("/api/auth/me", { cache: "no-store", credentials: "same-origin" })
          .then((r) => r.json())
          .then((j: { user?: { profile?: { kycStatus?: string } } | null }) => {
            if (j.user?.profile?.kycStatus === "APPROVED") {
              router.replace(homeHref);
              router.refresh();
            }
          })
          .catch(() => {});
      }, 8_000);
      return () => window.clearInterval(id);
    }

    const channel = supabase
      .channel(`kyc:${userId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "profiles",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          const next = (payload.new as { kyc_status?: string } | null)?.kyc_status;
          if (next === "APPROVED") {
            router.replace(homeHref);
            router.refresh();
          }
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [homeHref, router, userId]);

  return null;
}
