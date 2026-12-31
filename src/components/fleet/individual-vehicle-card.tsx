"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useToast } from "@/components/ui/toast";
import { translateApiError } from "@/lib/api-error";

export function IndividualVehicleCard({
  fullName,
  plateNumber,
  vehicleLabel,
  payloadLabel,
  cityLine,
  refrigerated,
}: {
  fullName: string;
  plateNumber: string;
  vehicleLabel: string;
  payloadLabel: string;
  cityLine: string;
  refrigerated: boolean;
}) {
  const router = useRouter();
  const { push } = useToast();
  const t = useTranslations("fleet");
  const te = useTranslations("apiErrors");
  const [checked, setChecked] = useState(refrigerated);
  const [saving, setSaving] = useState(false);

  async function save(next: boolean) {
    setChecked(next);
    setSaving(true);
    try {
      const res = await fetch("/api/fleet/individual", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refrigerated: next }),
      });
      const data = await res.json();
      if (!res.ok) {
        setChecked(!next);
        push(translateApiError(te, data.error, t("failed")), "error");
        return;
      }
      push(t("vehicleUpdated"), "success");
      router.refresh();
    } catch {
      setChecked(!next);
      push(t("failed"), "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{fullName}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {plateNumber} · {vehicleLabel} · {payloadLabel}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{cityLine}</p>
        </div>
      </div>
      <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={checked}
          disabled={saving}
          onChange={(e) => void save(e.target.checked)}
          className="size-4 rounded accent-[var(--brand-dark)]"
        />
        {t("refrigeratedTruck")}
      </label>
      <p className="mt-4 text-xs text-muted-foreground">{t("individualHint")}</p>
    </article>
  );
}
