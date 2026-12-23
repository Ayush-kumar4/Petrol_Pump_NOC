"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Content, Item } from "@/lib/content";

type Row = { id: string; name: string; email: string; phone: string; title: string; amount: number; status: string; test: boolean; payment: string | null; link: string; date: string };
type Props = { initial: Content; pdf?: string; cover?: string; coverUrl: string; closed: string | null; test: boolean; orders: Row[] };
type TextKey = { [K in keyof Content]: Content[K] extends string ? K : never }[keyof Content];
type ListKey = "contents" | "audience" | "faq";

export function Editor({ initial, pdf, cover, coverUrl, closed, test, orders }: Props) {
  const router = useRouter();
  const [c, setC] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null);
  const set = <K extends keyof Content>(k: K, v: Content[K]) => setC((old) => ({ ...old, [k]: v }));

  const field = (k: TextKey, label: string, opts: { long?: boolean; help?: string; type?: string } = {}) => (
    <label className="field">
      {label}
      {opts.long
        ? <textarea className="input" value={c[k]} onChange={(e) => set(k, e.target.value)} />
        : <input className="input" type={opts.type ?? "text"} value={c[k]} onChange={(e) => set(k, e.target.value)} />}
      {opts.help && <small>{opts.help}</small>}
    </label>
  );
  const list = (k: ListKey, one: string) => {
    const change = (i: number, part: Partial<Item>) => set(k, c[k].map((x, n) => (n === i ? { ...x, ...part } : x)));
    return (
      <>
        {c[k].map((x, i) => (
          <div className="row" key={i}>
            <input className="input" aria-label={`${one} ${i + 1} title`} value={x.title} onChange={(e) => change(i, { title: e.target.value })} />
            <textarea className="input" aria-label={`${one} ${i + 1} text`} value={x.text} onChange={(e) => change(i, { text: e.target.value })} />
            <button type="button" className="icon" aria-label={`Remove ${one.toLowerCase()} ${i + 1}`} onClick={() => set(k, c[k].filter((_, n) => n !== i))}><X size={20} /></button>
          </div>
        ))}
        <div><Button variant="outline" size="sm" onClick={() => set(k, [...c[k], { title: "", text: "" }])}><Plus size={17} /> Add {one.toLowerCase()}</Button></div>
      </>
    );
  };

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const form = new FormData(el);
    form.set("content", JSON.stringify(c));
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/admin/settings", { method: "POST", body: form }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    if (res?.ok) {
      el.reset(); // clears the chosen files
      router.refresh();
    }
    setMessage(res?.ok ? { good: true, text: "Saved. Your page is updated." } : { good: false, text: body?.error ?? "Could not save. Please try again." });
  }
  async function signOut() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <>
      <div className="admin-top">
        <h1>Manage your page</h1>
        <div style={{ display: "flex", gap: 12 }}>
          <a className="button button-outline button-sm" href="/" target="_blank">View page</a>
          <Button variant="outline" size="sm" onClick={signOut}>Sign out</Button>
        </div>
      </div>
      <p className={`notice ${closed ? "" : "good"}`}>
        {closed ? `Visitors cannot buy yet. ${closed}` : test ? "Checkout is in test mode. No real money is charged." : "The guide is on sale."}
      </p>

      <form onSubmit={save}>
        <fieldset>
          <legend>Guide and price</legend>
          <div className="two">
            {field("productTitle", "Guide title")}
            {field("topic", "Topic", { help: "Shown above the headline and on the cover." })}
          </div>
          <div className="two">
            <label className="field">Replace the PDF
              <input className="input" type="file" name="pdf" accept="application/pdf" />
              <small>{pdf ? `Now using: ${pdf}` : "No PDF uploaded yet."} Past buyers keep the version they bought.</small>
            </label>
            <label className="field">Price in rupees
              <input className="input" type="number" min={1} max={100000} step={1} value={c.price || ""} onChange={(e) => set("price", Number(e.target.value))} />
            </label>
          </div>
          <div className="two">
            <label className="field">Cover image (optional)
              <input className="input" type="file" name="cover" accept="image/png,image/jpeg,image/webp" />
              <small>{cover ? `Now using: ${cover}` : "Now using an automatic cover made from the title and topic."}</small>
              {cover && <span className="check"><input type="checkbox" name="removeCover" value="1" /> Go back to the automatic cover</span>}
            </label>
            <img src={coverUrl} width={120} height={165} alt="Current cover" />
          </div>
          <div className="two">{field("language", "Language of the guide")}{field("buyLabel", "Button text")}</div>
          <label className="check">
            <input type="checkbox" checked={c.salesOpen} onChange={(e) => set("salesOpen", e.target.checked)} />
            <span>Allow real purchases. Turn this on only when the PDF is complete and checked.</span>
          </label>
        </fieldset>
        <fieldset>
          <legend>Top of the page</legend>
          {field("headline", "Headline")}
          {field("description", "Description", { long: true })}
        </fieldset>
        <fieldset><legend>What’s inside</legend>{list("contents", "Section")}</fieldset>
        <fieldset><legend>Who it’s for</legend>{list("audience", "Reader")}</fieldset>
        <fieldset>
          <legend>Founder</legend>
          <div className="two">{field("founderName", "Name")}{field("founderRole", "Role")}</div>
          {field("founderBio", "Text", { long: true })}
        </fieldset>
        <fieldset><legend>Questions</legend>{list("faq", "Question")}</fieldset>
        <fieldset>
          <legend>Contact and refunds</legend>
          <div className="two">{field("email", "Email", { type: "email" })}{field("phone", "Phone")}</div>
          {field("address", "Address", { long: true })}
          {field("refundPolicy", "Refund policy", { long: true })}
        </fieldset>
        <div className="save-bar">
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
          {message && <p className={`notice ${message.good ? "good" : "bad"}`} role="status">{message.text}</p>}
        </div>
      </form>

      <h2>Purchases</h2>
      {orders.length === 0 ? <p>No purchases yet.</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Buyer</th><th>Guide</th><th>Amount</th><th>Status</th><th>Buyer’s link</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.date}</td><td>{o.name}<br />{o.email}<br />{o.phone}</td><td>{o.title}</td><td>₹{o.amount}</td>
                  <td>{o.status === "paid" ? "Paid" : "Refunded"}{o.test && " (test)"}<br />{o.payment}</td>
                  <td><a href={o.link} target="_blank">Open</a></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
