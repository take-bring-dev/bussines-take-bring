import { NextResponse } from "next/server";
import { reverseGeocode, searchPlaces } from "@/lib/geocode";
import { requireUser } from "@/lib/auth/session";

export async function GET(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const { traccarForbiddenResponse } = await import("@/lib/traccar-gate");
  const traccarBlocked = await traccarForbiddenResponse(auth.user);
  if (traccarBlocked) return traccarBlocked;

  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim() || "";
  const lat = searchParams.get("lat");
  const lng = searchParams.get("lng");

  if (lat != null && lng != null) {
    const place = await reverseGeocode(Number(lat), Number(lng));
    return NextResponse.json({ places: place ? [place] : [] });
  }

  if (q.length < 3) {
    return NextResponse.json({ places: [] });
  }

  const places = await searchPlaces(q, 7);
  return NextResponse.json({ places });
}
