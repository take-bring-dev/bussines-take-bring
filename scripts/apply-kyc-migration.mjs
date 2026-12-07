import { readFileSync } from "fs";
import { randomUUID } from "crypto";
import { PrismaClient } from "@prisma/client";
import { config } from "dotenv";

config({ path: ".env" });

function buildClients() {
  const databaseUrl = process.env.DATABASE_URL?.replace(/^"|"$/g, "");
  const directUrl = process.env.DIRECT_URL?.replace(/^"|"$/g, "");
  const clients = [];

  if (databaseUrl) {
    clients.push({ label: "DATABASE_URL", url: databaseUrl });
  }
  if (directUrl) {
    clients.push({ label: "DIRECT_URL", url: directUrl });
  }

  // Fallback: classic Supabase direct host (postgres@db.PROJECT.supabase.co)
  if (databaseUrl) {
    try {
      const u = new URL(databaseUrl);
      const user = decodeURIComponent(u.username); // postgres.PROJECT_REF
      const projectRef = user.includes(".") ? user.split(".")[1] : null;
      const password = decodeURIComponent(u.password);
      if (projectRef && password) {
        const direct = `postgresql://postgres:${encodeURIComponent(password)}@db.${projectRef}.supabase.co:5432/postgres?sslmode=require`;
        clients.push({ label: "db.PROJECT.supabase.co", url: direct });
      }
    } catch {
      /* ignore */
    }
  }

  return clients;
}

async function tryConnect(label, url) {
  const prisma = new PrismaClient({
    datasources: { db: { url } },
  });
  try {
    await prisma.$queryRaw`select 1 as ok`;
    console.log(`Connected via ${label}`);
    return prisma;
  } catch (e) {
    console.warn(`Fail ${label}:`, (e.message || String(e)).split("\n")[0]);
    await prisma.$disconnect().catch(() => undefined);
    return null;
  }
}

const sqlPath = new URL(
  "../prisma/migrations/20261201120000_kyc_eu_documents/migration.sql",
  import.meta.url,
);
const sql = readFileSync(sqlPath, "utf8");

const statements = sql
  .split(";")
  .map((s) =>
    s
      .split("\n")
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n")
      .trim(),
  )
  .filter(Boolean);

async function main() {
  let prisma = null;
  for (const c of buildClients()) {
    prisma = await tryConnect(c.label, c.url);
    if (prisma) break;
  }
  if (!prisma) {
    throw new Error("All connection attempts failed.");
  }

  for (const statement of statements) {
    console.log("→", statement.slice(0, 90).replace(/\s+/g, " "), "…");
    try {
      await prisma.$executeRawUnsafe(statement);
      console.log("  ok");
    } catch (e) {
      const msg = e?.message || String(e);
      if (
        /already exists|duplicate|exists/i.test(msg) ||
        msg.includes("42710") ||
        msg.includes("42P07")
      ) {
        console.log("  skip:", msg.split("\n")[0]);
        continue;
      }
      // enum value already present
      if (/duplicate_object|already exists/i.test(msg)) {
        console.log("  skip enum:", msg.split("\n")[0]);
        continue;
      }
      throw e;
    }
  }

  try {
    const id = "20261201120000_kyc_eu_documents";
    const existing = await prisma.$queryRawUnsafe(
      `select 1 from "_prisma_migrations" where migration_name = $1 limit 1`,
      id,
    );
    if (!Array.isArray(existing) || existing.length === 0) {
      await prisma.$executeRawUnsafe(
        `insert into "_prisma_migrations" (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count)
         values ($1, $2, now(), $3, null, null, now(), 1)`,
        randomUUID(),
        "manual-apply-kyc-eu-documents",
        id,
      );
      console.log("Recorded in _prisma_migrations");
    } else {
      console.log("Already recorded in _prisma_migrations");
    }
  } catch (e) {
    console.warn("Could not update _prisma_migrations:", e.message);
  }

  console.log("KYC migration applied.");
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  process.exit(1);
});
