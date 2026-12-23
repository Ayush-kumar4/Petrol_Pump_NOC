"use client";
import { useEffect, useRef, useState } from "react";
import { Pump } from "@/components/pump";

function Wheel({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#050d15" />
      <g className="wheel">
        <circle r={r * 0.6} fill="#a9bbc4" />
        {[0, 60, 120].map((a) => <rect key={a} x={-r * 0.56} y={-r * 0.09} width={r * 1.12} height={r * 0.18} fill="#3c5262" transform={`rotate(${a})`} />)}
        <circle r={r * 0.17} fill="#0c2a45" />
      </g>
    </g>
  );
}

function Car() {
  return (
    <g className="car">
      <ellipse cx="122" cy="100" rx="122" ry="7" fill="#020a12" opacity=".55" />
      <path d="M238 62l250-16v62z" fill="url(#beam)" />
      <path d="M6 88c-5-14-4-34 8-40l30-6C62 18 78 8 104 7h34c24 0 40 14 58 35l30 7c14 4 16 22 13 39z" fill="#e0ad4f" />
      <path d="M6 88c-2-6-3-12-3-18h238c0 6-1 12-2 18z" fill="#b98a35" />
      <path d="M58 42c12-16 24-24 44-25h8v25zM118 17h20c18 0 30 10 43 25h-63z" fill="#0d2f4b" />
      <path d="M74 42l18-23 9-2-19 25z" fill="#fff" opacity=".16" />
      <path d="M114 44v40M178 48l-6 34" stroke="#8f6a26" strokeWidth="1.6" fill="none" />
      <rect x="124" y="51" width="14" height="3.4" rx="1.7" fill="#8f6a26" />
      <rect x="27" y="50" width="12" height="11" rx="2.5" fill="#8f6a26" />
      <path d="M222 53l12 3c4 2 5 6 5 10h-12z" fill="#fff6d9" />
      <path d="M7 52h7v12H4c0-5 1-9 3-12z" fill="#e2543f" />
      <Wheel x={58} y={86} r={20} />
      <Wheel x={190} y={86} r={20} />
    </g>
  );
}

function Tanker() {
  return (
    <g className="tanker">
      <ellipse cx="210" cy="146" rx="212" ry="8" fill="#020a12" opacity=".55" />
      <path d="M418 96l250-14v68z" fill="url(#beam)" />
      <rect x="8" y="112" width="400" height="14" fill="#16344c" />
      <rect x="6" y="22" width="296" height="90" rx="42" fill="url(#tank)" />
      <path d="M8 62h292v11H8z" fill="#7cc36a" />
      <path d="M8 73h292v5H8z" fill="#0b7f8a" />
      <path d="M80 24v86M154 22v90M228 24v86" stroke="#7f97a4" strokeWidth="2" />
      {[60, 138, 216].map((x) => <rect key={x} x={x} y="13" width="34" height="11" rx="3" fill="#9db3be" />)}
      <path d="M320 126V42c0-8 5-13 13-13h42c8 0 13 4 16 11l16 38c3 6 5 12 5 18v30z" fill="#12567a" />
      <path d="M346 42h28c5 0 8 2 10 7l12 29h-50z" fill="#bfe3ea" />
      <path d="M404 92h8v14h-8z" fill="#fff6d9" />
      <Wheel x={52} y={128} r={20} />
      <Wheel x={100} y={128} r={20} />
      <Wheel x={258} y={128} r={20} />
      <Wheel x={366} y={128} r={20} />
    </g>
  );
}

/** A small looping scene: a car pulls in, fills up and leaves, then a tanker passes. */
export function Forecourt() {
  const host = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(([e]) => setLive(e.isIntersecting));
    observer.observe(host.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={host} className="forecourt" data-live={live || undefined} aria-hidden="true">
      <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#071a2e" /><stop offset=".62" stopColor="#12456a" /><stop offset="1" stopColor="#d39a5a" />
          </linearGradient>
          <linearGradient id="cone" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#8ff0ea" stopOpacity=".42" /><stop offset="1" stopColor="#8ff0ea" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="beam"><stop offset="0" stopColor="#fff1c4" stopOpacity=".5" /><stop offset="1" stopColor="#fff1c4" stopOpacity="0" /></linearGradient>
          <linearGradient id="tank" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" /><stop offset=".55" stopColor="#d5e1e6" /><stop offset="1" stopColor="#8ea5b1" />
          </linearGradient>
        </defs>
        <rect width="1200" height="350" fill="url(#sky)" />
        <g className="stars" fill="#dff3f7">
          {[[70, 96], [180, 142], [292, 88], [905, 104], [1010, 150], [1118, 92], [236, 190], [960, 200]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.7" />)}
        </g>
        <path d="M0 338v-46h46v-30h38v42h52v-66h34v50h60v-26h44v52h60v-34h70v34h400v-48h44v30h62v-64h36v52h70v-30h48v44h76v-22h60v62z" fill="#0a2740" />
        <g className="windows" fill="#f3c56b">
          {[[56, 276], [68, 290], [146, 254], [156, 272], [246, 292], [830, 298], [938, 262], [950, 282], [1040, 292], [1160, 304]].map(([x, y]) => <rect key={x} x={x} y={y} width="5" height="7" />)}
        </g>
        <rect y="336" width="1200" height="104" fill="#0d2233" />
        <path d="M0 336h1200v4H0z" fill="#35566a" />
        <path className="lane" d="M-60 430h1320" stroke="#8fa6b2" strokeWidth="4" strokeDasharray="46 34" />

        <g className="cones"><path d="M400 152h120l70 190H330zM680 152h120l70 190H610z" fill="url(#cone)" /></g>
        <path d="M374 150h16v190h-16zM810 150h16v190h-16z" fill="#b9cad2" />
        <path d="M330 104h540v40H330z" fill="#e9f1f3" />
        <path d="M330 122h540v9H330z" fill="#7cc36a" />
        <path className="canopy-light" d="M330 144h540v6H330z" fill="#6ff0ea" />
        <path d="M410 340h380v12H410z" fill="#6d8795" />
        <g className="pump-one" transform="translate(452 160)"><Pump digits="742" /></g>
        <g transform="translate(652 160)"><Pump digits="318" /></g>
        <g transform="translate(500 312)"><Car /></g>
        <g className="fill-hose">
          <path d="M546 212c30 8 28 150 0 158-10 3-17 0-18-4" fill="none" stroke="#3d6078" strokeWidth="6" strokeLinecap="round" />
          <path className="flow" d="M546 212c30 8 28 150 0 158-10 3-17 0-18-4" fill="none" stroke="#f3c56b" strokeWidth="2.2" strokeDasharray="7 13" />
        </g>
        <g transform="translate(400 282)"><Tanker /></g>
      </svg>
    </div>
  );
}
