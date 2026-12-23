import type { Metadata } from "next";
import { Header } from "@/components/header";
import { closedReason, isTestMode } from "@/lib/razorpay";
import { isAdmin, orderToken } from "@/lib/security";
import { currentCover, currentPdf, getContent, recentOrders, revision } from "@/lib/store";
import { Editor } from "./editor";
import { Login } from "./login";

export const metadata: Metadata = { title: "Manage your page", robots: { index: false } };
export default async function Admin() {
  const signedIn = !!process.env.SESSION_SECRET && (await isAdmin());
  return (
    <>
      <Header plain />
      <div className="page-band" />
      <main id="content" className={signedIn ? "page admin" : "page"}>
        {!process.env.SESSION_SECRET || !process.env.ADMIN_PASSWORD_HASH ? (
          <><h1>Set your password first</h1><p>Run <code>npm run setup</code> in the project folder, then restart the site.</p></>
        ) : !signedIn ? (
          <Login />
        ) : (
          <Editor
            initial={getContent()}
            pdf={currentPdf()?.name}
            cover={currentCover()?.name}
            coverUrl={`/cover?v=${revision()}`}
            closed={closedReason()}
            test={isTestMode()}
            orders={recentOrders().map((o) => ({
              id: o.id, name: o.name, email: o.email, phone: o.phone, title: o.title, amount: o.amount / 100,
              status: o.status, test: !!o.test, payment: o.payment_id, link: `/order/${orderToken(o.id)}`,
              date: new Date(o.paid_at ?? o.created).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" }),
            }))}
          />
        )}
      </main>
    </>
  );
}
