import { after } from "next/server";
import { sendWaitingEmails } from "@/lib/mail";
import { fetchPayment, validPayment } from "@/lib/razorpay";
import { orderToken } from "@/lib/security";
import { markPaid, orderByRazorpayId } from "@/lib/store";

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, string> | null;
  const orderId = String(b?.razorpay_order_id ?? ""), paymentId = String(b?.razorpay_payment_id ?? "");
  const order = await orderByRazorpayId(orderId);
  if (!order || !validPayment(order.rzp_order_id, paymentId, String(b?.razorpay_signature ?? "")))
    return Response.json({ error: "This payment could not be confirmed." }, { status: 400 });
  await markPaid(order.rzp_order_id, paymentId);
  // The buyer gets their page straight away. The email follows in the background.
  after(async () => {
    await sendWaitingEmails();
    const p = await fetchPayment(paymentId).catch(() => null);
    if (p?.method) await markPaid(order.rzp_order_id, paymentId, p.method);
  });
  return Response.json({ url: `/order/${orderToken(order.id)}` });
}
