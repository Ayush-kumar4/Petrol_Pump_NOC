"use client";
import { createContext, useContext, useEffect, useState, type FormEvent } from "react";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";

type Product = { title: string; titleHi: string; price: string; label: string; labelHi: string; open: boolean; test: boolean; contact: string };
type RazorpayOptions = Record<string, unknown>;
declare global {
  interface Window {
    Razorpay?: new (o: RazorpayOptions) => { open(): void; on(e: string, f: (r: { error?: { description?: string } }) => void): void };
  }
}
const Context = createContext<{ show: () => void; product: Product } | null>(null);
const useBuy = () => useContext(Context)!;

const WRONG = "Something went wrong. Please try again.\nकुछ गड़बड़ हुई। कृपया फिर कोशिश करें।";

let script: Promise<void> | undefined;
function loadCheckout() {
  return (script ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => {
      script = undefined;
      s.remove();
      reject(new Error("The payment window could not load. Check your connection and try again.\nपेमेंट विंडो नहीं खुली। अपना इंटरनेट देखें और फिर कोशिश करें।"));
    };
    document.head.append(s);
  }));
}
async function post(url: string, data: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(body.error || WRONG);
  return body;
}

export function BuyProvider({ children, ...product }: Product & { children: React.ReactNode }) {
  const [shown, setShown] = useState(false);
  return (
    <Context.Provider value={{ show: () => setShown(true), product }}>
      {children}
      <Sheet open={shown} onOpenChange={setShown}>
        <SheetContent><Checkout close={() => setShown(false)} /></SheetContent>
      </Sheet>
    </Context.Provider>
  );
}

function Checkout({ close }: { close: () => void }) {
  const { product } = useBuy();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const buyer = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setBusy(true);
    setError("");
    try {
      const [order] = await Promise.all([post("/api/checkout", buyer), loadCheckout()]);
      const payment = new window.Razorpay!({
        key: order.keyId, order_id: order.orderId, amount: order.amount, currency: "INR",
        name: "Petrolpumpnoc.in", description: order.title,
        prefill: { name: buyer.name, email: buyer.email, contact: buyer.phone },
        theme: { color: "#12567a" },
        modal: { ondismiss: () => setBusy(false) },
        handler: async (r: unknown) => {
          setBusy(true);
          try {
            window.location.assign((await post("/api/checkout/verify", r)).url);
          } catch {
            setBusy(false);
            setError("Your payment went through, but we could not open your download. Please do not pay again. Contact us with your payment ID.\nआपका भुगतान हो गया है, पर डाउनलोड नहीं खुला। कृपया दोबारा भुगतान न करें। अपनी पेमेंट ID के साथ हमसे संपर्क करें।");
          }
        },
      });
      payment.on("payment.failed", (r) => setError(r.error?.description || "The payment did not go through. Please try again.\nभुगतान नहीं हुआ। कृपया फिर कोशिश करें।"));
      close();
      payment.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : WRONG);
      setBusy(false);
    }
  }

  return (
    <>
      <SheetTitle>{product.title}{product.titleHi && <span lang="hi">{product.titleHi}</span>}</SheetTitle>
      {product.open ? (
        <>
          <SheetDescription render={<div />}><EmailPromise /></SheetDescription>
          <form className="form" onSubmit={submit}>
            {product.test && <p className="notice">Test mode: no real money will be charged.<br /><span lang="hi">टेस्ट मोड: असली पैसे नहीं कटेंगे।</span></p>}
            <label className="field"><span>Name <span lang="hi">नाम</span></span><input className="input" name="name" autoComplete="name" required maxLength={100} /></label>
            <label className="field"><span>Email <span lang="hi">ईमेल</span></span><input className="input" name="email" type="email" autoComplete="email" required maxLength={200} /><small>Check the spelling. Your files go to this address.<br /><span lang="hi">स्पेलिंग जाँच लें। फ़ाइलें इसी पते पर आएँगी।</span></small></label>
            <label className="field"><span>Mobile number <span lang="hi">मोबाइल नंबर</span></span><input className="input" name="phone" type="tel" autoComplete="tel" inputMode="tel" required maxLength={16} /></label>
            <p className="total"><span>Total <span lang="hi">कुल</span></span><strong>{product.price}</strong></p>
            {error && <p className="notice bad" role="alert">{error}</p>}
            <Button type="submit" size="lg" disabled={busy}>{busy ? <>Please wait… <span lang="hi">रुकें…</span></> : <>Pay {product.price} <span lang="hi">भुगतान करें</span></>}</Button>
            <p className="small">Payment is handled by Razorpay. By paying, you agree to the <a href="/terms"><u>terms</u></a> and <a href="/privacy"><u>privacy policy</u></a>.<br /><span lang="hi">भुगतान Razorpay के ज़रिए होता है। भुगतान करके आप शर्तें और प्राइवेसी नीति मानते हैं।</span></p>
          </form>
        </>
      ) : (
        <SheetDescription>
          Online purchase opens soon.{product.contact ? ` To hear when it is ready, contact ${product.contact}.` : " Please check back shortly."}
          <br /><span lang="hi">ऑनलाइन खरीद जल्द शुरू होगी।{product.contact ? ` जानकारी के लिए संपर्क करें: ${product.contact}` : " कृपया थोड़े समय बाद देखें।"}</span>
        </SheetDescription>
      )}
    </>
  );
}

export function BuyButton({ size, className }: { size?: "sm" | "lg"; className?: string }) {
  const { show, product } = useBuy();
  return <Button size={size} className={className} onClick={show}>{product.label}{product.labelHi && <span lang="hi">{product.labelHi}</span>}</Button>;
}

export function EmailPromise() {
  return (
    <div className="promise">
      <Mail size={22} aria-hidden="true" />
      <div><p>Pay, and all your files are sent to your email automatically.</p><p lang="hi">भुगतान करें, सभी फ़ाइलें अपने आप आपके ईमेल पर आ जाएँगी।</p></div>
    </div>
  );
}

/** Phones only: keeps the price and button in reach once the hero has scrolled away. */
export function BuyBar() {
  const { product } = useBuy();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const hero = document.querySelector(".hero-buy");
    if (!hero) return;
    const seen = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    seen.observe(hero);
    return () => seen.disconnect();
  }, []);
  return (
    <div className="buy-bar" data-show={show || undefined}>
      <span className="price">{product.price}</span>
      <BuyButton size="sm" />
    </div>
  );
}
