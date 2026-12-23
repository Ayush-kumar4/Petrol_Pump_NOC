// Starts the database and then the site.
// With DATABASE_URL set (for example on a host) that database is used.
// Without it, a private PostgreSQL runs from this folder, reachable only from this computer.
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import pg from "pg";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
const mode = process.argv[2] === "dev" ? "dev" : "start";
const env = { ...process.env };
let local;

async function localDatabase() {
  const dir = path.resolve(process.env.DATA_DIR || "./data");
  const port = Number(process.env.LOCAL_DB_PORT || 54329);
  const secretFile = path.join(dir, "postgres-password.txt");
  const databaseDir = path.join(dir, "postgres");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  if (!existsSync(secretFile)) writeFileSync(secretFile, randomBytes(24).toString("hex"), { mode: 0o600 });
  const password = readFileSync(secretFile, "utf8").trim();
  const url = (db) => `postgresql://site:${password}@127.0.0.1:${port}/${db}`;
  const reach = async () => {
    const c = new pg.Client({ connectionString: url("postgres"), connectionTimeoutMillis: 3000 });
    try {
      await c.connect();
      if (!(await c.query("SELECT 1 FROM pg_database WHERE datname = 'petrolpumpnoc'")).rowCount)
        await c.query("CREATE DATABASE petrolpumpnoc");
      return true;
    } catch {
      return false;
    } finally {
      await c.end().catch(() => {});
    }
  };
  // A database left running by a closed window is fine to use again.
  if (!(await reach())) {
    const { default: EmbeddedPostgres } = await import("embedded-postgres");
    const log = [];
    local = new EmbeddedPostgres({
      databaseDir, user: "site", password, port, persistent: true,
      initdbFlags: ["--encoding=UTF8", "--locale=C"],
      postgresFlags: ["-c", "listen_addresses=127.0.0.1"],
      onLog: (m) => log.push(String(m)), onError: (m) => log.push(String(m)),
    });
    try {
      if (!existsSync(path.join(databaseDir, "PG_VERSION"))) await local.initialise();
      await local.start();
      if (!(await reach())) throw new Error("it did not answer");
    } catch (e) {
      console.error(`PostgreSQL could not start: ${e?.message ?? e}\n${log.slice(-8).join("\n")}`);
      console.error("The page will open, but buying is off until this is fixed.");
      return "";
    }
  }
  console.log("PostgreSQL is running.");
  return url("petrolpumpnoc");
}

env.DATABASE_URL ||= await localDatabase();
const site = spawn(process.execPath, ["node_modules/next/dist/bin/next", mode, ...process.argv.slice(3)], { stdio: "inherit", env });
let stopping = false;
const stop = () => {
  if (stopping) return;
  stopping = true;
  site.kill();
};
for (const s of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(s, stop);
site.on("exit", async (code) => {
  await local?.stop().catch(() => {});
  process.exit(code ?? 0);
});
