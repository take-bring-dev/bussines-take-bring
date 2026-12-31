import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireRoles } from "@/lib/auth/session";

export async function PATCH(request: Request) {
  const auth = await requireRoles("CARRIER_INDIVIDUAL");
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const profile = await prisma.carrierIndividualProfile.findUnique({
    where: { userId: auth.user.id },
  });
  if (!profile) {
    return NextResponse.json({ error: "No driver profile." }, { status: 400 });
  }

  const body = await request.json().catch(() => ({}));
  if (body.refrigerated == null) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const updated = await prisma.carrierIndividualProfile.update({
    where: { userId: auth.user.id },
    data: { refrigerated: Boolean(body.refrigerated) },
    select: {
      refrigerated: true,
      plateNumber: true,
      vehicleClass: true,
      maxPayloadKg: true,
    },
  });

  return NextResponse.json({ ok: true, vehicle: updated });
}
