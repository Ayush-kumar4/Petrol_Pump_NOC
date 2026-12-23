/** An unbranded petrol pump, 124 x 180, drawn as an SVG group. The display rolls to `digits`. */
export function Pump({ digits, prefix, hose = true }: { digits: string; prefix?: string; hose?: boolean }) {
  const shown = digits.slice(-5);
  const step = Math.min(13, 58 / (shown.length + (prefix ? 1 : 0)));
  const left = 42 - (step * (shown.length + (prefix ? 1 : 0))) / 2 + step / 2;
  const x = (i: number) => left + (i + (prefix ? 1 : 0)) * step;
  return (
    <g className="pump">
      <rect x="-6" y="170" width="96" height="10" rx="2" fill="#8fa6b2" />
      <rect x="0" y="0" width="84" height="170" rx="9" fill="#e9f1f3" />
      <path d="M66 0h9a9 9 0 0 1 9 9v152a9 9 0 0 1-9 9h-9z" fill="#c3d3da" />
      <path d="M0 24V9a9 9 0 0 1 9-9h66a9 9 0 0 1 9 9v15z" fill="#0b7f8a" />
      <rect className="pump-lamp" x="10" y="9" width="64" height="6" rx="3" fill="#a9f3ee" />
      <rect x="9" y="34" width="66" height="34" rx="4" fill="#04111f" />
      <svg x="9" y="38" width="66" height="26" viewBox="9 38 66 26" overflow="hidden">
        <g className="pump-digits" fill="#f3c56b" fontSize="21" fontWeight="700" textAnchor="middle">
          {prefix && <text x={left} y="58">{prefix}</text>}
          {[...shown].map((d, i) => (
            <g key={i} className="roll" style={{ "--d": Number(d), "--i": i } as React.CSSProperties}>
              {Array.from({ length: 10 }, (_, n) => <text key={n} x={x(i)} y={58 + n * 30}>{n}</text>)}
            </g>
          ))}
        </g>
      </svg>
      <g fill="#9db3be">
        {[0, 1, 2].map((n) => <rect key={n} x={14 + n * 20} y="78" width="15" height="9" rx="2" />)}
      </g>
      <path d="M0 104h84v14H0z" fill="#7cc36a" />
      <path d="M0 118h84v5H0z" fill="#0c2a45" />
      <rect x="84" y="50" width="9" height="42" rx="2" fill="#0c2a45" />
      {hose && (
        <g className="hose">
          <path d="M84 30h10c18 0 22 16 22 40v62c0 22-20 22-20 2V92" fill="none" stroke="#3d6078" strokeWidth="6" strokeLinecap="round" />
          <path className="flow" d="M84 30h10c18 0 22 16 22 40v62c0 22-20 22-20 2V92" fill="none" stroke="#e0ad4f" strokeWidth="2" strokeLinecap="round" strokeDasharray="7 13" />
          <path d="M91 94V66c0-5 3-8 8-8h9v8h-7v28z" fill="#e0ad4f" />
        </g>
      )}
    </g>
  );
}
