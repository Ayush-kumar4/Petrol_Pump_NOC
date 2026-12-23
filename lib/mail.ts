import "server-only";
import nodemailer from "nodemailer";
import { rupees } from "./content";
import { EMAIL_LIMIT } from "./files";
import { orderToken } from "./security";
import { claimEmail, emailFailed, emailSent, getContent, getFiles, readStored, type Order, type StoredFile } from "./store";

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
/** Splits the files so that each email stays under the size limit. */
function parcels(files: StoredFile[]) {
  const all: StoredFile[][] = [];
  let room = 0;
  for (const f of files) {
    if (!all.length || f.size > room) {
      all.push([]);
      room = EMAIL_LIMIT;
    }
    all.at(-1)!.push(f);
    room -= f.size;
  }
  return all;
}
async function send(o: Order) {
  const [c, files] = await Promise.all([getContent(), getFiles(o.file_ids)]);
  if (!files.length || files.length !== o.file_ids.length) throw new Error("A file for this order is missing.");
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  // A link to this computer would not open on the buyer's phone, so leave it out until the site is hosted.
  const link = /^https:\/\//.test(site) && process.env.SITE_IS_LIVE === "1" ? `${site.replace(/\/$/, "")}/order/${orderToken(o.id)}` : "";
  const amount = rupees(o.amount / 100);
  const reach = [c.email, c.phone].filter(Boolean);
  const mails = parcels(files);
  const mailer = transport();
  for (const [i, part] of mails.entries()) {
    const names = part.map((f) => `• ${f.name}`).join("\n");
    const several = mails.length > 1;
    const english = [
      `Hello ${o.name},`,
      `Thank you for buying ${o.title}. Your files are attached to this email${several ? ` (email ${i + 1} of ${mails.length})` : ""}:\n${names}`,
      ...(link ? [`You can also download them again here: ${link}`] : []),
      `Amount paid: ${amount}${o.test ? " (test payment, no real money was charged)" : ""}\nPayment ID: ${o.payment_id}`,
      ...(reach.length ? [`If you need help, contact us at ${reach.join(" or ")}.`] : []),
      "This guide is general information. Please confirm current requirements with the relevant authority before you act.",
    ];
    const hindi = [
      `नमस्ते ${o.name},`,
      `खरीदने के लिए धन्यवाद। आपकी फ़ाइलें इस ईमेल के साथ जुड़ी हैं${several ? ` (ईमेल ${i + 1}, कुल ${mails.length})` : ""}।`,
      ...(link ? [`आप इन्हें यहाँ से फिर डाउनलोड कर सकते हैं: ${link}`] : []),
      ...(reach.length ? [`मदद के लिए संपर्क करें: ${reach.join(", ")}`] : []),
      "यह गाइड सामान्य जानकारी है। कोई भी कदम उठाने से पहले मौजूदा नियम संबंधित विभाग से पक्के करें।",
    ];
    const html = (lines: string[]) => lines.map((l) => `<p>${escape(l).replaceAll("\n", "<br>")}</p>`).join("");
    await mailer.sendMail({
      from: { name: "Petrolpumpnoc.in", address: process.env.MAIL_FROM || process.env.SMTP_USER! },
      to: { name: o.name.replace(/[\r\n]/g, " "), address: o.email },
      replyTo: c.email || undefined,
      subject: `Your files: ${o.title.replace(/[\r\n]/g, " ")}${several ? ` (${i + 1} of ${mails.length})` : ""}`,
      text: [...english, "----------", ...hindi, "Petrolpumpnoc.in"].join("\n\n"),
      html: `<div style="font:16px/1.6 Arial,sans-serif;color:#0b1f33;max-width:560px">${html(english)}<hr style="border:0;border-top:1px solid #cfdae0;margin:26px 0"><div lang="hi">${html(hindi)}</div><p>Petrolpumpnoc.in</p></div>`,
      attachments: part.map((f) => ({ filename: f.name, content: readStored(f.id), contentType: f.mime })),
    });
  }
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
