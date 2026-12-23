import { mailReady, sendWaitingEmails } from "@/lib/mail";
import { isAdmin, sameOrigin } from "@/lib/security";
import { orderById, queueEmail } from "@/lib/store";
export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return Response.json({ error: "Please sign in again." }, { status: 401 });
  if (!mailReady()) return Response.json({ error: "Email is not connected yet." }, { status: 409 });
  const { id } = (await req.json().catch(() => ({}))) as { id?: unknown };
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return Response.json({ error: "Order not found." }, { status: 404 });
  await queueEmail(id);
  await sendWaitingEmails();
  const o = await orderById(id);
  return o?.email_status === "sent"
    ? Response.json({ ok: true })
    : Response.json({ error: o?.email_error ?? "The email was not sent." }, { status: 502 });
}
