"use client";
import Link from "next/link";
import { useState } from "react";
import { Menu } from "lucide-react";
import { BuyButton } from "@/components/buy";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const nav = [
  ["The guide", "गाइड", "/#guide"],
  ["What’s inside", "क्या मिलेगा", "/#inside"],
  ["About", "परिचय", "/#about"],
  ["Questions", "सवाल", "/#questions"],
];
export function Header({ plain = false }: { plain?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <Link href="/" aria-label="Petrolpumpnoc.in, home">
        <img className="logo" src="/assets/company-logo-light.webp" width={859} height={200} alt="Petrolpumpnoc" />
      </Link>
      {!plain && (
        <>
          <nav className="desktop-nav" aria-label="Main navigation">
            {nav.map(([name, hindi, url]) => <a key={url} href={url}>{name}<span lang="hi">{hindi}</span></a>)}
          </nav>
          <BuyButton size="sm" className="header-cta" />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="unstyled" className="menu-toggle" aria-label="Open menu" />}>
              <Menu />
            </SheetTrigger>
            <SheetContent>
              <SheetTitle>Menu</SheetTitle>
              <nav aria-label="Mobile navigation">
                {nav.map(([name, hindi, url]) => <a key={url} href={url} onClick={() => setOpen(false)}>{name}<span lang="hi">{hindi}</span></a>)}
              </nav>
            </SheetContent>
          </Sheet>
        </>
      )}
    </header>
  );
}
