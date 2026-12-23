import type { Metadata } from "next";
import { Header } from "@/components/header";
import { mailReady } from "@/lib/mail";
import { closedReason, isTestMode } from "@/lib/razorpay";
import { isAdmin, orderToken } from "@/lib/security";
import { buyers, currentCover, databaseReady, getContent, productFiles, revision } from "@/lib/store";
import { Editor } from "./editor";
import { Login } from "./login";

export const metadata: Metadata = { title: "Manage your page", robots: { index: false } };
export default async function Admin() {
  const signedIn = !!process.env.SESSION_SECRET && (await isAdmin());
  const live = signedIn && (await databaseReady());
  return (
    <>
      <Header plain />
      <div className="page-band" />
      <main id="content" className={signedIn ? "page admin" : "page"}>
        {!process.env.SESSION_SECRET || !process.env.ADMIN_PASSWORD_HASH ? (
          <><h1>Set your password first</h1><p>Run <code>npm run setup</code> in the project folder, then restart the site.</p></>
        ) : !signedIn ? (
          <Login />
        ) : !live ? (
          <><h1>The database is not running</h1><p>Close the site’s window and start it again. If this message stays, the window shows what went wrong.</p></>
        ) : (
          <Editor
            initial={await getContent()}
            files={(await productFiles()).map(({ id, name, size }) => ({ id, name, size }))}
            cover={(await currentCover())?.name}
            coverUrl={`/cover?v=${await revision()}`}
            closed={await closedReason()}
            test={isTestMode()}
            emails={mailReady()}
            orders={(await buyers()).map((o) => ({
              id: o.id, name: o.name, email: o.email, phone: o.phone, title: o.title, amount: o.amount / 100,
              status: o.status, test: o.test, payment: o.payment_id, method: o.payment_method,
              emailStatus: o.email_status, emailError: o.email_error, link: `/order/${orderToken(o.id)}`,
              date: (o.paid_at ?? o.created).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }),
            }))}
          />
        )}
      </main>
    </>
  );
}
