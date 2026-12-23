// Runs the built site with a real, temporary PostgreSQL and stand-ins for Razorpay and the email server. Run "npm run build" first.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHmac, randomBytes, scryptSync } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import net from "node:net";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";
import pg from "pg";

const PORT = 3987, MOCK = 3988, MAIL = 3989, DB = 54398, SITE = `http://localhost:${PORT}`;
const KEY_SECRET = "test-key-secret", HOOK_SECRET = "test-webhook-secret", PASSWORD = randomBytes(12).toString("hex");
const salt = randomBytes(16).toString("hex");
const OLD_FILE = "11111111-1111-4111-8111-111111111111";
const dir = mkdtempSync(path.join(tmpdir(), "ppn-"));
const sent = [];
const captured = {}; // Razorpay's own record of payments, by order
const mock = createServer((req, res) => {
  const list = req.url.match(/^\/orders\/(.+)\/payments$/);
  if (req.method === "GET") {
    const body = list ? { items: captured[list[1]] ?? [] } : { id: req.url.split("/").pop(), method: "upi" };
    return res.setHeader("Content-Type", "application/json").end(JSON.stringify(body));
  }
  let body = "";
  req.on("data", (d) => (body += d)).on("end", () => {
    sent.push({ auth: req.headers.authorization, ...JSON.parse(body) });
    res.setHeader("Content-Type", "application/json").end(JSON.stringify({ id: `order_T${sent.length}` }));
  });
});
const sign = (key, text) => createHmac("sha256", key).update(text).digest("hex");
const mails = [];
let refuseMail = false;
const mailServer = net.createServer((s) => {
  let data = "", inBody = false, to = "";
  s.write("220 test\r\n");
  s.on("error", () => {}).on("data", (d) => {
    data += d.toString("latin1");
    for (;;) {
      if (inBody) {
        const end = data.indexOf("\r\n.\r\n");
        if (end < 0) return;
        mails.push({ to, raw: data.slice(0, end) });
        data = data.slice(end + 5);
        inBody = false;
        s.write("250 ok\r\n");
        continue;
      }
      const end = data.indexOf("\r\n");
      if (end < 0) return;
      const line = data.slice(0, end);
      data = data.slice(end + 2);
      if (/^RCPT/i.test(line)) {
        to = line.match(/<(.+)>/)[1];
        s.write(refuseMail ? "550 mailbox unavailable\r\n" : "250 ok\r\n");
      } else if (/^DATA/i.test(line)) {
        inBody = true;
        s.write("354 go\r\n");
      } else if (/^QUIT/i.test(line)) s.end("221 bye\r\n");
      else s.write("250 ok\r\n");
    }
  });
});
const until = async (check, what) => {
  for (let i = 0; i < 100; i++) {
    const v = await check();
    if (v) return v;
    await new Promise((r) => setTimeout(r, 100));
  }
  assert.fail(`Timed out: ${what}`);
};
const query = async (sql, values) => {
  const c = new pg.Client({ connectionString: `postgresql://site:${readFileSync(path.join(dir, "postgres-password.txt"), "utf8")}@127.0.0.1:${DB}/petrolpumpnoc` });
  await c.connect();
  try { return (await c.query(sql, values)).rows; } finally { await c.end(); }
};
let site, cookie = "", base;

const post = (url, body, headers = {}) =>
  fetch(SITE + url, { method: "POST", headers: { Origin: SITE, "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
const save = (content, files = {}, headers = {}) => {
  const f = new FormData();
  f.set("content", JSON.stringify(content));
  for (const [k, [data, name]] of Object.entries(files)) f.set(k, new Blob([data]), name);
  return fetch(`${SITE}/api/admin/settings`, { method: "POST", headers: { Origin: SITE, Cookie: cookie, ...headers }, body: f });
};
const buyer = { name: "Asha Rao", email: "asha@example.com", phone: "98765 43210" };
const pay = (order, payment) =>
  post("/api/checkout/verify", { razorpay_order_id: order, razorpay_payment_id: payment, razorpay_signature: sign(KEY_SECRET, `${order}|${payment}`) });
const hook = (event, entity, key = HOOK_SECRET) => {
  const body = JSON.stringify({ event, payload: { payment: { entity } } });
  return fetch(`${SITE}/api/razorpay/webhook`, { method: "POST", headers: { "x-razorpay-signature": sign(key, body) }, body });
};

before(async () => {
  await new Promise((r) => mock.listen(MOCK, r));
  await new Promise((r) => mailServer.listen(MAIL, r));
  // Data left by the first version of the site, to check that it is brought across.
  mkdirSync(path.join(dir, "files"));
  writeFileSync(path.join(dir, "files", OLD_FILE), "%PDF-old");
  const old = new DatabaseSync(path.join(dir, "site.db"));
  old.exec(`CREATE TABLE settings (key TEXT, value TEXT);
    CREATE TABLE files (id TEXT, name TEXT, mime TEXT, size INTEGER, created TEXT);
    CREATE TABLE orders (id TEXT, rzp_order_id TEXT, payment_id TEXT, status TEXT, amount INTEGER, title TEXT, file_id TEXT, name TEXT, email TEXT, phone TEXT, test INTEGER, created TEXT, paid_at TEXT);
    INSERT INTO settings VALUES ('content', '{"headline":"Kept from before"}');
    INSERT INTO files VALUES ('${OLD_FILE}', 'old.pdf', 'application/pdf', 8, '2026-01-01T00:00:00Z');`);
  old.close();
  site = spawn(process.execPath, ["scripts/start.mjs", "start", "-p", PORT], {
    stdio: "ignore",
    env: {
      ...process.env, DATABASE_URL: "", DATA_DIR: dir, LOCAL_DB_PORT: String(DB), JOBS_EVERY_MS: "500",
      SMTP_HOST: "localhost", SMTP_PORT: String(MAIL), SMTP_USER: "", MAIL_FROM: "guide@example.com", SESSION_SECRET: randomBytes(32).toString("hex"), ALLOW_HTTP_COOKIES: "1",
      ADMIN_PASSWORD_HASH: `${salt}:${scryptSync(PASSWORD, salt, 64).toString("hex")}`,
      RAZORPAY_KEY_ID: "rzp_test_mock", RAZORPAY_KEY_SECRET: KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: HOOK_SECRET,
      RAZORPAY_API_URL: `http://localhost:${MOCK}`,
    },
  });
  for (let i = 0; i < 250; i++) {
    if (await fetch(SITE).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  const { defaults } = await import("../lib/content.ts");
  base = defaults;
});
after(async () => {
  // Windows cannot delete the files until the site has fully stopped.
  if (site && site.exitCode === null && site.signalCode === null) {
    const stopped = new Promise((r) => site.once("exit", r));
    site.kill();
    await stopped;
  }
  mock.close();
  mailServer.close();
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
});

test("details saved by the first version move to PostgreSQL", async () => {
  assert.match(await (await fetch(SITE)).text(), /Kept from before/);
  assert.equal((await query("SELECT name FROM files"))[0].name, "old.pdf");
  assert.ok(!existsSync(path.join(dir, "site.db")));
});
test("settings are locked without a sign-in", async () => {
  assert.equal((await save(base)).status, 401);
  assert.equal((await post("/api/admin/login", { password: "wrong-password" })).status, 401);
  assert.doesNotMatch(await (await fetch(`${SITE}/admin`)).text(), /Replace the PDF/);
});
test("nothing can be bought before a PDF is uploaded", async () => {
  assert.equal((await post("/api/checkout", buyer)).status, 409);
});
test("the owner can sign in and change the topic, price and PDF", async () => {
  const res = await post("/api/admin/login", { password: PASSWORD });
  assert.equal(res.status, 200);
  const raw = res.headers.get("set-cookie");
  assert.match(raw, /HttpOnly/i);
  assert.match(raw, /SameSite=strict/i);
  cookie = raw.split(";")[0];
  assert.equal((await save(base, { pdf: ["not a pdf", "x.pdf"] })).status, 400);
  assert.equal((await save({ ...base, price: 1.5 })).status, 400);
  assert.equal((await save(base, {}, { Origin: "https://evil.example" })).status, 401);
  assert.equal((await save({ ...base, topic: "Fire NOC guide", headline: "A new headline", price: 349 }, { pdf: ["%PDF-first", "a.pdf"] })).status, 200);
  const html = await (await fetch(SITE)).text();
  for (const t of ["Fire NOC guide", "A new headline", "₹349"]) assert.ok(html.includes(t), t);
  assert.equal((await fetch(`${SITE}/cover`)).headers.get("content-type"), "image/png");
});

let link;
test("a purchase uses the saved price and unlocks the PDF only after a valid payment", async () => {
  assert.equal((await post("/api/checkout", { ...buyer, phone: "123" })).status, 400);
  const order = await (await post("/api/checkout", { ...buyer, amount: 100, price: 1 })).json();
  assert.equal(order.amount, 34900);
  assert.equal(sent.at(-1).amount, 34900);
  assert.equal(sent.at(-1).auth, `Basic ${Buffer.from(`rzp_test_mock:${KEY_SECRET}`).toString("base64")}`);
  assert.ok(!JSON.stringify(order).includes(KEY_SECRET));
  const forged = await post("/api/checkout/verify", { razorpay_order_id: order.orderId, razorpay_payment_id: "pay_1", razorpay_signature: "0".repeat(64) });
  assert.equal(forged.status, 400);
  const ok = await pay(order.orderId, "pay_1");
  assert.equal(ok.status, 200);
  link = (await ok.json()).url;
  assert.match(await (await fetch(SITE + link)).text(), /Your guide is ready/);
  const file = await fetch(SITE + link.replace("/order/", "/download/"));
  assert.equal(await file.text(), "%PDF-first");
  assert.match(file.headers.get("cache-control"), /no-store/);
  const last = link.at(-1) === "0" ? "1" : "0";
  assert.equal((await fetch(SITE + link.replace("/order/", "/download/").slice(0, -1) + last)).status, 404);
});
test("the buyer is emailed the PDF once, and their details are kept", async () => {
  const mail = await until(() => mails[0], "email");
  assert.equal(mail.to, "asha@example.com");
  assert.match(mail.raw, /Subject: Your guide: Petrol Pump NOC Complete Guide/);
  assert.match(mail.raw, /filename="?Petrol Pump NOC Complete\s+Guide\.pdf/);
  assert.ok(mail.raw.includes(Buffer.from("%PDF-first").toString("base64")));
  const row = await until(async () => (await query("SELECT * FROM orders WHERE payment_id = 'pay_1' AND email_status = 'sent' AND payment_method IS NOT NULL"))[0], "saved details");
  assert.deepEqual([row.name, row.email, row.phone, row.amount, row.status, row.payment_method], ["Asha Rao", "asha@example.com", "9876543210", 34900, "paid", "upi"]);
  assert.ok(row.paid_at && row.email_sent_at);
  await new Promise((r) => setTimeout(r, 1200));
  assert.equal(mails.length, 1);
});
test("a failed email is recorded and can be sent again", async () => {
  refuseMail = true;
  const [{ id }] = await query("SELECT id FROM orders WHERE payment_id = 'pay_1'");
  const again = () => post("/api/admin/resend", { id }, { Cookie: cookie });
  assert.equal((await post("/api/admin/resend", { id })).status, 401);
  assert.equal((await again()).status, 502);
  assert.match((await query("SELECT email_error FROM orders WHERE id = $1", [id]))[0].email_error, /mailbox unavailable/);
  refuseMail = false;
  assert.equal((await again()).status, 200);
  assert.equal(mails.length, 2);
});
test("a buyer who closes the page after paying is still found and emailed", async () => {
  const { orderId } = await (await post("/api/checkout", { ...buyer, name: "=HYPERLINK(1)", email: "early@example.com" })).json();
  captured[orderId] = [{ id: "pay_3", status: "captured", amount: 34900, currency: "INR", method: "card" }];
  await query("UPDATE orders SET created = now() - interval '5 minutes' WHERE rzp_order_id = $1", [orderId]);
  await until(() => mails.find((m) => m.to === "early@example.com"), "email after the page was closed");
});
test("the buyer list is private and safe to open in a spreadsheet", async () => {
  assert.equal((await fetch(`${SITE}/api/admin/buyers`)).status, 401);
  const csv = await (await fetch(`${SITE}/api/admin/buyers`, { headers: { Cookie: cookie } })).text();
  assert.match(csv, /"Asha Rao","asha@example\.com"/);
  assert.match(csv, /"'=HYPERLINK/);
});
test("a past buyer keeps the PDF they bought when it is replaced", async () => {
  assert.equal((await save(base, { pdf: ["%PDF-second", "b.pdf"] })).status, 200);
  assert.equal(await (await fetch(SITE + link.replace("/order/", "/download/"))).text(), "%PDF-first");
});
test("the webhook confirms and refunds, and ignores bad messages", async () => {
  const { orderId } = await (await post("/api/checkout", buyer)).json();
  const good = { id: "pay_2", order_id: orderId, amount: 29900, currency: "INR" };
  const paid = async () => (await (await fetch(`${SITE}/admin`, { headers: { Cookie: cookie } })).text()).includes("pay_2");
  assert.equal((await hook("payment.captured", good, "wrong")).status, 400);
  await hook("payment.captured", { ...good, amount: 100 });
  assert.equal(await paid(), false);
  await hook("payment.captured", good);
  assert.equal(await paid(), true);
  const url = (await (await pay(orderId, "pay_2")).json()).url.replace("/order/", "/download/");
  assert.equal(await (await fetch(SITE + url)).text(), "%PDF-second");
  await hook("refund.processed", { ...good, amount_refunded: 100 });
  assert.equal((await fetch(SITE + url)).status, 200);
  await hook("refund.processed", { ...good, amount_refunded: 29900 });
  await hook("payment.captured", good);
  assert.equal((await fetch(SITE + url)).status, 404);
});
test("private files are not reachable from the web", async () => {
  for (const p of ["/data/site.db", "/files", "/.env.local"]) assert.equal((await fetch(SITE + p)).status, 404);
});
