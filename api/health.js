// GET /api/health -> { configured: boolean }
// Lets the frontend know (without any secrets) whether a database is wired
// up, so it can silently fall back to local-only mode when it isn't.
export default function handler(req, res) {
  res.status(200).json({ configured: Boolean(process.env.DATABASE_URL) });
}
