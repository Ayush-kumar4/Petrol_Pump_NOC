import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Duo } from "@/components/duo";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { getContent } from "@/lib/store";
import type { Content } from "@/lib/content";

/** English, then Hindi. */
type Pair = [string, string];
type Doc = { title: Pair; sections: [Pair, Pair][] };
const reach = (c: Content) => [c.email, c.phone, c.address].filter(Boolean).join("\n");
const contact = (c: Content): Pair => [
  reach(c) || "Contact details will be added here shortly.",
  reach(c) ? "किसी भी मदद के लिए इन पर संपर्क करें।" : "संपर्क की जानकारी जल्द जोड़ी जाएगी।",
];
const docs: Record<string, (c: Content) => Doc> = {
  privacy: (c) => ({ title: ["Privacy", "प्राइवेसी"], sections: [
    [["What we collect", "हम क्या जानकारी लेते हैं"], [
      "When you buy the guide, we store your name, email address, mobile number, the item you bought and the payment reference.",
      "गाइड खरीदने पर हम आपका नाम, ईमेल पता, मोबाइल नंबर, खरीदी गई चीज़ और पेमेंट रेफ़रेंस सुरक्षित रखते हैं।"]],
    [["Why we collect it", "हम यह जानकारी क्यों लेते हैं"], [
      "We use these details to confirm your payment, give you your download, email you the files, answer support requests and keep purchase records.",
      "इससे हम आपका भुगतान पक्का करते हैं, डाउनलोड देते हैं, फ़ाइलें ईमेल करते हैं, आपके सवालों के जवाब देते हैं और खरीद का रिकॉर्ड रखते हैं।"]],
    [["Payments", "भुगतान"], [
      "Razorpay handles your payment. We never see or store your card, UPI or bank details. Razorpay’s own privacy policy applies to the details you give them.",
      "भुगतान Razorpay संभालता है। हम आपके कार्ड, UPI या बैंक की जानकारी न देखते हैं, न रखते हैं। Razorpay को दी गई जानकारी पर उनकी अपनी प्राइवेसी नीति लागू होती है।"]],
    [["Tracking", "ट्रैकिंग"], [
      "This website does not use advertising or analytics cookies.",
      "यह वेबसाइट विज्ञापन या एनालिटिक्स कुकी इस्तेमाल नहीं करती।"]],
    [["Your choices", "आपके अधिकार"], [
      `You can ask to see, correct or delete your details, unless we must keep them by law.\n${contact(c)[0]}`,
      "आप अपनी जानकारी देखने, सुधारने या हटाने के लिए कह सकते हैं, जब तक कानून के अनुसार उसे रखना ज़रूरी न हो।"]],
  ] }),
  terms: (c) => ({ title: ["Terms", "शर्तें"], sections: [
    [["What you are buying", "आप क्या खरीद रहे हैं"], [
      `${c.productTitle} is a set of one or more digital files. Your purchase is for your own use. Please do not resell, share or republish them.`,
      `${c.productTitleHi || c.productTitle} एक या अधिक डिजिटल फ़ाइलों का सेट है। यह सिर्फ़ आपके अपने इस्तेमाल के लिए है। कृपया इसे बेचें, बाँटें या दोबारा प्रकाशित न करें।`]],
    [["General information only", "सिर्फ़ सामान्य जानकारी"], [
      "The guide is educational. It is not legal, engineering or planning advice. Requirements vary by state, district, site and advertisement, and they change, so confirm current rules with the relevant authority before you act.",
      "यह गाइड जानकारी के लिए है। यह कानूनी, इंजीनियरिंग या प्लानिंग सलाह नहीं है। नियम राज्य, ज़िले, साइट और विज्ञापन के हिसाब से अलग होते हैं और बदलते रहते हैं। कोई भी कदम उठाने से पहले मौजूदा नियम संबंधित विभाग से पक्के करें।"]],
    [["No guarantee", "कोई गारंटी नहीं"], [
      "Buying the guide does not guarantee an NOC, dealership allotment, site approval or processing time. Those decisions belong to the relevant authorities and oil marketing companies.",
      "गाइड खरीदने से NOC, डीलरशिप, साइट की मंज़ूरी या समय की गारंटी नहीं मिलती। ये फ़ैसले संबंधित विभाग और तेल कंपनियाँ करती हैं।"]],
    [["Independence", "स्वतंत्रता"], [
      "Petrolpumpnoc.in is an independent private consultancy. It is not affiliated with any government authority or oil company.",
      "Petrolpumpnoc.in एक स्वतंत्र निजी कंसल्टेंसी है। इसका किसी सरकारी विभाग या तेल कंपनी से संबंध नहीं है।"]],
  ] }),
  refunds: (c) => ({ title: ["Refunds", "रिफ़ंड"], sections: [[["Our policy", "हमारी नीति"], [c.refundPolicy, c.refundPolicyHi]], [["Contact", "संपर्क"], contact(c)]] }),
  contact: (c) => ({ title: ["Contact", "संपर्क"], sections: [[["Petrolpumpnoc.in", ""], contact(c)]] }),
};
type Props = { params: Promise<{ document: string }> };
async function find({ params }: Props) {
  const { document } = await params;
  if (!Object.hasOwn(docs, document)) notFound();
  return docs[document](await getContent());
}
export async function generateMetadata(p: Props): Promise<Metadata> {
  return { title: (await find(p)).title[0] };
}
export default async function DocumentPage(p: Props) {
  const doc = await find(p);
  return (
    <>
      <Header plain />
      <div className="page-band" />
      <main id="content" className="page">
        <Duo as="h1" en={doc.title[0]} hi={doc.title[1]} />
        {doc.sections.map(([h, t]) => <section key={h[0]}><Duo as="h2" en={h[0]} hi={h[1]} /><Duo en={t[0]} hi={t[1]} /></section>)}
      </main>
      <Footer content={await getContent()} />
    </>
  );
}
