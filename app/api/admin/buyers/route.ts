import { isAdmin } from "@/lib/security";
import { buyers } from "@/lib/store";
// Values that start like a formula are quoted so a spreadsheet never runs them.
const cell = (v: unknown) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replaceAll('"', '""')}"`;
};
const when = (d: Date | null) => (d ? d.toLocaleString("en-GB", { timeZone: "Asia/Kolkata" }) : "");
export async function GET() {
  if (!(await isAdmin())) return new Response("Please sign in.", { status: 401 });
  const head = ["Paid on (IST)", "Name", "Email", "Mobile", "Guide", "Amount (INR)", "Status", "Test payment", "Payment ID", "Razorpay order ID", "Payment method", "Email with files", "Email sent on (IST)"];
  const lines = (await buyers(null)).map((o) => [
    when(o.paid_at), o.name, o.email, o.phone, o.title, o.amount / 100, o.status, o.test ? "Yes" : "No",
    o.payment_id, o.rzp_order_id, o.payment_method, o.email_status, when(o.email_sent_at),
  ]);
  return new Response("\ufeff" + [head, ...lines].map((r) => r.map(cell).join(",")).join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="buyers.csv"', "Cache-Control": "private, no-store" },
  });
}
