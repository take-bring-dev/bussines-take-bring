"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";

export type RealtimeTableSub = {
  /** Postgres table name (Prisma @@map), e.g. "notifications" */
  table: string;
  schema?: string;
  /**
   * Optional Realtime filter, e.g. `user_id=eq.<id>`.
   * Use `"auth.uid"` to substitute the logged-in user id from `/api/auth/me`.
   */
  filter?: string;
  event?: "INSERT" | "UPDATE" | "DELETE" | "*";
};

type Options = {
  /** Fallback poll while Realtime is quiet / unavailable. Default 30s when realtime on, else 8s. */
  intervalMs?: number;
  enabled?: boolean;
  /** Supabase Realtime postgres_changes — triggers an authenticated API refresh. */
  realtime?: RealtimeTableSub[];
};

async function fetchAuthUserId(): Promise<string | null> {
  try {
    const res = await fetch("/api/auth/me", {
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { user?: { id?: string } | null };
    return json.user?.id ?? null;
  } catch {
    return null;
  }
}

/**
 * Authenticated data refresh with optional Supabase table subscriptions.
 * Realtime only signals change; payloads are still loaded via our JWT APIs.
 */
export function useLivePoll<T>(url: string, options: Options = {}) {
  const { enabled = true, realtime = [] } = options;
  const hasRealtime = realtime.length > 0;
  const intervalMs =
    options.intervalMs ?? (hasRealtime ? 30_000 : 8_000);

  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [realtimeActive, setRealtimeActive] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const res = await fetch(url, {
        signal: ctrl.signal,
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = (await res.json()) as T;
      setData(json);
      setError(null);
      setUpdatedAt(new Date());
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
      setError((e as Error).message || "Refresh failed");
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    if (!enabled) return;
    void refresh();

    const tick = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const id = window.setInterval(tick, intervalMs);
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", tick);

    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", tick);
      abortRef.current?.abort();
    };
  }, [enabled, intervalMs, refresh]);

  const realtimeKey = JSON.stringify(realtime);

  useEffect(() => {
    const subs = JSON.parse(realtimeKey) as RealtimeTableSub[];
    if (!enabled || !subs.length) {
      setRealtimeActive(false);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setRealtimeActive(false);
      return;
    }

    let cancelled = false;
    let channel: ReturnType<typeof supabase.channel> | null = null;

    void (async () => {
      const userId = subs.some((s) => s.filter?.includes("auth.uid"))
        ? await fetchAuthUserId()
        : null;
      if (cancelled) return;

      const channelName = `live:${url}:${subs.map((s) => s.table).join(",")}`;
      let ch = supabase.channel(channelName);

      for (const sub of subs) {
        let filter = sub.filter;
        if (filter?.includes("auth.uid")) {
          if (!userId) continue;
          filter = filter.replaceAll("auth.uid", userId);
        }
        ch = ch.on(
          "postgres_changes",
          {
            event: sub.event ?? "*",
            schema: sub.schema ?? "public",
            table: sub.table,
            ...(filter ? { filter } : {}),
          },
          () => {
            if (document.visibilityState === "visible") void refresh();
          },
        );
      }

      channel = ch;
      ch.subscribe((status) => {
        if (!cancelled) {
          setRealtimeActive(status === "SUBSCRIBED");
        }
      });
    })();

    return () => {
      cancelled = true;
      setRealtimeActive(false);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [enabled, realtimeKey, refresh, url]);

  return { data, error, loading, updatedAt, refresh, realtimeActive };
}
