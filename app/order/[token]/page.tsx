import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { mailReady } from "@/lib/mail";
import { readOrderToken } from "@/lib/security";
import { getContent, orderById } from "@/lib/store";

export const metadata: Metadata = { title: "Your download", robots: { index: false } };
export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = readOrderToken(token);
  const order = id ? await orderById(id) : undefined;
  if (!order || order.status === "created") notFound();
  return (
    <>
      <Header plain />
      <div className="page-band" />
      <main id="content" className="page">
        {order.status === "paid" ? (
          <>
            <h1>Your guide is ready.</h1>
            <p className="lede">Thank you. Your payment for {order.title} is confirmed.{mailReady() && ` We are also sending the PDF to ${order.email}.`}</p>
            <a className="button button-lg" href={`/download/${token}`} download>Download the PDF</a>
            <h2>Keep this page</h2>
            <p>Bookmark it or save its link so you can download the guide again. Anyone with the link can open it, so please keep it private.</p>
            <h2>Payment ID</h2>
            <p>{order.payment_id}</p>
          </>
        ) : (
          <><h1>This order was refunded.</h1><p>The download is no longer available.</p></>
        )}
      </main>
      <Footer content={await getContent()} />
    </>
  );
}
