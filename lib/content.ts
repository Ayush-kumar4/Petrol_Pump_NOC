export type Item = { title: string; text: string };

/** Everything the owner can change at /admin. */
export type Content = {
  topic: string;
  productTitle: string;
  headline: string;
  description: string;
  price: number;
  buyLabel: string;
  language: string;
  salesOpen: boolean;
  contents: Item[];
  audience: Item[];
  faq: Item[];
  founderName: string;
  founderRole: string;
  founderBio: string;
  email: string;
  phone: string;
  address: string;
  facebook: string;
  instagram: string;
  refundPolicy: string;
};

export const defaults: Content = {
  topic: "Petrol pump NOC guide for India",
  productTitle: "Petrol Pump NOC Complete Guide",
  headline: "Know your petrol pump NOC before you apply.",
  description:
    "One clear guide to the process, the documents and the approvals to check, so you can plan your next step with confidence.",
  price: 299,
  buyLabel: "Buy now",
  language: "English",
  salesOpen: false,
  contents: [
    { title: "Dealership and NOC terms", text: "Key words in plain language, and who issues which clearance." },
    { title: "Advertisement checks", text: "How to confirm that a dealership opportunity is genuine." },
    { title: "Land and site worksheet", text: "Bring your plot, road and land-use details together." },
    { title: "NOC and approval process", text: "The stages to verify, from application to decision." },
    { title: "Document checklist", text: "What to prepare, and what to confirm first." },
    { title: "Authority tracker", text: "Note which departments apply to your site and why." },
    { title: "Application follow-up tracker", text: "Keep reference numbers, dates and replies in one place." },
    { title: "Common questions and mistakes", text: "Short answers to what applicants ask most." },
    { title: "Official sources log", text: "Record where each requirement was checked, and when." },
    { title: "Consultation notes", text: "Prepare your questions before you speak to an expert." },
  ],
  audience: [
    { title: "Planning a new petrol pump", text: "You want to see the whole process before you spend on land or paperwork." },
    { title: "Applying for a dealership", text: "You have seen an advertisement and want to check it and prepare properly." },
    { title: "Offering your land", text: "You own or lease a plot and need to know which details will matter." },
  ],
  faq: [
    { title: "How will I get the guide?", text: "As soon as your payment is confirmed, you will see a page with your download button. We also send the PDF to the email address you entered." },
    { title: "Does this guide guarantee an NOC or dealership?", text: "No. Decisions are made by the relevant authorities and oil marketing companies. The guide helps you understand and prepare for the process." },
    { title: "Are the rules the same in every state?", text: "No. Requirements can change with the state, district, location, road and land. Always confirm the current rules with the relevant authority." },
    { title: "Is Petrolpumpnoc.in a government website?", text: "No. It is an independent private consultancy and is not affiliated with any government authority or oil company." },
    { title: "Is my payment secure?", text: "Payments are handled by Razorpay. Your card, UPI and bank details are never seen or stored by this website." },
  ],
  founderName: "",
  founderRole: "Founder, Petrolpumpnoc.in",
  founderBio:
    "Petrolpumpnoc.in is an independent private consultancy for petrol pump NOCs and dealership applications in India. This guide puts the process in one place, in plain language, so you know what to check and who to ask.",
  email: "devendrabhonsle18@gmail.com",
  phone: "+91 82690 98535",
  address: "",
  facebook: "https://www.facebook.com/profile.php?id=100005211348117",
  instagram: "https://www.instagram.com/petrolpumpnoc.in",
  refundPolicy:
    "If you were charged but did not receive the guide, or were charged twice, contact us with your payment ID and we will fix it or refund you.",
};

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
    productTitle: text(v.productTitle, "Guide title", 90),
    headline: text(v.headline, "Headline", 120),
    description: text(v.description, "Description", 400),
    price,
    buyLabel: text(v.buyLabel, "Button text", 30),
    language: text(v.language, "Language", 40),
    salesOpen: v.salesOpen === true,
    contents: items(v.contents, "What's inside"),
    audience: items(v.audience, "Who it's for"),
    faq: items(v.faq, "Questions"),
    founderName: text(v.founderName, "Founder name", 80, false),
    founderRole: text(v.founderRole, "Founder role", 100),
    founderBio: text(v.founderBio, "Founder text", 1200),
    email,
    phone: text(v.phone, "Phone", 40, false),
    address: text(v.address, "Address", 300, false),
    facebook: social(v.facebook, "Facebook", "facebook.com"),
    instagram: social(v.instagram, "Instagram", "instagram.com"),
    refundPolicy: text(v.refundPolicy, "Refund policy", 2000),
  };
}
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;
