import "server-only";
import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import path from "node:path";
import { Pool, type PoolClient } from "pg";
import { defaults, withHindi, type Content } from "./content";
import { MAX_FILES } from "./files";

export type StoredFile = { id: string; name: string; mime: string; size: number; created: Date };
export type Order = {
  id: string; rzp_order_id: string; payment_id: string | null; payment_method: string | null;
  status: "created" | "paid" | "refunded"; amount: number; title: string; file_ids: string[];
  name: string; email: string; phone: string; test: boolean; created: Date; paid_at: Date | null;
  email_status: "pending" | "sending" | "sent" | "failed"; email_sent_at: Date | null; email_error: string | null;
};

const dir = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || "./data");
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS settings (key text PRIMARY KEY, value text NOT NULL);
  CREATE TABLE IF NOT EXISTS files (
    id uuid PRIMARY KEY, name text NOT NULL, mime text NOT NULL, size integer NOT NULL,
    created timestamptz NOT NULL DEFAULT now());
  CREATE TABLE IF NOT EXISTS orders (
    id uuid PRIMARY KEY,
    rzp_order_id text UNIQUE NOT NULL,
    payment_id text UNIQUE,
    payment_method text,
    status text NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'paid', 'refunded')),
    amount integer NOT NULL CHECK (amount > 0),
    title text NOT NULL,
    file_id uuid NOT NULL REFERENCES files(id),
    name text NOT NULL, email text NOT NULL, phone text NOT NULL,
    test boolean NOT NULL,
    created timestamptz NOT NULL DEFAULT now(),
    paid_at timestamptz,
    checked_at timestamptz,
    email_status text NOT NULL DEFAULT 'pending' CHECK (email_status IN ('pending', 'sending', 'sent', 'failed')),
    email_attempts integer NOT NULL DEFAULT 0,
    email_next_try timestamptz NOT NULL DEFAULT now(),
    email_sent_at timestamptz,
    email_error text);
  -- An order keeps every file it was sold with. file_id is the first one, from when there was only one.
  ALTER TABLE orders ADD COLUMN IF NOT EXISTS file_ids uuid[];
  CREATE INDEX IF NOT EXISTS orders_paid_at ON orders (paid_at DESC) WHERE status <> 'created';
`;

// Kept on globalThis so page code and background jobs share one pool.
const shared = globalThis as typeof globalThis & { ppnPool?: Pool; ppnReady?: Promise<void> };
function pool() {
  if (!process.env.DATABASE_URL) throw new Error("DATABASE_URL is not set");
  if (!shared.ppnPool) {
    shared.ppnPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 8, connectionTimeoutMillis: 5000 });
    shared.ppnPool.on("error", (e) => console.error("Database connection lost:", e.message));
  }
  return shared.ppnPool;
}
async function transaction<T>(work: (c: PoolClient) => Promise<T>) {
  const c = await pool().connect();
  try {
    await c.query("BEGIN");
    const result = await work(c);
    await c.query("COMMIT");
    return result;
  } catch (e) {
    await c.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}
function ready() {
  return (shared.ppnReady ??= transaction(async (c) => {
    await c.query("SELECT pg_advisory_xact_lock(72914)");
    await c.query(SCHEMA);
    await importOldDatabase(c);
    await c.query("UPDATE orders SET file_ids = ARRAY[file_id] WHERE file_ids IS NULL");
  }).then(retireOldDatabase).catch((e) => {
    shared.ppnReady = undefined; // try again on the next request
    throw e;
  }));
}
async function rows<T>(sql: string, values: unknown[] = []) {
  await ready();
  return (await pool().query(sql, values)).rows as T[];
}

/** The first version of this site kept its data in SQLite. Bring it across once. */
const oldFile = path.join(dir, "site.db");
async function importOldDatabase(c: PoolClient) {
  if (!existsSync(oldFile) || (await c.query("SELECT 1 FROM settings LIMIT 1")).rowCount) return;
  const { DatabaseSync } = await import("node:sqlite");
  const old = new DatabaseSync(oldFile);
  const all = (t: string) => old.prepare(`SELECT * FROM ${t}`).all() as Record<string, string | number | null>[];
  for (const s of all("settings")) await c.query("INSERT INTO settings VALUES ($1, $2)", [s.key, s.value]);
  for (const f of all("files")) await c.query("INSERT INTO files VALUES ($1, $2, $3, $4, $5)", [f.id, f.name, f.mime, f.size, f.created]);
  for (const o of all("orders"))
    await c.query(
      `INSERT INTO orders (id, rzp_order_id, payment_id, status, amount, title, file_id, name, email, phone, test, created, paid_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [o.id, o.rzp_order_id, o.payment_id, o.status, o.amount, o.title, o.file_id, o.name, o.email, o.phone, !!o.test, o.created, o.paid_at],
    );
  old.close();
}
function retireOldDatabase() {
  try {
    if (existsSync(oldFile)) renameSync(oldFile, path.join(dir, "site-before-postgres.db"));
  } catch {
    // Still in use. The import is skipped next time because settings already exist.
  }
}

async function setting(key: string) {
  return (await rows<{ value: string }>("SELECT value FROM settings WHERE key = $1", [key]))[0]?.value;
}
export async function databaseReady() {
  try {
    await rows("SELECT 1");
    return true;
  } catch (e) {
    console.error("Database is not available:", e instanceof Error ? e.message : e);
    return false;
  }
}
/** For public pages: the page still opens, with its starting text, when the database is down. */
async function orElse<T>(work: Promise<T>, fallback: T) {
  try {
    return await work;
  } catch {
    return fallback;
  }
}
export async function savedContent(): Promise<Content> {
  const saved = await setting("content");
  return saved ? withHindi(JSON.parse(saved)) : defaults;
}
export const getContent = () => orElse(savedContent(), defaults);
/** Changes whenever the settings do, so browsers fetch a fresh cover. */
export const revision = () => orElse(setting("revision").then((v) => v ?? "0"), "0");
export async function getFile(id: string) {
  return (await rows<StoredFile>("SELECT * FROM files WHERE id = $1", [id]))[0];
}
/** Files in the order of the given ids. */
export async function getFiles(ids: string[]) {
  const found = await rows<StoredFile>("SELECT * FROM files WHERE id = ANY($1::uuid[])", [ids]);
  return ids.flatMap((id) => found.find((f) => f.id === id) ?? []);
}
/** "pdf" is the setting from when the product was a single PDF. */
const fileIds = (files?: string, pdf?: string): string[] => (files ? JSON.parse(files) : pdf ? [pdf] : []);
/** Everything a buyer gets today. */
export const productFiles = async () => getFiles(fileIds(await setting("files"), await setting("pdf")));
async function savedCover() {
  const id = await setting("cover");
  return id ? getFile(id) : undefined;
}
export const currentCover = () => orElse(savedCover(), undefined);
export const productFileNames = () => orElse(productFiles().then((all) => all.map((f) => f.name)), []);

const filePath = (id: string) => path.join(dir, "files", id);
export const readStored = (id: string) => readFileSync(/* turbopackIgnore: true */ filePath(id));

export type Upload = { name: string; mime: string; data: Buffer };
/** Removed files stay on disk, because past buyers can still download them. */
export async function saveAll(content: Content, files: { removed: string[]; added: Upload[] }, cover?: Upload | null) {
  await ready();
  await transaction(async (c) => {
    const put = (key: string, value: string) =>
      c.query("INSERT INTO settings VALUES ($1, $2) ON CONFLICT (key) DO UPDATE SET value = excluded.value", [key, value]);
    const store = async (u: Upload) => {
      const id = randomUUID();
      mkdirSync(path.join(dir, "files"), { recursive: true, mode: 0o700 });
      writeFileSync(filePath(id), u.data, { mode: 0o600 });
      await c.query("INSERT INTO files (id, name, mime, size) VALUES ($1, $2, $3, $4)", [id, u.name, u.mime, u.data.length]);
      return id;
    };
    await put("content", JSON.stringify(content));
    const saved = await c.query<{ key: string; value: string }>("SELECT key, value FROM settings WHERE key IN ('files', 'pdf')");
    const old = Object.fromEntries(saved.rows.map((r) => [r.key, r.value]));
    const ids = fileIds(old.files, old.pdf).filter((id) => !files.removed.includes(id));
    if (ids.length + files.added.length > MAX_FILES) throw new Error(`You can sell up to ${MAX_FILES} files together.`);
    for (const f of files.added) ids.push(await store(f));
    await put("files", JSON.stringify(ids));
    if (cover) await put("cover", await store(cover));
    if (cover === null) await put("cover", "");
    await put("revision", String(Date.now()));
  });
}

type NewOrder = Pick<Order, "id" | "rzp_order_id" | "amount" | "title" | "file_ids" | "name" | "email" | "phone" | "test">;
export const createOrder = (o: NewOrder) =>
  rows(
    `INSERT INTO orders (id, rzp_order_id, amount, title, file_id, file_ids, name, email, phone, test)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [o.id, o.rzp_order_id, o.amount, o.title, o.file_ids[0], o.file_ids, o.name, o.email, o.phone, o.test],
  );
export const orderById = async (id: string) => (await rows<Order>("SELECT * FROM orders WHERE id = $1", [id]))[0];
export const orderByRazorpayId = async (id: string) =>
  (await rows<Order>("SELECT * FROM orders WHERE rzp_order_id = $1", [id]))[0];
export const buyers = (limit: number | null = 200) =>
  rows<Order>("SELECT * FROM orders WHERE status <> 'created' ORDER BY paid_at DESC LIMIT $1", [limit]);
/** Safe to call twice: a refunded order never goes back to paid. */
export const markPaid = (rzpOrderId: string, paymentId: string, method?: string) =>
  rows(
    `UPDATE orders SET payment_id = $2, payment_method = COALESCE($3, payment_method),
       paid_at = COALESCE(paid_at, now()), status = 'paid'
     WHERE rzp_order_id = $1 AND (status = 'created' OR (status = 'paid' AND payment_id = $2))`,
    [rzpOrderId, paymentId, method ?? null],
  );
export const markRefunded = (paymentId: string) =>
  rows("UPDATE orders SET status = 'refunded' WHERE payment_id = $1", [paymentId]);

/** Orders whose buyer may have paid and then closed the page. */
export const ordersToCheck = () =>
  rows<Order>(
    `UPDATE orders SET checked_at = now() WHERE id IN (
       SELECT id FROM orders WHERE status = 'created'
         AND created BETWEEN now() - interval '1 day' AND now() - interval '2 minutes'
         AND (checked_at IS NULL OR checked_at < now() - interval '10 minutes')
       ORDER BY created DESC LIMIT 10 FOR UPDATE SKIP LOCKED) RETURNING *`,
  );
/** Takes one waiting email so that two workers never send the same one. */
export const claimEmail = async () =>
  (
    await rows<Order>(
      `UPDATE orders SET email_status = 'sending', email_attempts = email_attempts + 1,
         email_next_try = now() + interval '10 minutes'
       WHERE id = (
         SELECT id FROM orders WHERE status = 'paid' AND email_status <> 'sent'
           AND email_attempts < 6 AND email_next_try <= now()
         ORDER BY paid_at LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING *`,
    )
  )[0];
export const emailSent = (id: string) =>
  rows("UPDATE orders SET email_status = 'sent', email_sent_at = now(), email_error = NULL WHERE id = $1", [id]);
export const emailFailed = (id: string, error: string) =>
  rows(
    `UPDATE orders SET email_status = 'failed', email_error = $2,
       email_next_try = now() + email_attempts * email_attempts * interval '1 minute' WHERE id = $1`,
    [id, error.slice(0, 300)],
  );
export const queueEmail = (id: string) =>
  rows(
    `UPDATE orders SET email_status = 'pending', email_attempts = 0, email_next_try = now()
     WHERE id = $1 AND status = 'paid' AND email_status <> 'sending'`,
    [id],
  );
