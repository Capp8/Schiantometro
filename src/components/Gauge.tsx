import { clamp } from '../lib/bac.ts';

const MAX = 2.5;
const R = 118;
const BANDS = [
  { from: 0, to: 0.5, color: '#a3e635' },
  { from: 0.5, to: 0.8, color: '#facc15' },
  { from: 0.8, to: 1.5, color: '#fb923c' },
  { from: 1.5, to: MAX, color: '#dc2626' },
];

const angle = (bac: number) => Math.PI * (1 - clamp(bac, 0, MAX) / MAX);
const point = (bac: number, r: number) => {
  const a = angle(bac);
  return `${(160 + r * Math.cos(a)).toFixed(1)} ${(152 - r * Math.sin(a)).toFixed(1)}`;
};
const arc = (from: number, to: number) => `M${point(from, R)}A${R} ${R} 0 0 1 ${point(to, R)}`;

/** Tachimetro del BAC. Il valore è scritto anche in chiaro accanto. */
export function Gauge({ bac }: { bac: number }) {
  return (
    <svg viewBox="0 0 320 176" className="block w-full" aria-hidden>
      <path d={arc(0, MAX)} fill="none" stroke="#000" strokeWidth="38" />
      {BANDS.map((b) => (
        <path key={b.from} d={arc(b.from, b.to)} fill="none" stroke={b.color} strokeWidth="30" />
      ))}
      {[0, 0.5, 0.8, 1.5, MAX].map((t) => (
        <path key={t} d={`M${point(t, R - 19)}L${point(t, R + 19)}`} stroke="#000" strokeWidth="4" />
      ))}
      <g className="max-sm:hidden" fontSize="15" fontWeight="700" textAnchor="middle" dominantBaseline="middle">
        {[0.5, 0.8, 1.5].map((t) => {
          const [x, y] = point(t, R - 42).split(' ');
          return (
            <text key={t} x={x} y={y}>
              {String(t).replace('.', ',')}
            </text>
          );
        })}
      </g>
      <g
        className="needle"
        style={{ transformOrigin: '160px 152px', transform: `rotate(${(clamp(bac, 0, MAX * 1.03) / MAX) * 180}deg)` }}
      >
        <path d="M172 145 L56 152 L172 159 Z" stroke="#000" strokeWidth="3" strokeLinejoin="round" />
      </g>
      <circle cx="160" cy="152" r="15" />
      <circle cx="160" cy="152" r="5" fill="#ff90e8" />
    </svg>
  );
}
