import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MotionProvider } from "@/components/motion";
import { getContent, revision } from "@/lib/store";
import "./globals.css";

const body = localFont({ src: "./fonts/Manrope.ttf", variable: "--font-body", display: "swap" });
export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#071a2e" };

export function generateMetadata(): Metadata {
  const c = getContent();
  const title = `${c.productTitle} | Petrolpumpnoc.in`;
  return {
    title: { default: title, template: "%s | Petrolpumpnoc.in" },
    description: c.description,
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    icons: { icon: "/assets/icon.png" },
    openGraph: { title, description: c.description, type: "website", locale: "en_IN", images: [`/assets/share.jpg?v=${revision()}`] },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={body.variable}>
      <body>
        <MotionProvider>
          <a className="skip-link" href="#content">Skip to content</a>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
