"use client";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ACCEPT, EMAIL_LIMIT, fileSize, MB } from "@/lib/files";
import type { Content, Item } from "@/lib/content";

type Row = { id: string; name: string; email: string; phone: string; title: string; amount: number; status: string; test: boolean; payment: string | null; method: string | null; emailStatus: string; emailError: string | null; link: string; date: string };
type Props = { initial: Content; files: { id: string; name: string; size: number }[]; cover?: string; coverUrl: string; closed: string | null; test: boolean; emails: boolean; orders: Row[] };
type TextKey = { [K in keyof Content]: Content[K] extends string ? K : never }[keyof Content];
type PairKey = { [K in keyof Content]: `${K}Hi` extends keyof Content ? K : never }[keyof Content];
type ListKey = "contents" | "audience" | "faq";

export function Editor({ initial, files, cover, coverUrl, closed, test, emails, orders }: Props) {
  const router = useRouter();
  const [c, setC] = useState(initial);
  const [removed, setRemoved] = useState<string[]>([]);
  const [chosen, setChosen] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ good: boolean; text: string } | null>(null);
  const [sending, setSending] = useState("");
  const [mailError, setMailError] = useState("");
  const set = <K extends keyof Content>(k: K, v: Content[K]) => setC((old) => ({ ...old, [k]: v }));

  const field = (k: TextKey, label: string, opts: { long?: boolean; help?: string; type?: string; hindi?: boolean } = {}) => (
    <label className="field">
      {label}
      {opts.long
        ? <textarea className="input" lang={opts.hindi ? "hi" : undefined} value={c[k]} onChange={(e) => set(k, e.target.value)} />
        : <input className="input" type={opts.type ?? "text"} lang={opts.hindi ? "hi" : undefined} value={c[k]} onChange={(e) => set(k, e.target.value)} />}
      {opts.help && <small>{opts.help}</small>}
    </label>
  );
  /** The English and Hindi versions of one text, next to each other. */
  const pair = (k: TextKey & PairKey, label: string, opts: { long?: boolean; help?: string } = {}) => (
    <div className="two">{field(k, label, opts)}{field(`${k}Hi`, `${label} in Hindi`, { long: opts.long, hindi: true })}</div>
  );
  const list = (k: ListKey, one: string) => {
    const change = (i: number, part: Partial<Item>) => set(k, c[k].map((x, n) => (n === i ? { ...x, ...part } : x)));
    return (
      <>
        {c[k].map((x, i) => (
          <div className="row" key={i}>
            <input className="input" aria-label={`${one} ${i + 1} title`} value={x.title} onChange={(e) => change(i, { title: e.target.value })} />
            <input className="input" lang="hi" placeholder="Title in Hindi" aria-label={`${one} ${i + 1} title in Hindi`} value={x.titleHi} onChange={(e) => change(i, { titleHi: e.target.value })} />
            <button type="button" className="icon" aria-label={`Remove ${one.toLowerCase()} ${i + 1}`} onClick={() => set(k, c[k].filter((_, n) => n !== i))}><X size={20} /></button>
            <textarea className="input" aria-label={`${one} ${i + 1} text`} value={x.text} onChange={(e) => change(i, { text: e.target.value })} />
            <textarea className="input" lang="hi" placeholder="Text in Hindi" aria-label={`${one} ${i + 1} text in Hindi`} value={x.textHi} onChange={(e) => change(i, { textHi: e.target.value })} />
          </div>
        ))}
        <div><Button variant="outline" size="sm" onClick={() => set(k, [...c[k], { title: "", text: "", titleHi: "", textHi: "" }])}><Plus size={17} /> Add {one.toLowerCase()}</Button></div>
      </>
    );
  };

  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const form = new FormData(el);
    form.set("content", JSON.stringify(c));
    removed.forEach((id) => form.append("remove", id));
    setBusy(true);
    setMessage(null);
    const res = await fetch("/api/admin/settings", { method: "POST", body: form }).catch(() => null);
    const body = await res?.json().catch(() => null);
    setBusy(false);
    if (res?.ok) {
      el.reset(); // clears the chosen files
      setChosen([]);
      setRemoved([]);
      router.refresh();
    }
    setMessage(res?.ok ? { good: true, text: "Saved. Your page is updated." } : { good: false, text: body?.error ?? "Could not save. Please try again." });
  }
  async function resend(id: string) {
    setSending(id);
    setMailError("");
    const res = await fetch("/api/admin/resend", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => null);
    if (!res?.ok) setMailError((await res?.json().catch(() => null))?.error ?? "The email was not sent.");
    setSending("");
    router.refresh();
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

      {!emails && <p className="notice" style={{ marginTop: 12 }}>Email is not connected, so buyers do not get their files by email yet. They get the download page only. To connect it, run connect-razorpay-and-email.bat and restart the site.</p>}

      <p style={{ marginTop: 18 }}>The page shows English and Hindi together. If you change a text, change both. A Hindi box left empty shows English only.</p>

      <form onSubmit={save}>
        <fieldset>
          <legend>Guide and price</legend>
          <div className="field">Files the buyer gets
            {files.length === 0 && <small>No files uploaded yet.</small>}
            {files.length > 0 && (
              <ul className="file-list">
                {files.map((f) => {
                  const off = removed.includes(f.id);
                  return (
                    <li key={f.id}>
                      <span className={off ? "off" : undefined}>{f.name}<small>{fileSize(f.size)}{off && ", removed when you save"}</small></span>
                      <button type="button" className="link" aria-label={`${off ? "Keep" : "Remove"} ${f.name}`} onClick={() => setRemoved(off ? removed.filter((x) => x !== f.id) : [...removed, f.id])}>{off ? "Keep" : "Remove"}</button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
          <label className="field">Add files
            <input className="input" type="file" name="files" multiple accept={ACCEPT} onChange={(e) => setChosen([...(e.target.files ?? [])])} />
            {chosen.length > 0 && <small>Ready to upload when you save: {chosen.map((f) => `${f.name} (${fileSize(f.size)})`).join(", ")}</small>}
            <small>Choose one or more PDF, Excel, CSV, Word, PowerPoint, text, JPG, PNG or ZIP files, up to {EMAIL_LIMIT / MB} MB each. Buyers see these file names. Past buyers keep the files they bought.</small>
          </label>
          {pair("productTitle", "Guide title")}
          {pair("topic", "Topic", { help: "Shown above the headline. The English topic is also on the cover." })}
          <div className="two">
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
          {pair("language", "Language of the guide")}
          {pair("buyLabel", "Button text")}
          <label className="check">
            <input type="checkbox" checked={c.salesOpen} onChange={(e) => set("salesOpen", e.target.checked)} />
            <span>Allow real purchases. Turn this on only when the files are complete and checked.</span>
          </label>
        </fieldset>
        <fieldset>
          <legend>Top of the page</legend>
          {pair("headline", "Headline")}
          {pair("description", "Description", { long: true })}
        </fieldset>
        <fieldset><legend>What’s inside</legend>{list("contents", "Section")}</fieldset>
        <fieldset><legend>Who it’s for</legend>{list("audience", "Reader")}</fieldset>
        <fieldset>
          <legend>Founder</legend>
          {field("founderName", "Name")}
          {pair("founderRole", "Role")}
          {pair("founderBio", "Text", { long: true })}
        </fieldset>
        <fieldset><legend>Questions</legend>{list("faq", "Question")}</fieldset>
        <fieldset>
          <legend>Contact and refunds</legend>
          <div className="two">{field("email", "Email", { type: "email" })}{field("phone", "Phone")}</div>
          {field("address", "Address", { long: true })}
          <div className="two">{field("facebook", "Facebook link")}{field("instagram", "Instagram link")}</div>
          {pair("refundPolicy", "Refund policy", { long: true })}
        </fieldset>
        <div className="save-bar">
          <Button type="submit" disabled={busy}>{busy ? "Saving…" : "Save changes"}</Button>
          {message && <p className={`notice ${message.good ? "good" : "bad"}`} role="status">{message.text}</p>}
        </div>
      </form>

      <div className="admin-top" id="buyers">
        <h2>Buyers</h2>
        {orders.length > 0 && <a className="button button-outline button-sm" href="/api/admin/buyers" download>Download as spreadsheet</a>}
      </div>
      {mailError && <p className="notice bad" role="alert">{mailError}</p>}
      {orders.length === 0 ? <p>No purchases yet.</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Buyer</th><th>Guide</th><th>Amount</th><th>Payment</th><th>Email with files</th><th>Buyer’s page</th></tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td>{o.date}</td><td>{o.name}<br />{o.email}<br />{o.phone}</td><td>{o.title}</td><td>₹{o.amount}</td>
                  <td>{o.status === "paid" ? "Paid" : "Refunded"}{o.test && " (test)"}<br />{o.payment}{o.method && <><br />{o.method.toUpperCase()}</>}</td>
                  <td>
                    {o.emailStatus === "sent" ? "Sent" : o.emailStatus === "failed" ? `Failed: ${o.emailError}` : "Waiting"}
                    {emails && o.status === "paid" && <><br /><button type="button" className="link" disabled={!!sending} onClick={() => resend(o.id)}>{sending === o.id ? "Sending…" : o.emailStatus === "sent" ? "Send again" : "Send now"}</button></>}
                  </td>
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
