import "server-only";
import nodemailer from "nodemailer";
import { rupees } from "./content";
import { orderToken } from "./security";
import { claimEmail, emailFailed, emailSent, getContent, getFile, readStored, type Order } from "./store";

export const mailReady = () => !!process.env.SMTP_HOST && !!(process.env.SMTP_USER || process.env.MAIL_FROM);
const escape = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function transport() {
  const port = Number(process.env.SMTP_PORT || 465);
  const host = process.env.SMTP_HOST!;
  const user = process.env.SMTP_USER;
  return nodemailer.createTransport({
    host, port, secure: port === 465,
    // Never send a password or a buyer's details over an open connection.
    requireTLS: port !== 465 && !["localhost", "127.0.0.1"].includes(host),
    auth: user ? { user, pass: process.env.SMTP_PASS } : undefined,
    connectionTimeout: 20000, socketTimeout: 60000,
  });
}
async function send(o: Order) {
  const [c, file] = await Promise.all([getContent(), getFile(o.file_id)]);
  if (!file) throw new Error("The PDF for this order is missing.");
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  // A link to this computer would not open on the buyer's phone, so leave it out until the site is hosted.
  const link = /^https:\/\//.test(site) && process.env.SITE_IS_LIVE === "1" ? `${site.replace(/\/$/, "")}/order/${orderToken(o.id)}` : "";
  const help = [c.email, c.phone].filter(Boolean).join(" or ");
  const amount = rupees(o.amount / 100);
  const lines = [
    `Hello ${o.name},`,
    `Thank you for your purchase. ${o.title} is attached to this email as a PDF.`,
    ...(link ? [`You can also download it again here: ${link}`] : []),
    `Amount paid: ${amount}${o.test ? " (test payment, no real money was charged)" : ""}\nPayment ID: ${o.payment_id}`,
    ...(help ? [`If you need help, contact us at ${help}.`] : []),
    "This guide is general information. Please confirm current requirements with the relevant authority before you act.",
    "Petrolpumpnoc.in",
  ];
  await transport().sendMail({
    from: { name: "Petrolpumpnoc.in", address: process.env.MAIL_FROM || process.env.SMTP_USER! },
    to: { name: o.name.replace(/[\r\n]/g, " "), address: o.email },
    replyTo: c.email || undefined,
    subject: `Your guide: ${o.title.replace(/[\r\n]/g, " ")}`,
    text: lines.join("\n\n"),
    html: `<div style="font:16px/1.6 Arial,sans-serif;color:#0b1f33;max-width:560px">${lines.map((l) => `<p>${escape(l).replaceAll("\n", "<br>")}</p>`).join("")}</div>`,
    attachments: [{ filename: `${o.title.replace(/[^\w -]+/g, "").trim() || "guide"}.pdf`, content: readStored(file.id), contentType: "application/pdf" }],
  });
}
/** Sends every waiting email. Failures are kept and tried again later. */
export async function sendWaitingEmails() {
  if (!mailReady()) return;
  for (let n = 0; n < 20; n++) {
    const o = await claimEmail();
    if (!o) return;
    try {
      await send(o);
      await emailSent(o.id);
    } catch (e) {
      const message = e instanceof Error ? e.message : "Unknown error";
      console.error(`Email for order ${o.id} failed:`, message);
      await emailFailed(o.id, message);
    }
  }
}
