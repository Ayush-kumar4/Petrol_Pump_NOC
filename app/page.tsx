import { Book } from "@/components/book";
import { BuyBar, BuyButton, BuyProvider } from "@/components/buy";
import { Faq } from "@/components/faq";
import { Forecourt } from "@/components/forecourt";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Pump } from "@/components/pump";
import { rupees } from "@/lib/content";
import { mailReady } from "@/lib/mail";
import { closedReason, isTestMode } from "@/lib/razorpay";
import { getContent, revision } from "@/lib/store";

export default async function Home() {
  const [c, version, closed] = await Promise.all([getContent(), revision(), closedReason()]);
  const emails = mailReady();
  const price = rupees(c.price);
  return (
    <BuyProvider title={c.productTitle} price={price} label={c.buyLabel} open={!closed} test={isTestMode()} emails={emails} contact={c.email || c.phone}>
      <Header />
      <main id="content">
        <section className="hero" data-scroll>
          <div className="hero-media">
            <picture>
              <source media="(max-width: 860px)" srcSet="/assets/founder-hero-mobile.webp" width={1080} height={803} />
              <img src="/assets/founder-hero-desktop.webp" width={2400} height={1350} fetchPriority="high"
                alt="The founder of Petrolpumpnoc.in in front of a modern petrol pump at dusk" />
            </picture>
          </div>
          <div className="hero-light" aria-hidden="true" />
          <div className="hero-copy">
            <p className="topic">{c.topic}</p>
            <h1>{c.headline}</h1>
            <p className="lede">{c.description}</p>
            <div className="hero-buy">
              <span className="price">{price}</span>
              <BuyButton size="lg" />
            </div>
            <p className="small">{emails ? "Download the PDF as soon as you pay. We also email it to you." : "PDF download, ready as soon as you pay."}</p>
          </div>
        </section>

        <section className="guide dark section-pad" id="guide">
          <Book cover={`/cover?v=${version}`} title={c.productTitle} pages={c.contents.map((x) => x.title)} price={c.price} />
          <div data-reveal>
            <h2>{c.productTitle}</h2>
            <p className="lede">Read it on your phone, or print it and fill in the worksheets as you go.</p>
            <dl className="facts">
              <div><dt>Format</dt><dd>PDF</dd></div>
              <div><dt>Language</dt><dd>{c.language}</dd></div>
              <div><dt>Delivery</dt><dd>{emails ? "Download and email" : "Download after payment"}</dd></div>
              <div><dt>Price</dt><dd>{price}, one-time</dd></div>
            </dl>
            <BuyButton />
          </div>
        </section>

        <section className="section-pad" id="inside">
          <div className="inside-head" data-reveal>
            <h2>What’s inside the guide</h2>
            <p className="lede">Start at the beginning, or go straight to the part you need today.</p>
          </div>
          <ol className="index">
            {c.contents.map((x, i) => (
              <li key={i} data-reveal><div><h3>{x.title}</h3><p>{x.text}</p></div></li>
            ))}
          </ol>
        </section>

        <Forecourt />

        <section className="audience section-pad">
          <h2 data-reveal>Who it’s for</h2>
          <ul>
            {c.audience.map((x, i) => (
              <li key={i} data-reveal><h3>{x.title}</h3><p>{x.text}</p></li>
            ))}
          </ul>
        </section>

        <section className="founder section-pad" id="about">
          <div className="founder-photo" data-reveal>
            <img src="/assets/founder-portrait.webp" width={840} height={840} loading="lazy" alt={c.founderName || "The founder of Petrolpumpnoc.in"} />
          </div>
          <div data-reveal>
            <h2>The person behind the guide</h2>
            <p className="lede">{c.founderBio}</p>
            <p className="founder-name">{c.founderName || c.founderRole}{c.founderName && <span>{c.founderRole}</span>}</p>
          </div>
        </section>

        <section className="faq section-pad" id="questions">
          <h2 data-reveal>Questions before you buy</h2>
          <Faq items={c.faq} />
        </section>

        <section className="final dark section-pad">
          <div>
            <h2 data-reveal>Start with a clear picture.</h2>
            <div className="final-buy"><span className="price">{price}</span><BuyButton size="lg" /></div>
          </div>
          <svg className="final-pump" data-reveal viewBox="-8 -4 136 184" aria-hidden="true"><Pump digits={String(c.price)} prefix="₹" /></svg>
        </section>
      </main>
      <Footer content={c} />
      <BuyBar />
    </BuyProvider>
  );
}
