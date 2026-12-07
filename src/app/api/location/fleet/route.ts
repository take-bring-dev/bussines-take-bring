import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRoles } from "@/lib/auth/session";
import { getCompanyForAdmin } from "@/lib/fleet";
import { buildTrackingLocations } from "@/lib/location-tracking";

/** Latest locations for company fleet (or all drivers for admin). */
export async function GET() {
  const auth = await requireRoles(
    "CARRIER_COMPANY_ADMIN",
    "SUPER_ADMIN",
  );
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  let userIds: string[] = [];

  if (auth.user.role === "SUPER_ADMIN") {
    const drivers = await prisma.driver.findMany({
      where: { userId: { not: null }, status: { not: "SUSPENDED" } },
      select: { userId: true },
    });
    userIds = drivers.map((d) => d.userId!).filter(Boolean);
  } else {
    const company = await getCompanyForAdmin(auth.user.id);
    if (!company) {
      return NextResponse.json({ error: "Company required." }, { status: 400 });
    }
    const drivers = await prisma.driver.findMany({
      where: {
        companyId: company.id,
        userId: { not: null },
        status: { not: "SUSPENDED" },
      },
      select: { userId: true },
    });
    userIds = drivers.map((d) => d.userId!).filter(Boolean);
  }

  const locations = await buildTrackingLocations(userIds);
  return NextResponse.json({ locations, scope: auth.user.role === "SUPER_ADMIN" ? "all" : "fleet" });
}
