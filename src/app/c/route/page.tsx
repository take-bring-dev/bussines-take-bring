import Link from "next/link";
import { redirect } from "next/navigation";
import { MapPinned } from "lucide-react";
import { DriverRouteMap, type RouteStop } from "@/components/location/driver-route-map";
import { getTranslations } from "next-intl/server";
import { getSessionUser } from "@/lib/auth/session";
import { geocodeAddress, googleMapsDirectionsUrl } from "@/lib/geocode";
import { prisma } from "@/lib/db";

export async function generateMetadata() {
  const t = await getTranslations("carrier");
  const tm = await getTranslations("maps");
  return { title: t("routeTitle"), description: tm("routeMeta") };
}

export default async function DriverRoutePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c/route");
  if (
    user.role !== "CARRIER_DRIVER" &&
    user.role !== "CARRIER_INDIVIDUAL" &&
    user.role !== "SUPER_ADMIN"
  ) {
    redirect("/c");
  }

  const t = await getTranslations("carrier");
  const tm = await getTranslations("maps");
  const tn = await getTranslations("nav");
  const tc = await getTranslations("common");

  const driver =
    user.role === "CARRIER_DRIVER"
      ? await prisma.driver.findUnique({ where: { userId: user.id } })
      : null;

  const applications = await prisma.loadApplication.findMany({
    where: {
      status: "ACCEPTED",
      load: { status: { in: ["ASSIGNED", "IN_TRANSIT"] } },
      OR: [
        { applicantUserId: user.id },
        ...(driver ? [{ driverId: driver.id }] : []),
      ],
    },
    include: {
      load: {
        select: {
          id: true,
          title: true,
          reference: true,
          status: true,
          pickupStreet: true,
          pickupZip: true,
          pickupCity: true,
          pickupCountry: true,
          pickupCompany: true,
          pickupLat: true,
          pickupLng: true,
          deliveryStreet: true,
          deliveryZip: true,
          deliveryCity: true,
          deliveryCountry: true,
          deliveryCompany: true,
          deliveryLat: true,
          deliveryLng: true,
          pickupWindowStart: true,
          deliveryWindowStart: true,
        },
      },
    },
    orderBy: { load: { pickupWindowStart: "asc" } },
    take: 12,
  });

  const stops: RouteStop[] = [];
  let seq = 1;

  for (const app of applications) {
    const load = app.load;
    const pickup =
      load.pickupLat != null && load.pickupLng != null
        ? { lat: load.pickupLat, lng: load.pickupLng }
        : await geocodeAddress({
            street: load.pickupStreet,
            zip: load.pickupZip,
            city: load.pickupCity,
            country: load.pickupCountry,
            label: load.pickupCompany || tc("pickup"),
          });
    if (pickup) {
      stops.push({
        id: `${load.id}-pickup`,
        kind: "pickup",
        seq: seq++,
        label: load.pickupCompany || tm("pickupStop", { city: load.pickupCity }),
        address: `${load.pickupStreet}, ${load.pickupZip} ${load.pickupCity}`,
        lat: pickup.lat,
        lng: pickup.lng,
        loadId: load.id,
        loadTitle: load.title || load.reference,
      });
    }

    const delivery =
      load.deliveryLat != null && load.deliveryLng != null
        ? { lat: load.deliveryLat, lng: load.deliveryLng }
        : await geocodeAddress({
            street: load.deliveryStreet,
            zip: load.deliveryZip,
            city: load.deliveryCity,
            country: load.deliveryCountry,
            label: load.deliveryCompany || tc("delivery"),
          });
    if (delivery) {
      stops.push({
        id: `${load.id}-delivery`,
        kind: "delivery",
        seq: seq++,
        label:
          load.deliveryCompany || tm("deliveryStop", { city: load.deliveryCity }),
        address: `${load.deliveryStreet}, ${load.deliveryZip} ${load.deliveryCity}`,
        lat: delivery.lat,
        lng: delivery.lng,
        loadId: load.id,
        loadTitle: load.title || load.reference,
      });
    }
  }

  const googleMapsUrl = googleMapsDirectionsUrl(
    stops.map((s) => ({ lat: s.lat, lng: s.lng })),
  );

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6">
      <header className="mb-5 flex items-start gap-3">
        <div className="grid size-10 place-items-center rounded-lg bg-primary/15 text-primary">
          <MapPinned className="size-5" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{t("routeTitle")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{tm("routeHint")}</p>
        </div>
      </header>

      {applications.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-surface-low p-8 text-center">
          <p className="text-sm text-muted-foreground">
            {tm("noJobs")}
          </p>
          <Link
            href="/c/loads"
            className="mt-3 inline-block text-sm font-semibold text-brand-dark underline"
          >
            {tn("myJobs")}
          </Link>
        </div>
      ) : (
        <DriverRouteMap stops={stops} googleMapsUrl={googleMapsUrl} />
      )}
    </div>
  );
}
