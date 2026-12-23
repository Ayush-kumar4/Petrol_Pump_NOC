export type Item = { title: string; text: string; titleHi: string; textHi: string };

/** Everything the owner can change at /admin. */
export type Content = {
  topic: string;
  topicHi: string;
  productTitle: string;
  productTitleHi: string;
  headline: string;
  headlineHi: string;
  description: string;
  descriptionHi: string;
  price: number;
  buyLabel: string;
  buyLabelHi: string;
  language: string;
  languageHi: string;
  salesOpen: boolean;
  contents: Item[];
  audience: Item[];
  faq: Item[];
  founderName: string;
  founderRole: string;
  founderRoleHi: string;
  founderBio: string;
  founderBioHi: string;
  email: string;
  phone: string;
  address: string;
  facebook: string;
  instagram: string;
  refundPolicy: string;
  refundPolicyHi: string;
};

export const defaults: Content = {
  topic: "Petrol pump NOC guide for India",
  topicHi: "भारत के लिए पेट्रोल पंप NOC गाइड",
  productTitle: "Petrol Pump NOC Complete Guide",
  productTitleHi: "पेट्रोल पंप NOC की पूरी गाइड",
  headline: "Know your petrol pump NOC before you apply.",
  headlineHi: "आवेदन से पहले पेट्रोल पंप NOC को समझें।",
  description:
    "The process, the documents and the approvals to check, all in one clear guide. Plan your next step with confidence.",
  descriptionHi: "प्रक्रिया, दस्तावेज़ और ज़रूरी मंज़ूरियाँ, सब एक ही गाइड में। अब अगला कदम पूरे भरोसे से उठाएँ।",
  price: 299,
  buyLabel: "Buy now",
  buyLabelHi: "अभी खरीदें",
  language: "English",
  languageHi: "अंग्रेज़ी",
  salesOpen: false,
  contents: [
    {
      title: "Dealership and NOC terms", titleHi: "डीलरशिप और NOC के शब्द",
      text: "Key words in plain language, and who issues which clearance.",
      textHi: "ज़रूरी शब्द आसान भाषा में, और कौन सी मंज़ूरी कौन देता है।",
    },
    {
      title: "Advertisement checks", titleHi: "विज्ञापन की जाँच",
      text: "How to confirm that a dealership opportunity is genuine.",
      textHi: "कैसे पक्का करें कि डीलरशिप का मौका असली है।",
    },
    {
      title: "Land and site worksheet", titleHi: "ज़मीन और साइट की वर्कशीट",
      text: "Bring your plot, road and land-use details together.",
      textHi: "प्लॉट, सड़क और भूमि उपयोग की जानकारी एक जगह लिखें।",
    },
    {
      title: "NOC and approval process", titleHi: "NOC और मंज़ूरी की प्रक्रिया",
      text: "The stages to verify, from application to decision.",
      textHi: "आवेदन से फ़ैसले तक, हर चरण में क्या जाँचना है।",
    },
    {
      title: "Document checklist", titleHi: "दस्तावेज़ों की सूची",
      text: "What to prepare, and what to confirm first.",
      textHi: "क्या तैयार रखना है, और पहले क्या पक्का करना है।",
    },
    {
      title: "Authority tracker", titleHi: "विभागों का ट्रैकर",
      text: "Note which departments apply to your site and why.",
      textHi: "लिखें कि आपकी साइट पर कौन से विभाग लागू होते हैं और क्यों।",
    },
    {
      title: "Application follow-up tracker", titleHi: "आवेदन का फ़ॉलो-अप ट्रैकर",
      text: "Keep reference numbers, dates and replies in one place.",
      textHi: "रेफ़रेंस नंबर, तारीखें और जवाब एक जगह रखें।",
    },
    {
      title: "Common questions and mistakes", titleHi: "आम सवाल और गलतियाँ",
      text: "Short answers to what applicants ask most.",
      textHi: "आवेदक जो सबसे ज़्यादा पूछते हैं, उनके छोटे जवाब।",
    },
    {
      title: "Official sources log", titleHi: "आधिकारिक स्रोतों का रिकॉर्ड",
      text: "Record where each requirement was checked, and when.",
      textHi: "लिखें कि हर नियम कहाँ और कब जाँचा गया।",
    },
    {
      title: "Consultation notes", titleHi: "सलाह के लिए नोट्स",
      text: "Prepare your questions before you speak to an expert.",
      textHi: "विशेषज्ञ से बात करने से पहले अपने सवाल तैयार करें।",
    },
  ],
  audience: [
    {
      title: "Planning a new petrol pump", titleHi: "नया पेट्रोल पंप लगाना चाहते हैं",
      text: "You want to see the whole process before you spend on land or paperwork.",
      textHi: "ज़मीन या कागज़ों पर खर्च करने से पहले पूरी प्रक्रिया देखना चाहते हैं।",
    },
    {
      title: "Applying for a dealership", titleHi: "डीलरशिप के लिए आवेदन कर रहे हैं",
      text: "You have seen an advertisement and want to check it and prepare properly.",
      textHi: "आपने विज्ञापन देखा है। अब उसे जाँचकर सही तैयारी करना चाहते हैं।",
    },
    {
      title: "Offering your land", titleHi: "अपनी ज़मीन देना चाहते हैं",
      text: "You own or lease a plot and need to know which details will matter.",
      textHi: "ज़मीन आपकी है या लीज़ पर है, और आप जानना चाहते हैं कि कौन सी बातें मायने रखेंगी।",
    },
  ],
  faq: [
    {
      title: "How will I get the guide?", titleHi: "मुझे गाइड कैसे मिलेगी?",
      text: "Automatically. As soon as your payment is confirmed, every file is sent to the email address you entered. A download page opens too.",
      textHi: "अपने आप। भुगतान पक्का होते ही सभी फ़ाइलें आपके दिए गए ईमेल पर भेज दी जाती हैं। साथ ही डाउनलोड पेज भी खुल जाता है।",
    },
    {
      title: "Does this guide guarantee an NOC or dealership?", titleHi: "क्या इस गाइड से NOC या डीलरशिप पक्की हो जाती है?",
      text: "No. Decisions are made by the relevant authorities and oil marketing companies. The guide helps you understand and prepare for the process.",
      textHi: "नहीं। फ़ैसला संबंधित विभाग और तेल कंपनियाँ करती हैं। गाइड आपको प्रक्रिया समझने और तैयारी करने में मदद करती है।",
    },
    {
      title: "Are the rules the same in every state?", titleHi: "क्या हर राज्य में नियम एक जैसे हैं?",
      text: "No. Requirements can change with the state, district, location, road and land. Always confirm the current rules with the relevant authority.",
      textHi: "नहीं। राज्य, ज़िले, जगह, सड़क और ज़मीन के हिसाब से नियम बदल सकते हैं। मौजूदा नियम हमेशा संबंधित विभाग से पक्के करें।",
    },
    {
      title: "Is Petrolpumpnoc.in a government website?", titleHi: "क्या Petrolpumpnoc.in सरकारी वेबसाइट है?",
      text: "No. It is an independent private consultancy and is not affiliated with any government authority or oil company.",
      textHi: "नहीं। यह एक स्वतंत्र निजी कंसल्टेंसी है। इसका किसी सरकारी विभाग या तेल कंपनी से संबंध नहीं है।",
    },
    {
      title: "Is my payment secure?", titleHi: "क्या मेरा भुगतान सुरक्षित है?",
      text: "Payments are handled by Razorpay. Your card, UPI and bank details are never seen or stored by this website.",
      textHi: "भुगतान Razorpay के ज़रिए होता है। यह वेबसाइट आपके कार्ड, UPI या बैंक की जानकारी न देखती है, न रखती है।",
    },
  ],
  founderName: "",
  founderRole: "Founder, Petrolpumpnoc.in",
  founderRoleHi: "संस्थापक, Petrolpumpnoc.in",
  founderBio:
    "Petrolpumpnoc.in is an independent private consultancy for petrol pump NOCs and dealership applications in India. This guide puts the process in one place, in plain language, so you know what to check and who to ask.",
  founderBioHi: "Petrolpumpnoc.in भारत में पेट्रोल पंप NOC और डीलरशिप आवेदनों के लिए एक स्वतंत्र निजी कंसल्टेंसी है। यह गाइड पूरी प्रक्रिया को आसान भाषा में एक जगह लाती है, ताकि आपको पता हो कि क्या जाँचना है और किससे पूछना है।",
  email: "devendrabhonsle18@gmail.com",
  phone: "+91 82690 98535",
  address: "",
  facebook: "https://www.facebook.com/profile.php?id=100005211348117",
  instagram: "https://www.instagram.com/petrolpumpnoc.in",
  refundPolicy:
    "If you were charged but did not receive the guide, or were charged twice, contact us with your payment ID and we will fix it or refund you.",
  refundPolicyHi: "अगर पैसे कट गए पर गाइड नहीं मिली, या पैसे दो बार कट गए, तो अपनी पेमेंट ID के साथ हमसे संपर्क करें। हम इसे ठीक करेंगे या पैसे लौटाएँगे।",
};

/** Settings saved before the page had Hindi: text that was never changed gets its Hindi, changed text stays English only. */
export function withHindi(saved: Partial<Content>): Content {
  const c = { ...defaults, ...saved } as Content;
  for (const k of Object.keys(defaults) as (keyof Content)[])
    if (k.endsWith("Hi") && saved[k] === undefined) {
      const english = k.slice(0, -2) as keyof Content;
      if (c[english] !== defaults[english]) Object.assign(c, { [k]: "" });
    }
  for (const k of ["contents", "audience", "faq"] as const)
    c[k] = c[k].map((x) => (x.titleHi === undefined ? defaults[k].find((d) => d.title === x.title && d.text === x.text) ?? { ...x, titleHi: "", textHi: "" } : x));
  return c;
}

const text = (v: unknown, name: string, max: number, required = true) => {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new Error(`Please fill in: ${name}.`);
  if (s.length > max) throw new Error(`${name} is too long (limit ${max} characters).`);
  return s;
};
const items = (v: unknown, name: string): Item[] => {
  if (!Array.isArray(v) || v.length < 1 || v.length > 30)
    throw new Error(`${name} needs between 1 and 30 entries.`);
  return v.map((x, i) => ({
    title: text(x?.title, `${name} ${i + 1}, title`, 160),
    text: text(x?.text, `${name} ${i + 1}, text`, 1200),
    titleHi: text(x?.titleHi, `${name} ${i + 1}, Hindi title`, 240, false),
    textHi: text(x?.textHi, `${name} ${i + 1}, Hindi text`, 1800, false),
  }));
};

/** An optional https link to the given site. */
const social = (v: unknown, name: string, host: string) => {
  const s = text(v, name, 300, false);
  if (!s) return s;
  const url = URL.parse(s);
  if (url?.protocol !== "https:" || !(url.hostname === host || url.hostname.endsWith(`.${host}`)))
    throw new Error(`The ${name} link should start with https://www.${host}/`);
  return url.href;
};

export function parseContent(v: Record<string, unknown>): Content {
  const price = Number(v.price);
  if (!Number.isInteger(price) || price < 1 || price > 100000)
    throw new Error("Price must be a whole number of rupees between 1 and 100000.");
  const email = text(v.email, "Email", 200, false);
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("The contact email does not look right.");
  return {
    topic: text(v.topic, "Topic", 80),
    topicHi: text(v.topicHi, "Topic in Hindi", 120, false),
    productTitle: text(v.productTitle, "Guide title", 90),
    productTitleHi: text(v.productTitleHi, "Guide title in Hindi", 135, false),
    headline: text(v.headline, "Headline", 120),
    headlineHi: text(v.headlineHi, "Headline in Hindi", 180, false),
    description: text(v.description, "Description", 400),
    descriptionHi: text(v.descriptionHi, "Description in Hindi", 600, false),
    price,
    buyLabel: text(v.buyLabel, "Button text", 30),
    buyLabelHi: text(v.buyLabelHi, "Button text in Hindi", 45, false),
    language: text(v.language, "Language", 40),
    languageHi: text(v.languageHi, "Language in Hindi", 60, false),
    salesOpen: v.salesOpen === true,
    contents: items(v.contents, "What's inside"),
    audience: items(v.audience, "Who it's for"),
    faq: items(v.faq, "Questions"),
    founderName: text(v.founderName, "Founder name", 80, false),
    founderRole: text(v.founderRole, "Founder role", 100),
    founderRoleHi: text(v.founderRoleHi, "Founder role in Hindi", 150, false),
    founderBio: text(v.founderBio, "Founder text", 1200),
    founderBioHi: text(v.founderBioHi, "Founder text in Hindi", 1800, false),
    email,
    phone: text(v.phone, "Phone", 40, false),
    address: text(v.address, "Address", 300, false),
    facebook: social(v.facebook, "Facebook", "facebook.com"),
    instagram: social(v.instagram, "Instagram", "instagram.com"),
    refundPolicy: text(v.refundPolicy, "Refund policy", 2000),
    refundPolicyHi: text(v.refundPolicyHi, "Refund policy in Hindi", 3000, false),
  };
}
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
