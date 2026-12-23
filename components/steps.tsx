import { Duo } from "@/components/duo";

const sheets: Record<string, string> = { PDF: "#c8452f", Excel: "#1f7a46", CSV: "#1f7a46", Word: "#2459a6", PowerPoint: "#c4622d", Image: "#7a4fa3", ZIP: "#7d6a2c" };
/** A small paper sheet with the kind of file on its tab. */
function Sheet({ kind, x, y, turn }: { kind: string; x: number; y: number; turn: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path d="M0 6a6 6 0 0 1 6-6h48l20 20v72a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" fill="#fff" stroke="#b9cdd5" strokeWidth="1.5" />
      <path d="M54 0v14a6 6 0 0 0 6 6h14z" fill="#d5e1e6" />
      <path d="M12 32h50M12 42h50M12 52h32" stroke="#c3d3da" strokeWidth="4" strokeLinecap="round" />
      <rect x="-5" y="64" width="62" height="22" rx="4" fill={sheets[kind] ?? "#4b6172"} />
      <text x="26" y="80" textAnchor="middle" fill="#fff" fontSize={kind.length > 6 ? 10 : 14} fontWeight="700">{kind}</text>
    </g>
  );
}
function Phone({ price }: { price: string }) {
  return (
    <svg viewBox="0 0 240 170" aria-hidden="true">
      <rect x="70" y="6" width="100" height="184" rx="16" fill="#071a2e" />
      <rect x="77" y="14" width="86" height="176" rx="10" fill="#fff" />
      <rect x="77" y="14" width="86" height="34" rx="10" fill="#0b7f8a" />
      <text x="120" y="80" textAnchor="middle" fill="#0b1f33" fontSize="25" fontWeight="700">{price}</text>
      <g className="tick">
        <circle cx="120" cy="120" r="24" fill="#7cc36a" />
        <path d="M109 120l8 8 15-16" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />
      </g>
    </svg>
  );
}
function Inbox({ kinds }: { kinds: string[] }) {
  return (
    <svg viewBox="0 0 240 170" aria-hidden="true">
      <path d="M44 74l76-50 76 50v92H44z" fill="#b98a35" />
      <g className="letters">
        {kinds.slice(0, 2).map((k, i, all) => <Sheet key={k} kind={k} x={all.length === 1 ? 83 : 62 + i * 50} y={26 + i * 4} turn={all.length === 1 ? 0 : i ? 6 : -6} />)}
      </g>
      <path d="M44 74l76 54 76-54v96H44z" fill="#e0ad4f" />
      <path d="M44 170l62-52M196 170l-62-52" stroke="#b98a35" strokeWidth="2.5" />
    </svg>
  );
}
function Open({ kinds }: { kinds: string[] }) {
  const shown = kinds.slice(0, 3);
  return (
    <svg viewBox="0 0 240 170" aria-hidden="true">
      <g className="fan">
        {shown.map((k, i) => <Sheet key={k} kind={k} x={83 + (i - (shown.length - 1) / 2) * 62} y={34 + Math.abs(i - (shown.length - 1) / 2) * 12} turn={(i - (shown.length - 1) / 2) * 9} />)}
      </g>
    </svg>
  );
}

export function Steps({ price, kinds }: { price: string; kinds: string[] }) {
  const steps = [
    { art: <Phone price={price} />, en: ["Pay once", `Pay ${price} securely online through Razorpay.`], hi: ["एक बार भुगतान करें", `Razorpay से ${price} का सुरक्षित ऑनलाइन भुगतान करें।`] },
    { art: <Inbox kinds={kinds} />, en: ["Check your email", "All your files are sent to your email automatically."], hi: ["अपना ईमेल देखें", "सभी फ़ाइलें अपने आप आपके ईमेल पर आ जाएँगी।"] },
    { art: <Open kinds={kinds} />, en: ["Open and start", "Read on your phone or computer, or print it."], hi: ["खोलें और शुरू करें", "मोबाइल या कंप्यूटर पर पढ़ें, या प्रिंट करें।"] },
  ];
  return (
    <section className="steps section-pad" id="how">
      <Duo as="h2" data-reveal en="Pay, and the files come to you" hi="भुगतान करें, फ़ाइलें आपके पास आएँगी" />
      <ol>
        {steps.map((s) => (
          <li key={s.en[0]} data-reveal>
            {s.art}
            <h3>{s.en[0]}<span lang="hi">{s.hi[0]}</span></h3>
            <p>{s.en[1]}</p>
            <p lang="hi">{s.hi[1]}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
