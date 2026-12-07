import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { CarrierChrome } from "@/components/layout/carrier-chrome";
import { LocationTracker } from "@/components/location/location-tracker";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/db";

const CARRIER_ROLES = [
  "CARRIER_INDIVIDUAL",
  "CARRIER_COMPANY_ADMIN",
  "CARRIER_DRIVER",
  "SUPER_ADMIN",
] as const;

export default async function CarrierLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/c");
  if (!CARRIER_ROLES.includes(user.role as (typeof CARRIER_ROLES)[number])) {
    redirect("/login");
  }

  if (user.role !== "SUPER_ADMIN") {
    const { userNeedsKycGate } = await import("@/lib/kyc");
    if (await userNeedsKycGate(user)) redirect("/activation");
  }

  const hdrs = await headers();
  const pathname = hdrs.get("x-pathname") || "";
  const onGpsSetup = pathname === "/c/gps-setup" || pathname.startsWith("/c/gps-setup/");

  if (user.role === "CARRIER_DRIVER" && !onGpsSetup) {
    const { driverNeedsGpsGate } = await import("@/lib/driver-gps");
    if (await driverNeedsGpsGate(user)) redirect("/c/gps-setup");
  }

  const [company, individual, driver, unreadCount, activeTrip] =
    await Promise.all([
      prisma.carrierCompanyProfile.findUnique({
        where: { adminUserId: user.id },
      }),
      prisma.carrierIndividualProfile.findUnique({
        where: { userId: user.id },
      }),
      prisma.driver.findUnique({ where: { userId: user.id } }),
      prisma.notification.count({
        where: { userId: user.id, readAt: null },
      }),
      prisma.loadApplication.findFirst({
        where: {
          status: "ACCEPTED",
          load: { status: { in: ["ASSIGNED", "IN_TRANSIT"] } },
          OR: [
            { applicantUserId: user.id },
            ...(user.role === "CARRIER_DRIVER"
              ? [{ driver: { userId: user.id } }]
              : []),
          ],
        },
        select: { id: true },
      }),
    ]);

  const companyName =
    company?.companyName?.trim() ||
    individual?.fullName?.trim() ||
    driver?.fullName?.trim() ||
    user.name ||
    user.email.split("@")[0] ||
    "Carrier";

  // Drivers: always push GPS while TBD is open (Traccar covers closed app).
  // Individuals: while on an active trip.
  const trackWhileOpen =
    user.role === "CARRIER_DRIVER" ||
    (Boolean(activeTrip) && user.role === "CARRIER_INDIVIDUAL");

  return (
    <CarrierChrome
      companyName={companyName}
      vatId={company?.vatId || individual?.vatId}
      unreadCount={unreadCount}
      role={user.role}
    >
      <LocationTracker enabled={trackWhileOpen} />
      {children}
    </CarrierChrome>
  );
}
