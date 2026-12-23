import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Duo } from "@/components/duo";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { fileSize } from "@/lib/files";
import { mailReady } from "@/lib/mail";
import { readOrderToken } from "@/lib/security";
import { getContent, getFiles, orderById } from "@/lib/store";

export const metadata: Metadata = { title: "Your download", robots: { index: false } };
export default async function OrderPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const id = readOrderToken(token);
  const order = id ? await orderById(id) : undefined;
  if (!order || order.status === "created") notFound();
  const files = order.status === "paid" ? await getFiles(order.file_ids) : [];
  const emails = mailReady();
  return (
    <>
      <Header plain />
      <div className="page-band" />
      <main id="content" className="page">
        {order.status === "paid" ? (
          <>
            <Duo as="h1" en="Your files are ready." hi="आपकी फ़ाइलें तैयार हैं।" />
            <Duo className="lede"
              en={`Thank you. Your payment for ${order.title} is confirmed.${emails ? ` We are also sending every file to ${order.email}.` : ""}`}
              hi={`धन्यवाद। आपका भुगतान पक्का हो गया है।${emails ? ` सभी फ़ाइलें ${order.email} पर भी भेजी जा रही हैं।` : ""}`} />
            <ul className="downloads">
              {files.map((f, i) => (
                <li key={f.id}>
                  <span>{f.name}<small>{fileSize(f.size)}</small></span>
                  <a className="button button-sm" href={`/download/${token}?file=${i}`} download aria-label={`Download ${f.name}`}>Download <span lang="hi">डाउनलोड</span></a>
                </li>
              ))}
            </ul>
            <Duo as="h2" en="Keep this page" hi="यह पेज संभालकर रखें" />
            <Duo en="Bookmark it or save its link so you can download the files again. Anyone with the link can open it, so please keep it private."
              hi="फिर से डाउनलोड करने के लिए इसका लिंक सेव कर लें। लिंक से कोई भी फ़ाइलें खोल सकता है, इसलिए इसे किसी को न दें।" />
            <Duo as="h2" en="Payment ID" hi="पेमेंट ID" />
            <p>{order.payment_id}</p>
          </>
        ) : (
          <><Duo as="h1" en="This order was refunded." hi="इस ऑर्डर के पैसे लौटा दिए गए हैं।" /><Duo en="The download is no longer available." hi="अब डाउनलोड उपलब्ध नहीं है।" /></>
        )}
      </main>
      <Footer content={await getContent()} />
    </>
  );
}
