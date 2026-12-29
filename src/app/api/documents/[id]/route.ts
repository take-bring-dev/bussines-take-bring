import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/auth/session";

/** Owner or super admin can download/view a KYC document. */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await requireUser();
  if (!auth.ok) {
    return NextResponse.json({ error: "Unauthorized" }, { status: auth.status });
  }

  const { userNeedsKycGate } = await import("@/lib/kyc");
  if (!(await userNeedsKycGate(auth.user))) {
    const { traccarForbiddenResponse } = await import("@/lib/traccar-gate");
    const traccarBlocked = await traccarForbiddenResponse(auth.user);
    if (traccarBlocked) return traccarBlocked;
  }

  const { id } = await context.params;
  const doc = await prisma.document.findUnique({ where: { id } });
  if (!doc || !doc.content) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const isOwner = doc.userId === auth.user.id;
  const isAdmin = auth.user.role === "SUPER_ADMIN";
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return new NextResponse(new Uint8Array(doc.content), {
    headers: {
      "Content-Type": doc.mimeType || "application/octet-stream",
      "Content-Disposition": `inline; filename="${doc.fileName.replace(/"/g, "")}"`,
      "Cache-Control": "private, max-age=60",
    },
  });
}
