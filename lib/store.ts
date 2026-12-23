import "server-only";
import { randomUUID } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { defaults, type Content } from "./content";

export type StoredFile = { id: string; name: string; mime: string; size: number; created: string };
export type Order = {
  id: string; rzp_order_id: string; payment_id: string | null; status: "created" | "paid" | "refunded";
  amount: number; title: string; file_id: string; name: string; email: string; phone: string;
  test: number; created: string; paid_at: string | null;
};

const dir = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || "./data");
let handle: DatabaseSync | undefined;
function db() {
  if (handle) return handle;
  mkdirSync(path.join(dir, "files"), { recursive: true, mode: 0o700 });
  handle = new DatabaseSync(path.join(dir, "site.db"));
  handle.exec(`
    PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS files (id TEXT PRIMARY KEY, name TEXT NOT NULL, mime TEXT NOT NULL, size INTEGER NOT NULL, created TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY, rzp_order_id TEXT UNIQUE NOT NULL, payment_id TEXT, status TEXT NOT NULL,
      amount INTEGER NOT NULL, title TEXT NOT NULL, file_id TEXT NOT NULL REFERENCES files(id),
      name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL, test INTEGER NOT NULL,
      created TEXT NOT NULL, paid_at TEXT);
  `);
  return handle;
}
const get = (key: string) =>
  (db().prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined)?.value;
const put = (key: string, value: string) =>
  db().prepare("INSERT INTO settings VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(key, value);

export function getContent(): Content {
  const saved = get("content");
  return saved ? { ...defaults, ...JSON.parse(saved) } : defaults;
}
export function getFile(id: string | undefined) {
  if (!id) return undefined;
  return db().prepare("SELECT * FROM files WHERE id = ?").get(id) as StoredFile | undefined;
}
export const currentPdf = () => getFile(get("pdf"));
export const currentCover = () => getFile(get("cover"));
/** Changes whenever the settings do, so browsers fetch a fresh cover. */
export const revision = () => get("revision") ?? "0";

const filePath = (id: string) => path.join(dir, "files", id);
export const readStored = (id: string) => readFileSync(/* turbopackIgnore: true */ filePath(id));

type Upload = { name: string; mime: string; data: Buffer };
export function saveAll(content: Content, pdf?: Upload, cover?: Upload | null) {
  const store = (u: Upload) => {
    const id = randomUUID();
    writeFileSync(filePath(id), u.data, { mode: 0o600 });
    db().prepare("INSERT INTO files VALUES (?, ?, ?, ?, ?)").run(id, u.name, u.mime, u.data.length, new Date().toISOString());
    return id;
  };
  db().exec("BEGIN IMMEDIATE");
  try {
    put("content", JSON.stringify(content));
    if (pdf) put("pdf", store(pdf));
    if (cover) put("cover", store(cover));
    if (cover === null) put("cover", "");
    put("revision", String(Date.now()));
    db().exec("COMMIT");
  } catch (e) {
    db().exec("ROLLBACK");
    throw e;
  }
}

export function createOrder(o: Omit<Order, "payment_id" | "status" | "created" | "paid_at">) {
  db().prepare("INSERT INTO orders VALUES (?, ?, NULL, 'created', ?, ?, ?, ?, ?, ?, ?, ?, NULL)")
    .run(o.id, o.rzp_order_id, o.amount, o.title, o.file_id, o.name, o.email, o.phone, o.test, new Date().toISOString());
}
export const orderById = (id: string) =>
  db().prepare("SELECT * FROM orders WHERE id = ?").get(id) as Order | undefined;
export const orderByRazorpayId = (id: string) =>
  db().prepare("SELECT * FROM orders WHERE rzp_order_id = ?").get(id) as Order | undefined;
export const recentOrders = () =>
  db().prepare("SELECT * FROM orders WHERE status <> 'created' ORDER BY paid_at DESC LIMIT 100").all() as Order[];
/** Safe to call twice: a refunded order never goes back to paid. */
export const markPaid = (rzpOrderId: string, paymentId: string) =>
  db().prepare("UPDATE orders SET status = 'paid', payment_id = ?, paid_at = ? WHERE rzp_order_id = ? AND status = 'created'")
    .run(paymentId, new Date().toISOString(), rzpOrderId);
export const markRefunded = (paymentId: string) =>
  db().prepare("UPDATE orders SET status = 'refunded' WHERE payment_id = ?").run(paymentId);
