import { existsSync } from "node:fs";
process.env.PORT = process.env.IMS_API_PORT || "3002";
process.env.IMS_LISTEN_HOST = "127.0.0.1";
process.env.PUBLIC_BASE_URL ??= process.env.CODEX_PREVIEW_HOST
  ? "https://" + process.env.CODEX_PREVIEW_HOST
  : "http://localhost:" + (process.env.IMS_WEB_PORT || 3001);
if (
  !process.env.DATABASE_URL &&
  !existsSync(".env.local") &&
  existsSync("/workspace/local/pgdata/.s.PGSQL.5432")
) {
  process.env.DATABASE_URL =
    "postgresql://postgres@localhost/postgres?host=/workspace/local/pgdata";
  process.env.DATABASE_SSL = "false";
}
const entry = "../server.js";
await import(entry);
