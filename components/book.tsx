"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion";

const BookWorld = dynamic(() => import("@/components/book-world"), { ssr: false });

/** Shows the flat cover first, then swaps in the 3D book when it is close to view. */
export function Book({ cover, title }: { cover: string; title: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);
  const [ready, setReady] = useState(false);
  const { paused } = useMotion();
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setNearby(e.isIntersecting), { rootMargin: "240px" });
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={host} className="book" data-scroll data-ready={(nearby && ready) || undefined} role="img" aria-label={`Cover of ${title}`}>
      <div className="book-flat"><img src={cover} width={900} height={1240} alt="" loading="lazy" /></div>
      {nearby && <BookWorld cover={cover} paused={paused} onReady={setReady} />}
    </div>
  );
}
