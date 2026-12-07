import pg from "pg";

function hostVariants(url) {
  if (!url) return [];
  const out = [url];
  // Also try classic db.<ref>.supabase.co if pooler host is used
  try {
    const u = new URL(url);
    const user = u.username; // postgres.<ref>
    const ref = user.includes(".") ? user.split(".")[1] : null;
    if (ref && u.hostname.includes("pooler.supabase.com")) {
      const direct = new URL(url);
      direct.hostname = `db.${ref}.supabase.co`;
      direct.port = "5432";
      direct.username = "postgres";
      direct.search = "";
      out.push(direct.toString());
    }
  } catch {
    /* ignore */
  }
  return out;
}

const candidates = [
  ...hostVariants(process.env.DIRECT_URL),
  ...hostVariants(process.env.DATABASE_URL),
];

for (const url of [...new Set(candidates)]) {
  const safe = url.replace(/:[^:@/]+@/, ":***@");
  console.log("\nTrying", safe);
  const client = new pg.Client({
    connectionString: url,
    ssl: { rejectUnauthorized: false },
    connectionTimeoutMillis: 20000,
  });
  try {
    await client.connect();
    const r = await client.query(
      "select current_database() as db, now() as now",
    );
    console.log("OK", r.rows[0]);
    await client.end();
    process.exitCode = 0;
    break;
  } catch (e) {
    console.error("FAIL", e.code || "", e.message);
    process.exitCode = 1;
    try {
      await client.end();
    } catch {
      /* ignore */
    }
  }
}
