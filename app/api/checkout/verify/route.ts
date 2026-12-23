import { validPayment } from "@/lib/razorpay";
import { orderToken } from "@/lib/security";
import { markPaid, orderByRazorpayId } from "@/lib/store";

export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, string> | null;
  const orderId = String(b?.razorpay_order_id ?? ""), paymentId = String(b?.razorpay_payment_id ?? "");
  const order = orderByRazorpayId(orderId);
  if (!order || !validPayment(order.rzp_order_id, paymentId, String(b?.razorpay_signature ?? "")))
    return Response.json({ error: "This payment could not be confirmed." }, { status: 400 });
  markPaid(order.rzp_order_id, paymentId);
  return Response.json({ url: `/order/${orderToken(order.id)}` });
}
