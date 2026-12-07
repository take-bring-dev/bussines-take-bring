import { PrismaClient } from "@prisma/client";

function withTimeout(url) {
  if (!url) return url;
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}connect_timeout=30&sslmode=require`;
}

const baseUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
const dbUrl = withTimeout(baseUrl);

const prisma = new PrismaClient({
  datasources: {
    db: { url: dbUrl },
  },
});

async function main() {
  await prisma.$connect();
  console.log("Connected.");

  const admins = await prisma.user.findMany({
    where: { role: "SUPER_ADMIN" },
    select: { id: true, email: true, name: true, role: true, status: true },
  });

  if (!admins.length) {
    throw new Error(
      "No SUPER_ADMIN found — aborting cleanup to avoid wiping everything.",
    );
  }

  const adminIds = admins.map((a) => a.id);
  console.log(
    "Keeping SUPER_ADMIN:",
    admins.map((a) => `${a.email} (${a.status})`).join(", "),
  );

  const deleted = {};

  deleted.driverLocationPoints = (
    await prisma.driverLocationPoint.deleteMany({})
  ).count;
  deleted.driverLocationLatest = (
    await prisma.driverLocationLatest.deleteMany({})
  ).count;
  deleted.escrowPayments = (await prisma.escrowPayment.deleteMany({})).count;
  deleted.loadApplications = (await prisma.loadApplication.deleteMany({})).count;
  deleted.loads = (await prisma.load.deleteMany({})).count;
  deleted.vehicles = (await prisma.vehicle.deleteMany({})).count;
  deleted.drivers = (await prisma.driver.deleteMany({})).count;
  deleted.documents = (await prisma.document.deleteMany({})).count;
  deleted.notifications = (await prisma.notification.deleteMany({})).count;
  deleted.deviceTokens = (await prisma.deviceToken.deleteMany({})).count;
  deleted.authSessionsNonAdmin = (
    await prisma.authSession.deleteMany({
      where: { userId: { notIn: adminIds } },
    })
  ).count;
  deleted.passwordResetTokensNonAdmin = (
    await prisma.passwordResetToken.deleteMany({
      where: { userId: { notIn: adminIds } },
    })
  ).count;
  deleted.auditLogs = (await prisma.auditLog.deleteMany({})).count;
  deleted.shipperProfiles = (await prisma.shipperProfile.deleteMany({})).count;
  deleted.carrierIndividuals = (
    await prisma.carrierIndividualProfile.deleteMany({})
  ).count;
  deleted.carrierCompanies = (
    await prisma.carrierCompanyProfile.deleteMany({})
  ).count;
  deleted.profilesNonAdmin = (
    await prisma.profile.deleteMany({
      where: { userId: { notIn: adminIds } },
    })
  ).count;
  deleted.usersNonAdmin = (
    await prisma.user.deleteMany({
      where: { id: { notIn: adminIds } },
    })
  ).count;

  deleted.adminSessions = (
    await prisma.authSession.deleteMany({
      where: { userId: { in: adminIds } },
    })
  ).count;
  deleted.adminPasswordResets = (
    await prisma.passwordResetToken.deleteMany({
      where: { userId: { in: adminIds } },
    })
  ).count;

  const remainingUsers = await prisma.user.findMany({
    select: { email: true, role: true, status: true, name: true },
    orderBy: { email: "asc" },
  });

  const counts = {
    users: await prisma.user.count(),
    loads: await prisma.load.count(),
    applications: await prisma.loadApplication.count(),
    escrows: await prisma.escrowPayment.count(),
    notifications: await prisma.notification.count(),
    shippers: await prisma.shipperProfile.count(),
    carriersInd: await prisma.carrierIndividualProfile.count(),
    carriersCo: await prisma.carrierCompanyProfile.count(),
    vehicles: await prisma.vehicle.count(),
    drivers: await prisma.driver.count(),
    documents: await prisma.document.count(),
  };

  console.log(JSON.stringify({ deleted, remainingUsers, counts }, null, 2));
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
