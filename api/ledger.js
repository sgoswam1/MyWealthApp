import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;
const sql = connectionString ? neon(connectionString) : null;

// Auto-create the table on first use per warm instance, so there's no
// manual SQL step for the person setting this up. Idempotent either way.
let tableReady = false;
async function ensureTable() {
  if (tableReady) return;
  await sql`
    create table if not exists ledger_data (
      access_code text primary key,
      data jsonb not null,
      updated_at timestamptz not null default now()
    )
  `;
  tableReady = true;
}

function cleanCode(raw) {
  return String(raw || "").trim().toUpperCase();
}

export default async function handler(req, res) {
  if (!sql) {
    res.status(500).json({ error: "Database not configured (DATABASE_URL is missing)." });
    return;
  }

  try {
    await ensureTable();

    if (req.method === "GET") {
      const code = cleanCode(req.query.code);
      if (!code) {
        res.status(400).json({ error: "Missing code" });
        return;
      }
      const rows = await sql`select data from ledger_data where access_code = ${code}`;
      if (!rows.length) {
        res.status(404).json({ error: "not_found" });
        return;
      }
      res.status(200).json({ data: rows[0].data });
      return;
    }

    if (req.method === "POST") {
      const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
      const code = cleanCode(body.code);
      const { data } = body;
      if (!code || data === undefined) {
        res.status(400).json({ error: "Missing code or data" });
        return;
      }
      await sql`
        insert into ledger_data (access_code, data, updated_at)
        values (${code}, ${JSON.stringify(data)}, now())
        on conflict (access_code) do update set data = excluded.data, updated_at = now()
      `;
      res.status(200).json({ ok: true });
      return;
    }

    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ error: "Method not allowed" });
  } catch (err) {
    res.status(500).json({ error: err.message || "Unknown server error" });
  }
}
