import { validWebhook } from "@/lib/razorpay";
import { markPaid, markRefunded, orderByRazorpayId } from "@/lib/store";

type Event = {
  event: string;
  payload: { payment?: { entity: { id: string; order_id: string; amount: number; currency: string; amount_refunded?: number } } };
};
// Confirms payments even when the buyer closes the page early.
export async function POST(req: Request) {
  const raw = await req.text();
  if (!validWebhook(raw, req.headers.get("x-razorpay-signature") ?? "")) return new Response("Invalid signature", { status: 400 });
  const e = JSON.parse(raw) as Event;
  const p = e.payload?.payment?.entity;
  if (p && e.event === "payment.captured") {
    const order = orderByRazorpayId(p.order_id);
    if (order && order.amount === p.amount && p.currency === "INR") markPaid(p.order_id, p.id);
  }
  // Part refunds keep access. Only a full refund ends it.
  if (p && e.event === "refund.processed" && (p.amount_refunded ?? 0) >= p.amount) markRefunded(p.id);
  return new Response("ok");
}
