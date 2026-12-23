import "server-only";
import { sendWaitingEmails } from "./mail";
import { findCapturedPayment } from "./razorpay";
import { markPaid, ordersToCheck } from "./store";

/** Finds buyers who paid but closed the page early, then sends any waiting emails. */
async function run() {
  try {
    if (process.env.RAZORPAY_KEY_SECRET)
      for (const o of await ordersToCheck()) {
        const p = await findCapturedPayment(o.rzp_order_id, o.amount).catch(() => undefined);
        if (p) await markPaid(o.rzp_order_id, p.id, p.method);
      }
    await sendWaitingEmails();
  } catch (e) {
    console.error("Background check failed:", e instanceof Error ? e.message : e);
  }
}
const shared = globalThis as typeof globalThis & { ppnJobs?: NodeJS.Timeout };
export function startJobs() {
  if (shared.ppnJobs || !process.env.DATABASE_URL) return;
  let busy = false;
  shared.ppnJobs = setInterval(async () => {
    if (busy) return;
    busy = true;
    await run();
    busy = false;
  }, Number(process.env.JOBS_EVERY_MS || 60_000));
  shared.ppnJobs.unref();
}
