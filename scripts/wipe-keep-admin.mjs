import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const ADMIN_EMAIL = (
  process.env.SEED_ADMIN_EMAIL || "admin@take-bring.eu"
).toLowerCase();
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "ChangeMeAdmin10!";

function candidateUrls() {
  const urls = [];
  const databaseUrl = process.env.DATABASE_URL?.replace(/^"|"$/g, "");
  const directUrl = process.env.DIRECT_URL?.replace(/^"|"$/g, "");
  if (databaseUrl) urls.push({ label: "DATABASE_URL", url: databaseUrl });
  if (directUrl) urls.push({ label: "DIRECT_URL", url: directUrl });
  if (databaseUrl) {
    try {
      const u = new URL(databaseUrl);
      const user = decodeURIComponent(u.username);
      const projectRef = user.includes(".") ? user.split(".")[1] : null;
      const password = decodeURIComponent(u.password);
      if (projectRef && password) {
        urls.push({
          label: "db.PROJECT.supabase.co",
          url: `postgresql://postgres:${encodeURIComponent(password)}@db.${projectRef}.supabase.co:5432/postgres?sslmode=require`,
        });
      }
    } catch {
      /* ignore */
    }
  }
  return urls;
}

async function connect() {
  for (const c of candidateUrls()) {
    const prisma = new PrismaClient({ datasources: { db: { url: c.url } } });
    try {
      await prisma.$queryRaw`select 1 as ok`;
      console.log(`Connected via ${c.label}`);
      return prisma;
    } catch (e) {
      console.warn(`Fail ${c.label}:`, e?.message || e);
      await prisma.$disconnect().catch(() => undefined);
    }
  }
  throw new Error("All database connection attempts failed.");
}

async function main() {
  const prisma = await connect();

  const steps = [
    () => prisma.auditLog.deleteMany(),
    () => prisma.document.deleteMany(),
    () => prisma.deviceToken.deleteMany(),
    () => prisma.notification.deleteMany(),
    () => prisma.escrowPayment.deleteMany(),
    () => prisma.loadApplication.deleteMany(),
    () => prisma.driverLocationPoint.deleteMany(),
    () => prisma.driverLocationLatest.deleteMany(),
    () => prisma.load.deleteMany(),
    () => prisma.driver.deleteMany(),
    () => prisma.vehicle.deleteMany(),
    () => prisma.carrierCompanyProfile.deleteMany(),
    () => prisma.carrierIndividualProfile.deleteMany(),
    () => prisma.shipperProfile.deleteMany(),
    () => prisma.passwordResetToken.deleteMany(),
    () => prisma.authSession.deleteMany(),
    () => prisma.profile.deleteMany(),
    () => prisma.user.deleteMany(),
  ];

  for (const step of steps) {
    const r = await step();
    console.log("deleted", r.count);
  }

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const admin = await prisma.user.create({
    data: {
      email: ADMIN_EMAIL,
      passwordHash,
      role: "SUPER_ADMIN",
      status: "ACTIVE",
      name: "Platform Admin",
      profile: { create: { kycStatus: "APPROVED" } },
    },
  });

  const users = await prisma.user.findMany({
    select: { email: true, role: true },
  });

  console.log("\nDatabase cleared. Only super admin remains.\n");
  console.log("  Admin:", admin.email);
  console.log("  Password:", ADMIN_PASSWORD);
  console.log(
    "  Users in DB:",
    users.length,
    users.map((u) => `${u.email} (${u.role})`).join(", "),
  );

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
