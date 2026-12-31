"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { translateApiError } from "@/lib/api-error";
import { labelIfPresent } from "@/lib/i18n-labels";

const REASON_MIN = 8;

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
  const reasonReady = note.trim().length >= REASON_MIN;

  async function decide(status: "APPROVED" | "REJECTED") {
    if (status === "REJECTED" && !reasonReady) {
      push(t("rejectReasonRequired"), "error");
      return;
    }
    setLoading(status === "APPROVED" ? "approve" : "reject");
    try {
      const res = await fetch("/api/admin/kyc", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          status,
          note: status === "REJECTED" ? note.trim() : undefined,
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
      if (data.mailSent === false) {
        push(
          status === "APPROVED"
            ? t("kycApprovedMailFailed", { name })
            : t("kycRejectedMailFailed", { name }),
          "error",
        );
      } else {
        push(
          status === "APPROVED"
            ? t("kycApprovedName", { name })
            : t("kycRejectedName", { name }),
          "success",
        );
      }
      setRejectOpen(false);
      setNote("");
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
            <textarea
              id="kyc-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t("rejectPlaceholder")}
              rows={4}
              className="flex min-h-24 w-full rounded-[8px] border border-outline bg-white px-3 py-2 text-xs text-foreground placeholder:text-outline-strong focus-visible:border-2 focus-visible:border-brand-dark focus-visible:outline-none"
            />
            <p className="text-[11px] text-muted-foreground">
              {t("rejectReasonHint")}
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              className="flex-1"
              variant="destructive"
              disabled={loading === "reject" || !reasonReady}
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

export function KycResendMail({ userId, name }: { userId: string; name: string }) {
  const { push } = useToast();
  const t = useTranslations("admin");
  const tc = useTranslations("common");
  const te = useTranslations("apiErrors");
  const [loading, setLoading] = useState(false);

  async function resend() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });
      const data = await res.json();
      if (!res.ok) {
        push(translateApiError(te, data.error, t("kycMailFailed")), "error");
        return;
      }
      push(t("kycMailSent", { name }), "success");
    } catch {
      push(tc("networkError"), "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button size="sm" variant="outline" disabled={loading} onClick={() => void resend()}>
      {loading ? "…" : t("resendRejectMail")}
    </Button>
  );
}
