import "server-only";
import { databaseReady, getContent, productFiles } from "./store";
import { hmac, sameText } from "./security";

const keys = () => ({ id: process.env.RAZORPAY_KEY_ID ?? "", secret: process.env.RAZORPAY_KEY_SECRET ?? "" });
export const isTestMode = () => keys().id.startsWith("rzp_test_");

/** Why the guide cannot be bought right now, or null when it can. */
export async function closedReason() {
  if (!(await databaseReady())) return "The database is not running.";
  if (!keys().id || !keys().secret) return "Razorpay is not connected yet.";
  if (!(await productFiles()).length) return "No files have been uploaded yet.";
  if (!isTestMode() && !process.env.SMTP_HOST) return "Email is not connected yet, so buyers would not get their files by email.";
  if (!isTestMode() && !(await getContent()).salesOpen) return "Sales are switched off.";
  return null;
}

async function call<T>(path: string, body?: unknown) {
  const { id, secret } = keys();
  const res = await fetch(`${process.env.RAZORPAY_API_URL || "https://api.razorpay.com/v1"}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay answered with status ${res.status}`);
  return (await res.json()) as T;
}
export async function createRazorpayOrder(amount: number, receipt: string) {
  const order = await call<{ id: string }>("/orders", {
    amount, currency: "INR", receipt,
    payment: { capture: "automatic", capture_options: { automatic_expiry_period: 12, refund_speed: "normal" } },
  });
  return { orderId: order.id, keyId: keys().id };
}
export type Payment = { id: string; order_id: string; status: string; amount: number; currency: string; method?: string };
export const fetchPayment = (id: string) => call<Payment>(`/payments/${encodeURIComponent(id)}`);
export async function findCapturedPayment(orderId: string, amount: number) {
  const { items } = await call<{ items: Payment[] }>(`/orders/${encodeURIComponent(orderId)}/payments`);
  return items.find((p) => p.status === "captured" && p.amount === amount && p.currency === "INR");
}
export const validPayment = (orderId: string, paymentId: string, signature: string) =>
  !!keys().secret && sameText(signature, hmac(keys().secret, `${orderId}|${paymentId}`));
export const validWebhook = (body: string, signature: string) => {
  const s = process.env.RAZORPAY_WEBHOOK_SECRET;
  return !!s && sameText(signature, hmac(s, body));
};
