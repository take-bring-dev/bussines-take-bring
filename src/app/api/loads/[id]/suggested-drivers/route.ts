import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRoles } from "@/lib/auth/session";
import { getCompanyForAdmin } from "@/lib/fleet";
import { rankDriversForLoad } from "@/lib/driver-ranking";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireRoles("CARRIER_COMPANY_ADMIN", "SUPER_ADMIN");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const company = await getCompanyForAdmin(auth.user.id);
  if (!company) {
    return NextResponse.json({ error: "Company required." }, { status: 400 });
  }

  const { id } = await context.params;
  const load = await prisma.load.findUnique({
    where: { id },
    select: {
      id: true,
      pickupCity: true,
      pickupLat: true,
      pickupLng: true,
      pickupWindowStart: true,
    },
  });
  if (!load) {
    return NextResponse.json({ error: "Load not found." }, { status: 404 });
  }

  const drivers = await rankDriversForLoad({
    companyId: company.id,
    pickupLat: load.pickupLat,
    pickupLng: load.pickupLng,
    pickupCity: load.pickupCity,
    pickupWindowStart: load.pickupWindowStart,
  });

  return NextResponse.json({
    loadId: load.id,
    pickupCity: load.pickupCity,
    pickupLat: load.pickupLat,
    pickupLng: load.pickupLng,
    drivers,
    groups: {
      nearby: drivers.filter((d) => d.bucket === "nearby"),
      expected: drivers.filter((d) => d.bucket === "expected"),
      vacant: drivers.filter((d) => d.bucket === "vacant"),
    },
  });
}
