"use client";
import Link from "next/link";
import { useMotion } from "@/components/motion";
import type { Content } from "@/lib/content";

export function Footer({ content: c }: { content: Content }) {
  const { paused, toggle } = useMotion();
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <img className="logo" src="/assets/company-logo-light.webp" width={859} height={200} alt="Petrolpumpnoc" loading="lazy" />
        <nav aria-label="Policies">
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/refunds">Refunds</Link>
          <Link href="/contact">Contact</Link>
          <button type="button" onClick={toggle} aria-pressed={paused}>{paused ? "Resume motion" : "Pause motion"}</button>
        </nav>
      </div>
      <p className="disclaimer">
        Petrolpumpnoc.in is an independent private consultancy. It is not affiliated with any government authority or oil company, and it does not issue NOCs or decide dealership allotments. The guide is general information, not legal advice. The petrol pump scene at the top of this page is an AI-generated illustration.
      </p>
    </footer>
  );
}
