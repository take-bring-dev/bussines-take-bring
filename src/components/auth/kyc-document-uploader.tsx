"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, FileUp, Loader2, PencilLine, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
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
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [staged, setStaged] = useState<Record<string, StagedFile>>({});
  const [submitting, setSubmitting] = useState(false);
  /** Allow re-picking files after a package was already submitted */
  const [editing, setEditing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/kyc/documents");
      const json = (await res.json()) as Payload & { error?: string };
      if (!res.ok) {
        push(json.error || "Could not load KYC checklist", "error");
        return;
      }
      setData(json);
      // Incomplete SUBMITTED packages (legacy auto-submit) stay editable
      if (
        json.kycStatus === "SUBMITTED" &&
        json.missingRequired.length > 0
      ) {
        setEditing(true);
      }
    } finally {
      setLoading(false);
    }
  }, [push]);

  useEffect(() => {
    void load();
  }, [load]);

  function stageFile(type: string, file: File) {
    if (!ALLOWED_MIME.has(file.type)) {
      push("Only PDF, JPG, PNG, or WebP allowed.", "error");
      return;
    }
    if (file.size > MAX_BYTES) {
      push("File too large (max 5 MB).", "error");
      return;
    }
    setStaged((prev) => ({ ...prev, [type]: { file } }));
    push(`${file.name} ready — not sent until you submit`, "success");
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
          push(json.error || `Failed to upload ${file.name}`, "error");
          return;
        }
      }

      const res = await fetch("/api/kyc/submit", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        push(json.error || "Submit failed", "error");
        await load();
        return;
      }

      setStaged({});
      setEditing(false);
      push("KYC package submitted for admin review", "success");
      await load();
      onSubmitted?.();
    } finally {
      setSubmitting(false);
    }
  }

  if (loading && !data) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading EU document checklist…
      </p>
    );
  }
  if (!data) return null;

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border bg-surface-low p-3 text-xs text-muted-foreground">
        <p className="font-semibold text-foreground">EU compliance documents</p>
        <p className="mt-1">
          Use <strong className="text-foreground">Choose file</strong> on each row
          (PDF/JPG/PNG/WebP, max 5&nbsp;MB). Files stay on this device until you click{" "}
          <strong className="text-foreground">Submit for admin review</strong>.
        </p>
        <p className="mt-2 font-medium text-foreground">
          Status: {data.kycStatus.replace(/_/g, " ")}
          {data.kycNote ? ` — ${data.kycNote}` : ""}
        </p>
        {waitingOnAdmin && !editing ? (
          <p className="mt-2 rounded-md bg-card px-2.5 py-2 text-[11px] text-foreground">
            Package is with super admin at <code>/admin/kyc</code>. File pickers are
            hidden until you click <strong>Edit documents</strong> below (or admin
            rejects).
          </p>
        ) : null}
      </div>

      <ul className="space-y-2">
        {data.requirements.map((req) => {
          const existing = latestByType.get(req.type);
          const pending = staged[req.type];
          const missing = req.required && !existing && !pending;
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
                    {req.label}
                    {req.required ? (
                      <span className="ml-1 text-destructive">*</span>
                    ) : (
                      <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                        optional
                      </span>
                    )}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    {req.hint}
                  </p>
                  {pending ? (
                    <p className="mt-1 inline-flex flex-wrap items-center gap-1 text-[11px] font-medium text-[#556500]">
                      <CheckCircle2 className="size-3.5 shrink-0" />
                      {pending.file.name}
                      <span className="font-normal text-muted-foreground">
                        (queued — not uploaded yet)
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
                        view
                      </a>
                    </p>
                  ) : canEditFiles ? (
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      No file chosen yet
                    </p>
                  ) : null}
                </div>
                {canEditFiles ? (
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#556500]/30 bg-[#ABC629] px-3 py-2 text-xs font-bold text-[#151E10] shadow-sm hover:bg-[#8FA622]">
                    <Upload className="size-3.5" />
                    {pending || existing ? "Replace file" : "Choose file"}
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
            Edit documents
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
          {waitingOnAdmin && editing
            ? "Resubmit for admin review"
            : "Submit for admin review"}
        </Button>

        {approved ? (
          <p className="text-xs text-muted-foreground">KYC approved.</p>
        ) : waitingOnAdmin && !editing ? (
          <p className="text-xs text-muted-foreground">
            Waiting for super admin at /admin/kyc.
          </p>
        ) : !canSubmit ? (
          <p className="text-xs text-muted-foreground">
            Choose all required (*) files with the lime buttons, then submit.
          </p>
        ) : Object.keys(staged).length > 0 ? (
          <p className="text-xs text-muted-foreground">
            {Object.keys(staged).length} file(s) queued locally — admin sees them
            only after submit.
          </p>
        ) : null}
      </div>
    </div>
  );
}
