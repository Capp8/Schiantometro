import { clamp } from '../lib/bac.ts';

const CRASH_AT = 2;
const WALL_X = 548;

/** Vista laterale, circa 130 × 75. */
export function Panda({ color, crashed = false }: { color: string; crashed?: boolean }) {
  return (
    <g stroke="#000" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
      <path
        d={
          crashed
            ? 'M4 60V30L22 4h52l16 24 20 4-8 9 12 7-10 12z'
            : 'M4 60V30L20 4h54l20 24 28 6q6 2 6 8v18z'
        }
        fill={color}
      />
      <path d="M16 28L27 11h18v17zM52 11h18l12 17H52z" fill="#e0f2fe" />
      {crashed && <path d="M56 13l8 8-5 3 9 4" fill="none" strokeWidth="2.5" />}
      <path d="M48 30v28M54 38h7" fill="none" strokeWidth="3" />
      {!crashed && <path d="M120 40h8v8h-8z" fill="#facc15" strokeWidth="3" />}
      <path d="M4 40h7v8H4z" fill="#dc2626" strokeWidth="3" />
      <circle cx="28" cy="62" r="13" fill="#000" />
      <circle cx="28" cy="62" r="4" fill="#fff" stroke="none" />
      <circle cx={crashed ? 92 : 102} cy="62" r="13" fill="#000" />
      <circle cx={crashed ? 92 : 102} cy="62" r="4" fill="#fff" stroke="none" />
    </g>
  );
}

/** La pandina si avvicina al muro man mano che il BAC sale; da 2 g/l ci finisce dentro. */
export function CrashScene({ bac }: { bac: number }) {
  const crashed = bac > CRASH_AT;
  const x = crashed ? WALL_X - 128 : 18 + clamp(bac / CRASH_AT, 0, 1) * 360;
  const tilt = crashed ? -5 : bac > 0.5 ? -clamp((bac - 0.5) * 2.5, 0, 3) : 0;

  return (
    <svg viewBox="0 0 640 132" className="block w-full" aria-hidden preserveAspectRatio="xMidYMax slice">
      <rect width="640" height="132" fill="#bae6fd" />
      <path d="M0 96V74q60-26 130-6t150-8 160 6 200-4v34z" fill="#86efac" stroke="#000" strokeWidth="4" />
      <rect y="94" width="640" height="40" fill="#27272a" stroke="#000" strokeWidth="4" />
      <path d="M8 118H640" stroke="#fff" strokeWidth="5" strokeDasharray="34 22" />

      <g stroke="#000" strokeWidth="4">
        <rect x={WALL_X} y="22" width="100" height="88" fill="#f87171" />
        <path
          d="M548 44h92M548 66h92M548 88h92M578 22v22M612 22v22M562 44v22M596 44v22M628 44v22M578 66v22M612 66v22M562 88v22M596 88v22M628 88v22"
          strokeWidth="3"
        />
      </g>
      {crashed && (
        <path
          d="M548 30l10 14-7 9 13 12-11 8 9 13-13 15"
          fill="none"
          stroke="#000"
          strokeWidth="5"
          strokeLinejoin="round"
        />
      )}

      <g className="car" style={{ transform: `translate(${x}px, 38px)` }}>
        <g transform={`rotate(${tilt} 30 70)`}>
          <Panda color="#ff90e8" crashed={crashed} />
        </g>
      </g>

      {crashed && (
        <g>
          <path
            d="M545 52l14-16-3 19 19-5-14 14 20 7-21 4 9 17-17-10-6 18-5-19-17 9 10-16-20-4 20-6-13-14 19 5z"
            fill="#facc15"
            stroke="#000"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          {[0, 1, 2].map((i) => (
            <circle
              key={i}
              className="smoke"
              style={{ animationDelay: `${i * 0.7}s` }}
              cx={512 + i * 12}
              cy={46 - i * 4}
              r={9 + i * 2}
              fill="#e5e7eb"
              stroke="#000"
              strokeWidth="3"
            />
          ))}
        </g>
      )}
    </svg>
  );
}
