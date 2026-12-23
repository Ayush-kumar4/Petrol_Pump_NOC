"use client";
import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";
import { Duo } from "@/components/duo";
import { useMotion } from "@/components/motion";
import type { Content } from "@/lib/content";

const dial = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return `tel:+${digits.length === 10 ? "91" : ""}${digits}`;
};

export function Footer({ content: c }: { content: Content }) {
  const { paused, toggle } = useMotion();
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <img className="logo" src="/assets/company-logo-light.webp" width={859} height={200} alt="Petrolpumpnoc" loading="lazy" />
        <nav aria-label="Policies">
          <Link href="/privacy">Privacy <span lang="hi">प्राइवेसी</span></Link>
          <Link href="/terms">Terms <span lang="hi">शर्तें</span></Link>
          <Link href="/refunds">Refunds <span lang="hi">रिफ़ंड</span></Link>
          <Link href="/contact">Contact <span lang="hi">संपर्क</span></Link>
          <button type="button" onClick={toggle} aria-pressed={paused}>{paused ? <>Resume motion <span lang="hi">एनिमेशन चलाएँ</span></> : <>Pause motion <span lang="hi">एनिमेशन रोकें</span></>}</button>
        </nav>
      </div>
      <address className="footer-contact">
        {c.phone && <a href={dial(c.phone)}><Phone size={18} aria-hidden="true" />{c.phone}</a>}
        {c.email && <a href={`mailto:${c.email}`}><Mail size={18} aria-hidden="true" />{c.email}</a>}
        {c.facebook && (
          <a href={c.facebook} target="_blank" rel="noopener noreferrer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M14 22v-8.2h2.8l.5-3.4H14V8.2c0-1 .4-1.8 1.9-1.8h1.5V3.4C17 3.3 16 3.2 15 3.2c-2.9 0-4.7 1.7-4.7 4.7v2.5H7.2v3.4h3.1V22z" /></svg>
            Facebook
          </a>
        )}
        {c.instagram && (
          <a href={c.instagram} target="_blank" rel="noopener noreferrer">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></svg>
            Instagram
          </a>
        )}
        {c.address && <span><MapPin size={18} aria-hidden="true" />{c.address}</span>}
      </address>
      <Duo className="disclaimer" en="Petrolpumpnoc.in is an independent private consultancy. It is not affiliated with any government authority or oil company, and it does not issue NOCs or decide dealership allotments. The guide is general information, not legal advice. The petrol pump scene at the top of this page is an AI-generated illustration."
        hi="Petrolpumpnoc.in एक स्वतंत्र निजी कंसल्टेंसी है। इसका किसी सरकारी विभाग या तेल कंपनी से संबंध नहीं है। यह NOC जारी नहीं करती और डीलरशिप का फ़ैसला नहीं करती। गाइड सामान्य जानकारी है, कानूनी सलाह नहीं। पेज के ऊपर दिखाया गया पेट्रोल पंप AI से बना चित्र है।" />
    </footer>
  );
}
