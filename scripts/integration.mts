import { fork, spawn, type ChildProcess } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdtempSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import assert from "node:assert/strict";
import pg from "pg";

// Never use the application's DATABASE_URL. Only create and drop our random database.
const socket = "/workspace/local/pgdata";
const local = existsSync(socket + "/.s.PGSQL.5432")
  ? "postgresql://postgres@localhost/postgres?host=" + socket
  : "postgresql://postgres:postgres@127.0.0.1:5432/postgres";
const url = new URL(process.env.IMS_TEST_ADMIN_URL || local);
assert(
  ["127.0.0.1", "localhost"].includes(url.hostname) &&
    (!url.search || url.search === "?host=" + socket),
  "Tests require local PostgreSQL",
);
const admin = new pg.Client({ connectionString: url.href });
const id = () => randomBytes(12).toString("hex");
const db = "ims_test_" + id();
const children: ChildProcess[] = [];
const mode = process.argv[2] || "all";
const env = {
  ...process.env,
  NODE_ENV: "test",
  IMS_LISTEN_HOST: "127.0.0.1",
  PORT: "0",
  IMS_WEB_PORT: "0",
  CODEX_PREVIEW_HOST: "",
  DATABASE_SSL: "false",
  SESSION_STORE: "memory",
  COOKIE_SECURE: "false",
  COOKIE_DOMAIN: "",
  TENANT_SIGNUP_SECRET: id(),
  IMS_EMAIL: id() + "@example.invalid",
  IMS_PASSWORD: id(),
  IMS_TENANT_CODE: "T" + id().slice(0, 8),
};
async function start(file: string, extra: NodeJS.ProcessEnv) {
  const child = fork(file, [], { env: { ...env, ...extra } });
  children.push(child);
  return new Promise<string>((resolve, reject) => {
    const timer = setTimeout(
      () => reject(Error(file + " startup timeout")),
      30000,
    );
    child.once("message", (message) => {
      clearTimeout(timer);
      resolve(String(message));
    });
    child.once("exit", () => {
      clearTimeout(timer);
      reject(Error(file + " exited during startup"));
    });
    child.once("error", reject);
  });
}
async function run(args: string[], base: string) {
  const child = spawn(process.execPath, args, {
    env: { ...env, IMS_BASE_URL: base },
    stdio: "inherit",
  });
  children.push(child);
  const [code] = await once(child, "exit");
  assert.equal(code, 0, args[0] + " failed");
}
await admin.connect();
await admin.query("CREATE DATABASE " + db);
url.pathname = "/" + db;
const data = mkdtempSync(join(tmpdir(), "ims-data-"));
try {
  const port = await start("server.js", {
    DATABASE_URL: url.href,
    IMS_TEST_DATA_DIR: data,
  });
  const base = "http://127.0.0.1:" + port;
  async function request(
    path: string,
    status: number,
    body?: object,
    cookie = "",
  ) {
    const res = await fetch(base + "/api/" + path, {
      method: body ? "POST" : "GET",
      headers: { "content-type": "application/json", cookie },
      body: JSON.stringify(body),
    });
    assert.equal(res.status, status, path + " returned " + res.status);
    return res;
  }
  async function tenant(code: string, email: string) {
    const res = await request("tenants", 201, {
      code,
      name: code,
      adminEmail: email,
      adminPassword: env.IMS_PASSWORD,
      tenantKey: env.TENANT_SIGNUP_SECRET,
    });
    return res.headers
      .getSetCookie()
      .map((s) => s.split(";")[0])
      .join("; ");
  }
  const cookie = await tenant(env.IMS_TENANT_CODE, env.IMS_EMAIL);
  await request("categories", 201, { name: "Pilot" }, cookie);
  await request("items", 401);
  await request("items", 400, { name: "Invalid" }, cookie);
  await request(
    "items",
    201,
    { code: "DEMO", name: "Demo item", category: "Pilot" },
    cookie,
  );
  const other = await tenant("B" + id().slice(0, 8), id() + "@example.invalid");
  for (const session of [cookie, other]) {
    const items = await (
      await request("items", 200, undefined, session)
    ).json();
    assert.equal(
      items.some((item: { code: string }) => item.code === "DEMO"),
      session === cookie,
    );
  }
  console.log("Tenant isolation and input checks passed");
  if (mode !== "browser") await run(["scripts/pilot-smoke.js"], base);
  if (mode !== "api") {
    const web = await start("scripts/web.mts", { IMS_API_PORT: port });
    await run(["node_modules/@playwright/test/cli.js", "test"], web);
  }
} finally {
  for (const child of children.reverse()) {
    if (child.exitCode === null && !child.signalCode) {
      const stopped = once(child, "exit");
      child.kill();
      await stopped;
    }
  }
  rmSync(data, { recursive: true, force: true });
  await admin.query("DROP DATABASE " + db + " WITH (FORCE)");
  await admin.end();
}
