"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";

type RankedDriver = {
  id: string;
  fullName: string;
  vehicleId: string | null;
  vehicleLabel: string | null;
  bucket: "nearby" | "expected" | "vacant";
  bucketLabel: string;
  distanceKm: number | null;
  reason: string;
};

const BUCKET_ORDER = ["nearby", "expected", "vacant"] as const;

const BUCKET_STYLE: Record<string, string> = {
  nearby: "bg-success-container/50 text-success",
  expected: "bg-primary/15 text-primary",
  vacant: "bg-surface-container text-muted-foreground",
};

export function AssignFleetPanel({
  loadId,
  initialVehicleId,
  initialDriverId,
}: {
  loadId: string;
  initialVehicleId?: string | null;
  initialDriverId?: string | null;
}) {
  const router = useRouter();
  const { push } = useToast();
  const [vehicles, setVehicles] = useState<
    { id: string; label: string; plateNumber: string }[]
  >([]);
  const [drivers, setDrivers] = useState<RankedDriver[]>([]);
  const [vehicleId, setVehicleId] = useState(initialVehicleId || "");
  const [driverId, setDriverId] = useState(initialDriverId || "");
  const [loading, setLoading] = useState(false);
  const [loadingDrivers, setLoadingDrivers] = useState(true);

  useEffect(() => {
    void (async () => {
      setLoadingDrivers(true);
      try {
        const [vRes, dRes] = await Promise.all([
          fetch("/api/fleet/vehicles"),
          fetch(`/api/loads/${loadId}/suggested-drivers`),
        ]);
        if (vRes.ok) {
          const j = await vRes.json();
          setVehicles(j.vehicles || []);
        }
        if (dRes.ok) {
          const j = await dRes.json();
          setDrivers(j.drivers || []);
        } else {
          // Fallback flat list
          const fallback = await fetch("/api/fleet/drivers");
          if (fallback.ok) {
            const j = await fallback.json();
            setDrivers(
              (j.drivers || [])
                .filter((d: { status: string }) => d.status !== "SUSPENDED")
                .map(
                  (d: {
                    id: string;
                    fullName: string;
                    vehicleId: string | null;
                  }) => ({
                    id: d.id,
                    fullName: d.fullName,
                    vehicleId: d.vehicleId,
                    vehicleLabel: null,
                    bucket: "vacant" as const,
                    bucketLabel: "Driver",
                    distanceKm: null,
                    reason: "",
                  }),
                ),
            );
          }
        }
      } finally {
        setLoadingDrivers(false);
      }
    })();
  }, [loadId]);

  const grouped = useMemo(() => {
    return BUCKET_ORDER.map((bucket) => ({
      bucket,
      label:
        bucket === "nearby"
          ? "Already in / near pickup area"
          : bucket === "expected"
            ? "Expected there by pickup time"
            : "Vacant / other drivers",
      items: drivers.filter((d) => d.bucket === bucket),
    })).filter((g) => g.items.length > 0);
  }, [drivers]);

  async function save() {
    setLoading(true);
    try {
      const res = await fetch(`/api/loads/${loadId}/assign-fleet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: vehicleId || null,
          driverId: driverId || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        push(data.error || "Assign failed", "error");
        return;
      }
      push("Driver & truck assigned", "success");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface-low p-4">
      <div>
        <p className="text-sm font-semibold">Assign driver & truck</p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Drivers sorted: nearby first → expected by pickup → vacant.
        </p>
      </div>

      <div className="space-y-1.5">
        <Label>Suggested drivers</Label>
        {loadingDrivers ? (
          <p className="text-xs text-muted-foreground">Ranking drivers…</p>
        ) : (
          <div className="max-h-64 space-y-3 overflow-y-auto rounded-md border border-border bg-card p-2">
            {grouped.map((g) => (
              <div key={g.bucket}>
                <p className="mb-1 px-1 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                  {g.label}
                </p>
                <ul className="space-y-1">
                  {g.items.map((d) => {
                    const selected = driverId === d.id;
                    return (
                      <li key={d.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setDriverId(d.id);
                            if (d.vehicleId) setVehicleId(d.vehicleId);
                          }}
                          className={cn(
                            "flex w-full flex-col gap-0.5 rounded-md px-2.5 py-2 text-left text-sm transition",
                            selected
                              ? "bg-primary/15 ring-1 ring-primary/40"
                              : "hover:bg-surface-low",
                          )}
                        >
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">{d.fullName}</span>
                            <span
                              className={cn(
                                "rounded-full px-1.5 py-0.5 text-[10px] font-bold",
                                BUCKET_STYLE[d.bucket],
                              )}
                            >
                              {d.bucketLabel}
                            </span>
                          </span>
                          <span className="text-[11px] text-muted-foreground">
                            {d.reason}
                            {d.vehicleLabel ? ` · ${d.vehicleLabel}` : ""}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {drivers.length === 0 ? (
              <p className="px-2 py-3 text-xs text-muted-foreground">
                No drivers in fleet yet.
              </p>
            ) : null}
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="assign-driver">Driver</Label>
          <select
            id="assign-driver"
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
            value={driverId}
            onChange={(e) => {
              const id = e.target.value;
              setDriverId(id);
              const d = drivers.find((x) => x.id === id);
              if (d?.vehicleId) setVehicleId(d.vehicleId);
            }}
          >
            <option value="">Select driver</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                [{d.bucketLabel}] {d.fullName}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="assign-truck">Truck</Label>
          <select
            id="assign-truck"
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
          >
            <option value="">Select truck</option>
            {vehicles.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} ({v.plateNumber})
              </option>
            ))}
          </select>
        </div>
      </div>
      <Button size="sm" disabled={loading} onClick={() => void save()}>
        {loading ? "Saving…" : "Save assignment"}
      </Button>
    </div>
  );
}
