"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, FileUp, Loader2, PencilLine, Upload } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { translateApiError } from "@/lib/api-error";
import { labelIfPresent } from "@/lib/i18n-labels";
import { cn } from "@/lib/utils";

type Requirement = {
  type: string;
  label: string;
  required: boolean;
  hint: string;
};

type DocRow = {
  id: string;
  type: string;
  fileName: string;
  status: string;
  startsAt: string | null;
  expiresAt: string | null;
  createdAt: string;
};

type Payload = {
  role: string;
  kycStatus: string;
  kycNote: string | null;
  refrigeratedConsentAt: string | null;
  needsRefrigeratedConsent: boolean;
  needsInsuranceDates: boolean;
  requirements: Requirement[];
  documents: DocRow[];
  missingRequired: string[];
  canSubmit: boolean;
};

type StagedFile = {
  file: File;
  startsAt?: string;
  expiresAt?: string;
};

const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_BYTES = 5 * 1024 * 1024;

export function KycDocumentUploader({
  onSubmitted,
}: {
  onSubmitted?: () => void;
}) {
  const router = useRouter();
  const { push } = useToast();
  const t = useTranslations("kyc");
  const ts = useTranslations("status");
  const tc = useTranslations("common");
  const te = useTranslations("apiErrors");
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [staged, setStaged] = useState<Record<string, StagedFile>>({});
  const [insuranceStart, setInsuranceStart] = useState("");
  const [insuranceExpiry, setInsuranceExpiry] = useState("");
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/kyc/documents");
      const json = (await res.json()) as Payload & { error?: string };
      if (!res.ok) {
        push(translateApiError(te, json.error, t("loadFailed")), "error");
        return;
      }
      setData(json);
      setConsent(Boolean(json.refrigeratedConsentAt));
      const insurance = json.documents.find((doc) => doc.type === "CARRIER_INSURANCE");
      setInsuranceStart(insurance?.startsAt ? insurance.startsAt.slice(0, 10) : "");
      setInsuranceExpiry(insurance?.expiresAt ? insurance.expiresAt.slice(0, 10) : "");
      if (
        json.kycStatus === "SUBMITTED" &&
        json.missingRequired.length > 0
      ) {
        setEditing(true);
      }
    } finally {
      setLoading(false);
    }
  }, [push, t, te]);

  useEffect(() => {
    void load();
  }, [load]);

  function stageFile(type: string, file: File) {
    if (!ALLOWED_MIME.has(file.type)) {
      push(t("badType"), "error");
      return;
    }
    if (file.size > MAX_BYTES) {
      push(t("tooLarge"), "error");
      return;
    }
    setStaged((prev) => ({
      ...prev,
      [type]: {
        file,
        startsAt: type === "CARRIER_INSURANCE" ? insuranceStart : undefined,
        expiresAt: type === "CARRIER_INSURANCE" ? insuranceExpiry : undefined,
      },
    }));
    push(t("fileReady", { name: file.name }), "success");
  }

  const latestByType = useMemo(() => {
    const map = new Map<string, DocRow>();
    if (!data) return map;
    for (const d of data.documents) {
      if (!map.has(d.type)) map.set(d.type, d);
    }
    return map;
  }, [data]);

  const waitingOnAdmin =
    data?.kycStatus === "SUBMITTED" || data?.kycStatus === "UNDER_REVIEW";
  const approved = data?.kycStatus === "APPROVED";
  const canEditFiles = !approved && (!waitingOnAdmin || editing);

  const insuranceDatesReady = useMemo(() => {
    if (!data?.needsInsuranceDates) return true;
    if (!insuranceStart || !insuranceExpiry) return false;
    return insuranceExpiry > insuranceStart;
  }, [data, insuranceStart, insuranceExpiry]);

  const consentReady = !data?.needsRefrigeratedConsent || consent;

  const canSubmit = useMemo(() => {
    if (!data || approved) return false;
    if (waitingOnAdmin && !editing) return false;
    if (!insuranceDatesReady || !consentReady) return false;
    const filesReady = data.requirements
      .filter((r) => r.required)
      .every((r) => latestByType.has(r.type) || staged[r.type]);
    if (!filesReady) return false;
    if (data.needsInsuranceDates) {
      const existing = latestByType.get("CARRIER_INSURANCE");
      const datesMatchSaved =
        existing?.startsAt?.slice(0, 10) === insuranceStart &&
        existing?.expiresAt?.slice(0, 10) === insuranceExpiry;
      if (!staged.CARRIER_INSURANCE && !datesMatchSaved) return false;
    }
    return true;
  }, [
    data,
    latestByType,
    staged,
    approved,
    waitingOnAdmin,
    editing,
    insuranceDatesReady,
    consentReady,
    insuranceStart,
    insuranceExpiry,
  ]);

  async function submitPackage() {
    if (!data || !canSubmit) return;
    setSubmitting(true);
    try {
      const entries = Object.entries(staged);
      const savedInsurance = latestByType.get("CARRIER_INSURANCE");
      const savedDatesMatch =
        savedInsurance?.startsAt?.slice(0, 10) === insuranceStart &&
        savedInsurance?.expiresAt?.slice(0, 10) === insuranceExpiry;
      if (
        data.needsInsuranceDates &&
        !staged.CARRIER_INSURANCE &&
        savedInsurance &&
        !savedDatesMatch
      ) {
        push(t("insuranceReplaceForDates"), "error");
        setSubmitting(false);
        return;
      }
      for (const [type, { file }] of entries) {
        const form = new FormData();
        form.set("type", type);
        form.set("file", file);
        if (type === "CARRIER_INSURANCE") {
          form.set("startsAt", insuranceStart);
          form.set("expiresAt", insuranceExpiry);
        }
        const res = await fetch("/api/kyc/documents", {
          method: "POST",
          body: form,
        });
        const json = await res.json();
        if (!res.ok) {
          push(
            translateApiError(te, json.error, t("uploadFailed", { name: file.name })),
            "error",
          );
          return;
        }
      }

      const res = await fetch("/api/kyc/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          refrigeratedConsent: data.needsRefrigeratedConsent ? consent : undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        push(translateApiError(te, json.error, t("submitFailed")), "error");
        await load();
        return;
      }

      setStaged({});
      setEditing(false);
      push(t("submittedToast"), "success");
      await load();
      router.refresh();
      onSubmitted?.();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !data) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> {t("loadingChecklist")}
      </p>
    );
  }
  if (!data) return null;

  const statusLabel = labelIfPresent(
    ts,
    data.kycStatus === "REJECTED" ? "KYC_REJECTED" : data.kycStatus,
    data.kycStatus,
  );

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-surface-low p-3 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground">{t("checklistTitle")}</p>
        <p className="mt-1">{t("checklistHint")}</p>
        <p className="mt-2 font-medium text-foreground">
          {t("currentStatus")}: {statusLabel}
          {data.kycNote ? ` — ${data.kycNote}` : ""}
        </p>
        {data.kycStatus === "REJECTED" ? (
          <p className="mt-2 rounded-md bg-error-container px-2.5 py-2 text-[11px] text-destructive">
            {data.kycNote
              ? t("rejectedReason", { reason: data.kycNote })
              : t("rejected")}
          </p>
        ) : null}
        {waitingOnAdmin && !editing ? (
          <p className="mt-2 rounded-md bg-card px-2.5 py-2 text-[11px] text-foreground">
            {t("waitingReview")}
          </p>
        ) : null}
      </div>

      <ul className="space-y-2">
        {data.requirements.map((req) => {
          const existing = latestByType.get(req.type);
          const pending = staged[req.type];
          const missing = req.required && !existing && !pending;
          const label = labelIfPresent(t, req.type, req.label);
          const hintKey = `${req.type}_HINT`;
          const hint = labelIfPresent(t, hintKey, req.hint);
          return (
            <li
              key={req.type}
              className={cn(
                "rounded-lg border bg-card p-3",
                missing && canEditFiles
                  ? "border-destructive/40"
                  : "border-border",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">
                    {label}
                    {req.required ? (
                      <span className="ml-1 text-destructive">*</span>
                    ) : (
                      <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                        {tc("optional")}
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {hint}
                  </p>
                  {req.type === "CARRIER_INSURANCE" && canEditFiles ? (
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      <label className="text-[11px] font-medium text-foreground">
                        {t("insuranceStart")}
                        <input
                          type="date"
                          value={insuranceStart}
                          onChange={(e) => setInsuranceStart(e.target.value)}
                          className="mt-1 flex h-9 w-full rounded-[8px] border border-outline bg-white px-2 text-xs"
                        />
                      </label>
                      <label className="text-[11px] font-medium text-foreground">
                        {t("insuranceExpiry")}
                        <input
                          type="date"
                          value={insuranceExpiry}
                          onChange={(e) => setInsuranceExpiry(e.target.value)}
                          className="mt-1 flex h-9 w-full rounded-[8px] border border-outline bg-white px-2 text-xs"
                        />
                      </label>
                    </div>
                  ) : null}
                  {pending ? (
                    <p className="mt-1 inline-flex flex-wrap items-center gap-1 text-[11px] font-medium text-[#556500]">
                      <CheckCircle2 className="size-3.5 shrink-0" />
                      {pending.file.name}
                      <span className="font-normal text-muted-foreground">
                        {t("queuedNote")}
                      </span>
                    </p>
                  ) : existing ? (
                    <p className="mt-1 inline-flex flex-wrap items-center gap-1 text-[11px] font-medium text-success">
                      <CheckCircle2 className="size-3.5 shrink-0" />
                      {existing.fileName}
                      <a
                        className="ml-1 underline"
                        href={`/api/documents/${existing.id}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {t("viewFile")}
                      </a>
                    </p>
                  ) : canEditFiles ? (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {t("noFile")}
                    </p>
                  ) : null}
                </div>
                {canEditFiles ? (
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#556500]/30 bg-[#ABC629] px-3 py-2 text-xs font-bold text-[#151E10] shadow-sm hover:bg-[#8FA622]">
                    <Upload className="size-3.5" />
                    {pending || existing ? t("replaceFile") : t("chooseFile")}
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={submitting}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) stageFile(req.type, f);
                        e.target.value = "";
                      }}
                    />
                  </label>
                ) : null}
              </div>
            </li>
          );
        })}
      </ul>

      {data.needsRefrigeratedConsent ? (
        <label className="flex items-start gap-2 rounded-lg border border-border bg-card p-3 text-xs text-foreground">
          <input
            type="checkbox"
            className="mt-0.5"
            checked={consent}
            disabled={!canEditFiles || Boolean(data.refrigeratedConsentAt)}
            onChange={(e) => setConsent(e.target.checked)}
          />
          <span>{t("refrigeratedConsent")}</span>
        </label>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {waitingOnAdmin && !editing && !approved ? (
          <Button
            type="button"
            variant="outline"
            className="gap-1.5"
            onClick={() => setEditing(true)}
          >
            <PencilLine className="size-4" />
            {t("editDocuments")}
          </Button>
        ) : null}

        <Button
          disabled={!canSubmit || submitting || approved}
          onClick={() => void submitPackage()}
          className="gap-1.5 bg-[#ABC629] text-[#151E10] hover:bg-[#8FA622]"
        >
          {submitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <FileUp className="size-4" />
          )}
          {waitingOnAdmin && editing ? t("resubmit") : t("submit")}
        </Button>

        {approved ? (
          <p className="text-xs text-muted-foreground">{t("approvedShort")}</p>
        ) : waitingOnAdmin && !editing ? (
          <p className="text-xs text-muted-foreground">{t("waitingReview")}</p>
        ) : !canSubmit ? (
          <p className="text-xs text-muted-foreground">
            {!insuranceDatesReady
              ? t("needInsuranceDates")
              : data.needsInsuranceDates &&
                  latestByType.has("CARRIER_INSURANCE") &&
                  !staged.CARRIER_INSURANCE &&
                  (latestByType.get("CARRIER_INSURANCE")?.startsAt?.slice(0, 10) !==
                    insuranceStart ||
                    latestByType.get("CARRIER_INSURANCE")?.expiresAt?.slice(0, 10) !==
                      insuranceExpiry)
                ? t("insuranceReplaceForDates")
                : !consentReady
                  ? t("needConsent")
                  : t("needRequired")}
          </p>
        ) : Object.keys(staged).length > 0 ? (
          <p className="text-xs text-muted-foreground">
            {t("queuedCount", { count: Object.keys(staged).length })}
          </p>
        ) : null}
      </div>
    </div>
  );
}
