// Asks for the Razorpay and email details, tests them, and saves them to .env.local.
import nodemailer from "nodemailer";
import { ask, closePrompt, readEnv, saveEnv } from "./env.mjs";

console.log("\nPress Enter to skip a question and keep what is already saved.\nSecrets stay hidden while you paste them.\n");

console.log("RAZORPAY  (Dashboard > Test mode > Account & Settings > API keys)");
const id = await ask("  Key ID, starts with rzp_test_: ");
if (id) {
  const secret = await ask("  Key secret: ", true);
  console.log("\n  Checking with Razorpay...");
  const res = await fetch("https://api.razorpay.com/v1/orders?count=1", {
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}` },
    signal: AbortSignal.timeout(20000),
  }).catch(() => null);
  if (res?.ok) {
    saveEnv({ RAZORPAY_KEY_ID: id, RAZORPAY_KEY_SECRET: secret });
    console.log(`  Connected${id.startsWith("rzp_test_") ? " in test mode" : " with LIVE keys. Real money will be charged"}. Saved.\n`);
  } else {
    console.log(res?.status === 401 ? "  Razorpay did not accept these keys. Not saved.\n" : "  Could not reach Razorpay. Not saved.\n");
  }
}

console.log("EMAIL  (the account that sends the files to buyers)");
const user = await ask("  Email address: ");
if (user) {
  const gmail = /@(gmail|googlemail)\.com$/i.test(user);
  const host = gmail ? "smtp.gmail.com" : (await ask("  SMTP server [smtp.gmail.com]: ")) || "smtp.gmail.com";
  const port = gmail ? 465 : Number((await ask("  SMTP port [465]: ")) || 465);
  if (host === "smtp.gmail.com") console.log("  Gmail needs an app password: https://myaccount.google.com/apppasswords");
  let pass = await ask("  Password or app password: ", true);
  if (host === "smtp.gmail.com") pass = pass.replace(/\s/g, "");
  console.log("\n  Checking the email account...");
  try {
    await nodemailer.createTransport({ host, port, secure: port === 465, requireTLS: port !== 465, auth: { user, pass }, connectionTimeout: 20000 }).verify();
    // Quotes keep symbols in the password safe in the settings file.
    if (/['\n]/.test(pass)) throw new Error("Passwords with a ' character are not supported here.");
    saveEnv({ SMTP_HOST: host, SMTP_PORT: port, SMTP_USER: user, SMTP_PASS: `'${pass.replaceAll("$", "\\$")}'` });
    console.log("  The email account works. Saved.\n");
  } catch (e) {
    console.log(`  That did not work, so it was not saved: ${e.message}\n`);
  }
}
closePrompt();
console.log(`Razorpay: ${readEnv("RAZORPAY_KEY_ID") ? "connected" : "not connected yet"}. Email: ${readEnv("SMTP_USER") ? "connected" : "not connected yet"}.`);
