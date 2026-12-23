// Runs the built site against a stand-in for Razorpay. Run "npm run build" first.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHmac, randomBytes, scryptSync } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, test } from "node:test";

const PORT = 3987, MOCK = 3988, SITE = `http://localhost:${PORT}`;
const KEY_SECRET = "test-key-secret", HOOK_SECRET = "test-webhook-secret", PASSWORD = randomBytes(12).toString("hex");
const salt = randomBytes(16).toString("hex");
const dir = mkdtempSync(path.join(tmpdir(), "ppn-"));
const sent = [];
const mock = createServer((req, res) => {
  let body = "";
  req.on("data", (d) => (body += d)).on("end", () => {
    sent.push({ auth: req.headers.authorization, ...JSON.parse(body) });
    res.setHeader("Content-Type", "application/json").end(JSON.stringify({ id: `order_T${sent.length}` }));
  });
});
const sign = (key, text) => createHmac("sha256", key).update(text).digest("hex");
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
  site = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", PORT], {
    stdio: "ignore",
    env: {
      ...process.env, DATA_DIR: dir, SESSION_SECRET: randomBytes(32).toString("hex"), ALLOW_HTTP_COOKIES: "1",
      ADMIN_PASSWORD_HASH: `${salt}:${scryptSync(PASSWORD, salt, 64).toString("hex")}`,
      RAZORPAY_KEY_ID: "rzp_test_mock", RAZORPAY_KEY_SECRET: KEY_SECRET, RAZORPAY_WEBHOOK_SECRET: HOOK_SECRET,
      RAZORPAY_API_URL: `http://localhost:${MOCK}`,
    },
  });
  for (let i = 0; i < 100; i++) {
    if (await fetch(SITE).then((r) => r.ok, () => false)) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  const { defaults } = await import("../lib/content.ts");
  base = defaults;
});
after(() => {
  site?.kill();
  mock.close();
  rmSync(dir, { recursive: true, force: true });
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
