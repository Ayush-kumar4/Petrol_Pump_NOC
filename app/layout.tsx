import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { MotionProvider } from "@/components/motion";
import { getContent, revision } from "@/lib/store";
import "./globals.css";

const body = localFont({ src: "./fonts/Figtree.ttf", variable: "--font-body", display: "swap" });
const display = localFont({ src: "./fonts/Marcellus.ttf", variable: "--font-display", display: "swap" });
const hindi = localFont({
  src: [{ path: "./fonts/Mukta.woff2", weight: "400" }, { path: "./fonts/Mukta-SemiBold.woff2", weight: "600" }],
  variable: "--font-hindi", display: "swap", preload: false,
});
const hindiDisplay = localFont({ src: "./fonts/YatraOne.woff2", variable: "--font-hindi-display", display: "swap" });
export const dynamic = "force-dynamic";
export const viewport: Viewport = { themeColor: "#071a2e" };

export async function generateMetadata(): Promise<Metadata> {
  const [c, version] = await Promise.all([getContent(), revision()]);
  const title = `${c.productTitle} | Petrolpumpnoc.in`;
  return {
    title: { default: title, template: "%s | Petrolpumpnoc.in" },
    description: c.description,
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
    icons: { icon: "/assets/icon.png" },
    openGraph: { title, description: c.description, type: "website", locale: "en_IN", images: [`/assets/share.jpg?v=${version}`] },
  };
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${hindi.variable} ${hindiDisplay.variable}`}>
      <body>
        <MotionProvider>
          <a className="skip-link" href="#content">Skip to content</a>
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
