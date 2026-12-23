import { Book } from "@/components/book";
import { BuyBar, BuyButton, BuyProvider, EmailPromise } from "@/components/buy";
import { Duo } from "@/components/duo";
import { Faq } from "@/components/faq";
import { Forecourt } from "@/components/forecourt";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { Pump } from "@/components/pump";
import { Steps } from "@/components/steps";
import { rupees } from "@/lib/content";
import { kinds } from "@/lib/files";
import { closedReason, isTestMode } from "@/lib/razorpay";
import { getContent, productFileNames, revision } from "@/lib/store";

export default async function Home() {
  const [c, version, closed, names] = await Promise.all([getContent(), revision(), closedReason(), productFileNames()]);
  const price = rupees(c.price);
  const formats = names.length ? kinds(names) : ["PDF"];
  return (
    <BuyProvider title={c.productTitle} titleHi={c.productTitleHi} price={price} label={c.buyLabel} labelHi={c.buyLabelHi} open={!closed} test={isTestMode()} contact={c.email || c.phone}>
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
            <p className="topic">{c.topic}{c.topicHi && <span lang="hi">{c.topicHi}</span>}</p>
            <h1>{c.headline}{c.headlineHi && <span lang="hi">{c.headlineHi}</span>}</h1>
            <Duo className="lede" en={c.description} hi={c.descriptionHi} />
            <div className="hero-buy">
              <span className="price">{price}</span>
              <BuyButton size="lg" />
            </div>
            <EmailPromise />
          </div>
        </section>

        <section className="guide dark section-pad" id="guide">
          <Book cover={`/cover?v=${version}`} title={c.productTitle} pages={c.contents.map((x) => x.title)} price={c.price} />
          <div data-reveal>
            <h2>{c.productTitle}{c.productTitleHi && <span lang="hi">{c.productTitleHi}</span>}</h2>
            <Duo className="lede" en="Read it on your phone, or print it and fill in the worksheets as you go." hi="मोबाइल पर पढ़ें, या प्रिंट करके वर्कशीट भरते जाएँ।" />
            <dl className="facts">
              <div><Duo as="dt" en="Format" hi="फ़ॉर्मैट" /><dd>{formats.join(", ")}</dd></div>
              <div><Duo as="dt" en="Language" hi="भाषा" /><Duo as="dd" en={c.language} hi={c.languageHi} /></div>
              <div><Duo as="dt" en="Delivery" hi="डिलीवरी" /><Duo as="dd" en="Automatic, by email" hi="अपने आप, ईमेल पर" /></div>
              <div><Duo as="dt" en="Price" hi="कीमत" /><Duo as="dd" en={`${price}, one-time`} hi={`${price}, सिर्फ़ एक बार`} /></div>
            </dl>
            <BuyButton />
            <EmailPromise />
          </div>
        </section>

        <Steps price={price} kinds={formats} />

        <section className="section-pad" id="inside">
          <Duo as="h2" data-reveal en="What’s inside the guide" hi="गाइड में क्या है" />
          <ol className="index">
            {c.contents.map((x, i) => (
              <li key={i} data-reveal>
                <div><h3>{x.title}</h3><p>{x.text}</p></div>
                {(x.titleHi || x.textHi) && <div lang="hi"><h3>{x.titleHi}</h3><p>{x.textHi}</p></div>}
              </li>
            ))}
          </ol>
        </section>

        <Forecourt />

        <section className="audience section-pad">
          <div className="signpost" data-reveal>
            <h2><span>Who it’s for</span><span lang="hi">यह किसके लिए है</span></h2>
          </div>
          <ul>
            {c.audience.map((x, i) => (
              <li key={i} data-reveal>
                <div><h3>{x.title}</h3><p>{x.text}</p></div>
                {(x.titleHi || x.textHi) && <div lang="hi"><h3>{x.titleHi}</h3><p>{x.textHi}</p></div>}
              </li>
            ))}
          </ul>
        </section>

        <section className="founder section-pad" id="about">
          <div className="founder-photo" data-reveal>
            <img src="/assets/founder-portrait.webp" width={840} height={840} loading="lazy" alt={c.founderName || "The founder of Petrolpumpnoc.in"} />
          </div>
          <div data-reveal>
            <Duo as="h2" en="The person behind the guide" hi="गाइड बनाने वाले से मिलिए" />
            <Duo className="lede" en={c.founderBio} hi={c.founderBioHi} />
            <div className="founder-name">{c.founderName}<Duo en={c.founderRole} hi={c.founderRoleHi} /></div>
          </div>
        </section>

        <section className="faq section-pad" id="questions">
          <Duo as="h2" data-reveal en="Questions before you buy" hi="खरीदने से पहले के सवाल" />
          <Faq items={c.faq} />
        </section>

        <section className="final dark section-pad">
          <div>
            <h2 data-reveal>Start with a clear picture.<span lang="hi">साफ़ जानकारी के साथ शुरुआत करें।</span></h2>
            <div className="final-buy"><span className="price">{price}</span><BuyButton size="lg" /></div>
            <EmailPromise />
          </div>
          <svg className="final-pump" data-reveal viewBox="-8 -4 136 184" aria-hidden="true"><Pump digits={String(c.price)} prefix="₹" /></svg>
        </section>
      </main>
      <Footer content={c} />
      <BuyBar />
    </BuyProvider>
  );
}
