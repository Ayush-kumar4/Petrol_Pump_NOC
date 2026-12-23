import "server-only";
import { getContent, currentPdf } from "./store";
import { hmac, sameText } from "./security";

const keys = () => ({ id: process.env.RAZORPAY_KEY_ID ?? "", secret: process.env.RAZORPAY_KEY_SECRET ?? "" });
export const isTestMode = () => keys().id.startsWith("rzp_test_");

/** Why the guide cannot be bought right now, or null when it can. */
export function closedReason() {
  if (!keys().id || !keys().secret) return "Payment is not connected yet.";
  if (!currentPdf()) return "No PDF has been uploaded yet.";
  if (!isTestMode() && !getContent().salesOpen) return "Sales are switched off.";
  return null;
}

export async function createRazorpayOrder(amount: number, receipt: string) {
  const { id, secret } = keys();
  const base = process.env.RAZORPAY_API_URL || "https://api.razorpay.com/v1";
  const res = await fetch(`${base}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
    },
    body: JSON.stringify({ amount, currency: "INR", receipt, payment: { capture: "automatic", capture_options: { automatic_expiry_period: 12, refund_speed: "normal" } } }),
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Razorpay order failed with status ${res.status}`);
  return { orderId: ((await res.json()) as { id: string }).id, keyId: id };
}
export const validPayment = (orderId: string, paymentId: string, signature: string) =>
  !!keys().secret && sameText(signature, hmac(keys().secret, `${orderId}|${paymentId}`));
export const validWebhook = (body: string, signature: string) => {
  const s = process.env.RAZORPAY_WEBHOOK_SECRET;
  return !!s && sameText(signature, hmac(s, body));
};
