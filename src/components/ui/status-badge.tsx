"use client";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const STATUS_CLASS: Record<string, string> = {
  DRAFT: "bg-surface-low border-outline-strong text-muted-foreground",
  PENDING_ADMIN: "bg-surface-low border-outline-strong text-muted-foreground",
  PUBLISHED: "bg-surface-container border-brand-dark text-brand-dark",
  RECEIVING_OFFERS: "bg-brand-accent/20 border-brand-accent text-brand-dark",
  OFFER_SELECTED: "bg-brand-accent/20 border-brand-accent text-brand-dark",
  ASSIGNED: "bg-surface-container border-brand-dark text-brand-dark",
  IN_TRANSIT: "bg-surface-container border-brand-dark text-brand-dark",
  DELIVERED: "bg-success-container border-success text-success",
  CANCELLED: "bg-error-container border-destructive text-destructive",
  EXPIRED: "bg-error-container border-destructive text-destructive",
  PENDING: "bg-surface-low border-outline-strong text-muted-foreground",
  ACCEPTED: "bg-success-container border-success text-success",
  REJECTED: "bg-error-container border-destructive text-destructive",
  KYC_REJECTED: "bg-error-container border-destructive text-destructive",
  SUBMITTED: "bg-surface-low border-outline-strong text-muted-foreground",
  UNDER_REVIEW: "bg-surface-low border-outline-strong text-muted-foreground",
  APPROVED: "bg-success-container border-success text-success",
  ACTIVE: "bg-success-container border-success text-success",
  SUSPENDED: "bg-error-container border-destructive text-destructive",
  DELETED: "bg-surface-low border-outline-strong text-muted-foreground",
  INVITED: "bg-surface-low border-outline-strong text-muted-foreground",
  MAINTENANCE: "bg-surface-low border-outline-strong text-muted-foreground",
  INACTIVE: "bg-surface-low border-outline-strong text-muted-foreground",
  AWAITING_PAYMENT: "bg-surface-low border-outline-strong text-muted-foreground",
  AUTHORIZED: "bg-surface-container border-brand-dark text-brand-dark",
  CAPTURED: "bg-success-container border-success text-success",
  RELEASED: "bg-success-container border-success text-success",
  REFUNDED: "bg-error-container border-destructive text-destructive",
};

const PULSE = new Set(["RECEIVING_OFFERS", "PUBLISHED", "PENDING_ADMIN"]);

export function StatusBadge({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const t = useTranslations("status");
  const pulse = PULSE.has(status);
  const label = t.has(status) ? t(status as "DRAFT") : status;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[8px] border px-2.5 py-1 text-[11px] font-semibold",
        STATUS_CLASS[status] ||
          "bg-surface-low border-outline text-muted-foreground",
        className,
      )}
    >
      <span
        className={cn(
          "size-1.5 rounded-full bg-current",
          pulse && "animate-pulse",
        )}
      />
      {label}
    </span>
  );
}
