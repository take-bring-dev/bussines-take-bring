"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  createdAt: string;
};

type Payload = {
  kycStatus: string;
  kycNote: string | null;
  requirements: Requirement[];
  documents: DocRow[];
  missingRequired: string[];
  canSubmit: boolean;
};

type StagedFile = {
  file: File;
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
  const { push } = useToast();
  const t = useTranslations("kyc");
  const ts = useTranslations("status");
  const tc = useTranslations("common");
  const te = useTranslations("apiErrors");
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [staged, setStaged] = useState<Record<string, StagedFile>>({});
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
    setStaged((prev) => ({ ...prev, [type]: { file } }));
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

  const canSubmit = useMemo(() => {
    if (!data || approved) return false;
    if (waitingOnAdmin && !editing) return false;
    return data.requirements
      .filter((r) => r.required)
      .every((r) => latestByType.has(r.type) || staged[r.type]);
  }, [data, latestByType, staged, approved, waitingOnAdmin, editing]);

  async function submitPackage() {
    if (!data || !canSubmit) return;
    setSubmitting(true);
    try {
      const entries = Object.entries(staged);
      for (const [type, { file, expiresAt }] of entries) {
        const form = new FormData();
        form.set("type", type);
        form.set("file", file);
        if (expiresAt) form.set("expiresAt", expiresAt);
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

      const res = await fetch("/api/kyc/submit", { method: "POST" });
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
          <p className="text-xs text-muted-foreground">{t("needRequired")}</p>
        ) : Object.keys(staged).length > 0 ? (
          <p className="text-xs text-muted-foreground">
            {t("queuedCount", { count: Object.keys(staged).length })}
          </p>
        ) : null}
      </div>
    </div>
  );
}
