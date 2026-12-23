import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getContent } from "@/lib/store";
import type { Content } from "@/lib/content";

type Doc = { title: string; sections: [string, string][] };
const reach = (c: Content) => [c.email, c.phone, c.address].filter(Boolean).join("\n") || "Contact details will be added here shortly.";
const docs: Record<string, (c: Content) => Doc> = {
  privacy: (c) => ({ title: "Privacy", sections: [
    ["What we collect", "When you buy the guide, we store your name, email address, mobile number, the item you bought and the payment reference."],
    ["Why we collect it", "We use these details to confirm your payment, give you your download, email you the PDF, answer support requests and keep purchase records."],
    ["Payments", "Razorpay handles your payment. We never see or store your card, UPI or bank details. Razorpay’s own privacy policy applies to the details you give them."],
    ["Tracking", "This website does not use advertising or analytics cookies."],
    ["Your choices", `You can ask to see, correct or delete your details, unless we must keep them by law.\n${reach(c)}`],
  ] }),
  terms: (c) => ({ title: "Terms", sections: [
    ["What you are buying", `${c.productTitle} is a digital PDF. Your purchase is for your own use. Please do not resell, share or republish it.`],
    ["General information only", "The guide is educational. It is not legal, engineering or planning advice. Requirements vary by state, district, site and advertisement, and they change, so confirm current rules with the relevant authority before you act."],
    ["No guarantee", "Buying the guide does not guarantee an NOC, dealership allotment, site approval or processing time. Those decisions belong to the relevant authorities and oil marketing companies."],
    ["Independence", "Petrolpumpnoc.in is an independent private consultancy. It is not affiliated with any government authority or oil company."],
  ] }),
  refunds: (c) => ({ title: "Refunds", sections: [["Our policy", c.refundPolicy], ["Contact", reach(c)]] }),
  contact: (c) => ({ title: "Contact", sections: [["Petrolpumpnoc.in", reach(c)]] }),
};
type Props = { params: Promise<{ document: string }> };
async function find({ params }: Props) {
  const { document } = await params;
  if (!Object.hasOwn(docs, document)) notFound();
  return docs[document](await getContent());
}
export async function generateMetadata(p: Props): Promise<Metadata> {
  return { title: (await find(p)).title };
}
export default async function DocumentPage(p: Props) {
  const doc = await find(p);
  return (
    <>
      <Header plain />
      <div className="page-band" />
      <main id="content" className="page">
        <h1>{doc.title}</h1>
        {doc.sections.map(([h, t]) => <section key={h}><h2>{h}</h2><p>{t}</p></section>)}
      </main>
      <Footer content={await getContent()} />
    </>
  );
}
