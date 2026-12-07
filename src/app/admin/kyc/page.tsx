import { redirect } from "next/navigation";
import type { Prisma } from "@prisma/client";
import { ExternalLink, Shield } from "lucide-react";
import { KycActions } from "@/components/admin/kyc-actions";
import { StatusBadge } from "@/components/ui/status-badge";
import { prisma } from "@/lib/db";
import { getSessionUser } from "@/lib/auth/session";
import { formatStatus } from "@/lib/format";
import { kycRequirementsForRole } from "@/lib/kyc";

export default async function AdminKycPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>;
}) {
  const user = await getSessionUser();
  if (!user || user.role !== "SUPER_ADMIN") redirect("/login");

  const { filter: rawFilter } = await searchParams;
  const filter =
    rawFilter === "rejected" || rawFilter === "all" || rawFilter === "approved"
      ? rawFilter
      : "pending";

  const where: Prisma.ProfileWhereInput =
    filter === "rejected"
      ? { kycStatus: "REJECTED" }
      : filter === "approved"
        ? { kycStatus: "APPROVED" }
        : filter === "all"
          ? {}
          : { kycStatus: { in: ["SUBMITTED", "UNDER_REVIEW"] } };

  const queue = await prisma.profile.findMany({
    where,
    orderBy: { updatedAt: "asc" },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          phone: true,
          shipperProfile: true,
          carrierIndividual: true,
          carrierCompanyAdmin: true,
          documents: {
            orderBy: { createdAt: "desc" },
            select: {
              id: true,
              type: true,
              fileName: true,
              mimeType: true,
              sizeBytes: true,
              expiresAt: true,
              status: true,
              createdAt: true,
            },
          },
        },
      },
    },
    take: 100,
  });

  const pendingCount = await prisma.profile.count({
    where: { kycStatus: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
  });

  const chips = [
    { key: "pending", label: "Awaiting decision", href: "/admin/kyc" },
    { key: "approved", label: "Approved", href: "/admin/kyc?filter=approved" },
    { key: "rejected", label: "Rejected", href: "/admin/kyc?filter=rejected" },
    { key: "all", label: "All", href: "/admin/kyc?filter=all" },
  ] as const;

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col px-4 py-4 md:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 pb-6 md:flex-row md:items-end">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-medium tracking-wider text-primary uppercase">
            <span className="size-2 rounded-full bg-primary-container" />
            <span>Platform Control Center • Compliance</span>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight md:text-[32px] md:leading-10">
            KYC review queue
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground md:text-base">
            Review EU diligence documents. Users cannot create loads or bid until
            you approve.
          </p>
        </div>
        <div className="flex items-center gap-1.5 rounded-lg bg-surface-container px-2 py-1.5 text-[11px] font-medium text-muted-foreground shadow-sm">
          <Shield className="size-4 text-primary" />
          <span>{pendingCount} awaiting decision</span>
        </div>
      </div>

      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {chips.map((chip) => {
          const active = filter === chip.key;
          return (
            <a
              key={chip.key}
              href={chip.href}
              className={
                active
                  ? "shrink-0 rounded-full bg-primary-container px-3 py-1.5 text-xs font-semibold text-on-primary-container shadow-sm"
                  : "shrink-0 rounded-full bg-surface-container px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-surface-high"
              }
            >
              {chip.label}
            </a>
          );
        })}
      </div>

      <div className="flex flex-col gap-4">
        {!queue.length ? (
          <div className="rounded-lg bg-card px-4 py-12 text-center text-sm text-muted-foreground shadow-sm">
            KYC queue is clear for this filter.
          </div>
        ) : null}
        {queue.map((item) => {
          const u = item.user;
          const name = u.name || u.email;
          const requirements = kycRequirementsForRole(u.role);
          const have = new Set(u.documents.map((d) => d.type));
          const shipper = u.shipperProfile;
          const individual = u.carrierIndividual;
          const company = u.carrierCompanyAdmin;

          return (
            <article
              key={item.id}
              className="rounded-lg bg-card p-4 shadow-sm"
            >
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{name}</p>
                      <StatusBadge status={item.kycStatus} />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {u.email} · {formatStatus(u.role)}
                      {u.phone ? ` · ${u.phone}` : ""}
                    </p>
                    {item.kycNote ? (
                      <p className="mt-2 text-xs text-destructive">
                        Note: {item.kycNote}
                      </p>
                    ) : null}
                  </div>

                  {shipper ? (
                    <dl className="grid gap-1 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">Company</dt>
                        <dd className="font-medium">
                          {shipper.companyName || "—"} ({shipper.legalForm || "—"})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">VAT</dt>
                        <dd className="font-medium">{shipper.vatId || "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Registration</dt>
                        <dd className="font-medium">
                          {shipper.registrationNo || "—"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Billing</dt>
                        <dd className="font-medium">
                          {shipper.billingCity}, {shipper.billingCountry}
                        </dd>
                      </div>
                    </dl>
                  ) : null}

                  {company ? (
                    <dl className="grid gap-1 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">Carrier company</dt>
                        <dd className="font-medium">
                          {company.companyName} ({company.legalForm || "—"})
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">VAT</dt>
                        <dd className="font-medium">{company.vatId}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Address</dt>
                        <dd className="font-medium">
                          {company.addressCity}, {company.addressCountry}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Fleet est.</dt>
                        <dd className="font-medium">
                          {company.fleetSizeEstimate ?? "—"}
                        </dd>
                      </div>
                    </dl>
                  ) : null}

                  {individual ? (
                    <dl className="grid gap-1 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="text-muted-foreground">Owner-operator</dt>
                        <dd className="font-medium">{individual.fullName}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">VAT</dt>
                        <dd className="font-medium">{individual.vatId || "—"}</dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Vehicle</dt>
                        <dd className="font-medium">
                          {formatStatus(individual.vehicleClass)} ·{" "}
                          {individual.plateNumber}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">Address</dt>
                        <dd className="font-medium">
                          {individual.addressCity}, {individual.addressCountry}
                        </dd>
                      </div>
                    </dl>
                  ) : null}

                  <div>
                    <p className="mb-1.5 text-[11px] font-bold tracking-wider uppercase">
                      EU document checklist
                    </p>
                    <ul className="space-y-1 text-xs">
                      {requirements.map((req) => {
                        const ok = have.has(req.type);
                        return (
                          <li
                            key={req.type}
                            className={
                              ok
                                ? "text-success"
                                : req.required
                                  ? "text-destructive"
                                  : "text-muted-foreground"
                            }
                          >
                            {ok ? "✓" : req.required ? "✗" : "○"} {req.label}
                            {!req.required ? " (optional)" : ""}
                          </li>
                        );
                      })}
                    </ul>
                  </div>

                  {u.documents.length ? (
                    <div>
                      <p className="mb-1.5 text-[11px] font-bold tracking-wider uppercase">
                        Uploaded files
                      </p>
                      <ul className="space-y-1">
                        {u.documents.map((d) => (
                          <li key={d.id}>
                            <a
                              href={`/api/documents/${d.id}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-hover underline"
                            >
                              {formatStatus(d.type)} · {d.fileName}
                              <ExternalLink className="size-3" />
                            </a>
                            {d.expiresAt ? (
                              <span className="ml-2 text-[11px] text-muted-foreground">
                                exp {d.expiresAt.toISOString().slice(0, 10)}
                              </span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      No documents uploaded yet.
                    </p>
                  )}
                </div>

                {["SUBMITTED", "UNDER_REVIEW"].includes(item.kycStatus) ? (
                  <KycActions userId={u.id} name={name} />
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
