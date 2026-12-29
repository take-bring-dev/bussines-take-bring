"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { translateApiError } from "@/lib/api-error";
import { labelIfPresent } from "@/lib/i18n-labels";

export function KycActions({ userId, name }: { userId: string; name: string }) {
  const router = useRouter();
  const { push } = useToast();
  const t = useTranslations("admin");
  const tc = useTranslations("common");
  const te = useTranslations("apiErrors");
  const tk = useTranslations("kyc");
  const [rejectOpen, setRejectOpen] = useState(false);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);

  async function decide(status: "APPROVED" | "REJECTED") {
    setLoading(status === "APPROVED" ? "approve" : "reject");
    try {
      const res = await fetch("/api/admin/kyc", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          status,
          note: status === "REJECTED" ? note : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        const missing = Array.isArray(data.missing)
          ? data.missing
              .filter((type: unknown): type is string => typeof type === "string")
              .map((type: string) => labelIfPresent(tk, type, type))
          : [];
        push(
          missing.length
            ? t("kycMissingNamed", { docs: missing.join(", ") })
            : translateApiError(te, data.error, t("kycUpdateFailed")),
          "error",
        );
        return;
      }
      push(
        status === "APPROVED"
          ? t("kycApprovedName", { name })
          : t("kycRejectedName", { name }),
        "success",
      );
      setRejectOpen(false);
      router.refresh();
    } catch {
      push(tc("networkError"), "error");
    } finally {
      setLoading(null);
    }
  }

  return (
    <>
      <div className="flex gap-2">
        <Button
          size="sm"
          disabled={!!loading}
          onClick={() => void decide("APPROVED")}
        >
          {loading === "approve" ? "…" : t("approve")}
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!!loading}
          onClick={() => setRejectOpen(true)}
        >
          {t("reject")}
        </Button>
      </div>
      <Sheet
        open={rejectOpen}
        onClose={() => setRejectOpen(false)}
        title={t("rejectKyc")}
        description={t("rejectReasonFor", { name })}
      >
        <div className="space-y-3">
          <div className="space-y-2">
            <Label htmlFor="kyc-note">{t("reason")}</Label>
            <Input
              id="kyc-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("rejectPlaceholder")}
            />
          </div>
          <div className="flex gap-2">
            <Button
              className="flex-1"
              variant="destructive"
              disabled={loading === "reject"}
              onClick={() => void decide("REJECTED")}
            >
              {loading === "reject" ? "…" : t("confirmReject")}
            </Button>
            <Button
              className="flex-1"
              variant="outline"
              onClick={() => setRejectOpen(false)}
            >
              {tc("cancel")}
            </Button>
          </div>
        </div>
      </Sheet>
    </>
  );
}
