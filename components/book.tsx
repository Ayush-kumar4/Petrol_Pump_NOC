"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion";
import { Pump } from "@/components/pump";

const BookWorld = dynamic(() => import("@/components/book-world"), { ssr: false });

/**
 * The guide beside a pump. Phones and tablets get a light CSS book that opens as you scroll.
 * Computers swap in the WebGL book when it is close to view.
 */
export function Book({ cover, title, pages, price }: { cover: string; title: string; pages: string[]; price: number }) {
  const host = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  const [computer, setComputer] = useState(false);
  const [ready, setReady] = useState(false);
  const { paused } = useMotion();
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setNearby(e.isIntersecting), { rootMargin: "240px" });
    observer.observe(host.current!);
    const media = matchMedia("(min-width: 1081px) and (hover: hover) and (pointer: fine)");
    const sync = () => setComputer(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
    };
  }, []);
  const world = nearby && computer;
  return (
    <div ref={host} className="book" data-scroll data-live={nearby || undefined} data-ready={(world && ready) || undefined} role="img" aria-label={`Cover of ${title}`}>
      <svg className="book-pump" viewBox="-8 -4 136 188" aria-hidden="true"><Pump digits={String(price)} prefix="₹" /></svg>
      <div className="paper-book" aria-hidden="true">
        <div className="paper-turn">
          <div className="paper-back" />
          <div className="paper-edge" />
          <div className="paper-page">
            <ol>{pages.slice(0, 7).map((x, i) => <li key={i}>{x}</li>)}</ol>
          </div>
          <div className="paper-cover"><img src={cover} width={900} height={1240} alt="" loading="lazy" /></div>
        </div>
      </div>
      {world && <BookWorld cover={cover} paused={paused} onReady={setReady} />}
    </div>
  );
}
