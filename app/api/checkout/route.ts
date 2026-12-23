import { randomUUID } from "node:crypto";
import { closedReason, createRazorpayOrder, isTestMode } from "@/lib/razorpay";
import { limited, sameOrigin } from "@/lib/security";
import { createOrder, currentPdf, savedContent } from "@/lib/store";

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Please reload the page and try again.", 403);
  if (limited(req, "checkout", 12, 10)) return fail("Too many attempts. Please wait a few minutes.", 429);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const field = (k: string) => (typeof body?.[k] === "string" ? (body[k] as string).trim() : "");
  const name = field("name"), email = field("email"), phone = field("phone").replace(/[\s-]/g, "");
  if (!name || name.length > 100) return fail("Please enter your name.", 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) return fail("Please enter a valid email address.", 400);
  if (!/^(\+?91|0)?[6-9]\d{9}$/.test(phone)) return fail("Please enter a valid 10-digit mobile number.", 400);
  const closed = await closedReason();
  const pdf = closed ? undefined : await currentPdf();
  if (!pdf) return fail("Online purchase is not open yet. Please check back soon.", 409);

  // The amount always comes from the saved settings, never from the browser.
  const { price, productTitle } = await savedContent();
  const id = randomUUID(), amount = price * 100;
  try {
    const { orderId, keyId } = await createRazorpayOrder(amount, id);
    await createOrder({ id, rzp_order_id: orderId, amount, title: productTitle, file_id: pdf.id, name, email, phone, test: isTestMode() });
    return Response.json({ orderId, keyId, amount, title: productTitle });
  } catch (e) {
    console.error("Checkout failed:", e instanceof Error ? e.message : "unknown error");
    return fail("We could not start the payment. You have not been charged. Please try again.", 502);
  }
}
