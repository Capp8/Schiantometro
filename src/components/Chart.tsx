import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { clamp } from '../lib/bac.ts';

interface Props {
  title: string;
  /** Descrizione del grafico per chi non lo vede. */
  summary: string;
  f: (x: number) => number;
  xMax: number;
  yDomain: [number, number];
  log?: boolean;
  xTicks: number[];
  yTicks: number[];
  formatX: (x: number) => string;
  formatY: (y: number) => string;
  /** Etichette del fumetto: valore in evidenza, poi il contesto. */
  tooltip: (x: number, y: number) => { value: string; label: string };
  limitX?: { at: number; label: string };
  limitY?: { at: number; label: string };
  marker?: { x: number; label: string };
}

const HEIGHT = 280;
const M = { top: 28, right: 28, bottom: 34, left: 58 };
const SAMPLES = 100;

/** Grafico ad area in SVG con mirino e fumetto, da puntatore, dito e tastiera. */
export function Chart(props: Props) {
  const { f, xMax, yDomain, log, limitX, limitY, marker } = props;
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const gradient = useId();

  useEffect(() => {
    const el = box.current!;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const innerW = Math.max(0, width - M.left - M.right);
  const innerH = HEIGHT - M.top - M.bottom;
  const t = (v: number) => (log ? Math.log(v) : v);
  const [y0, y1] = yDomain.map(t);
  const px = (x: number) => M.left + (x / xMax) * innerW;
  const py = (y: number) => M.top + innerH * (1 - (clamp(t(y), y0, y1) - y0) / (y1 - y0));

  const line = Array.from({ length: SAMPLES + 1 }, (_, i) => {
    const x = (i / SAMPLES) * xMax;
    return `${px(x).toFixed(1)} ${py(f(x)).toFixed(1)}`;
  }).join('L');
  const bottom = M.top + innerH;

  const onPointer = (e: PointerEvent) => {
    const { left } = box.current!.getBoundingClientRect();
    setHover(clamp((e.clientX - left - M.left) / innerW, 0, 1) * xMax);
  };
  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setHover((h) => clamp((h ?? marker?.x ?? 0) + (step * xMax) / 25, 0, xMax));
  };

  const tip = hover === null ? null : props.tooltip(hover, f(hover));
  const text = { fontSize: 13, fontWeight: 700 } as const;

  return (
    <div
      ref={box}
      role="img"
      aria-label={`${props.title}. ${props.summary}`}
      tabIndex={0}
      className="relative touch-pan-y rounded-lg border-4 border-black bg-white"
      style={{ height: HEIGHT + 8 }}
      onPointerMove={onPointer}
      onPointerDown={onPointer}
      // Al dito che si alza il valore resta: si toglie toccando altrove (onBlur).
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHover(null)}
      onKeyDown={onKey}
      onBlur={() => setHover(null)}
    >
      {width > 0 && (
        <svg width={width} height={HEIGHT} className="block" aria-hidden>
          <defs>
            <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={bottom} y2={M.top}>
              <stop offset="0" stopColor="#a3e635" />
              <stop offset="0.35" stopColor="#facc15" />
              <stop offset="0.7" stopColor="#fb923c" />
              <stop offset="1" stopColor="#ef4444" />
            </linearGradient>
          </defs>

          {props.yTicks.map((y) => (
            <g key={y}>
              <path d={`M${M.left} ${py(y)}H${M.left + innerW}`} stroke="#d4d4d4" />
              <text {...text} x={M.left - 16} y={py(y)} textAnchor="end" dominantBaseline="middle">
                {props.formatY(y)}
              </text>
            </g>
          ))}
          {props.xTicks.map((x) => (
            <text key={x} {...text} x={px(x)} y={bottom + 21} textAnchor="middle">
              {props.formatX(x)}
            </text>
          ))}

          <path d={`M${line}L${px(xMax)} ${bottom}L${px(0)} ${bottom}Z`} fill={`url(#${gradient})`} />
          <path d={`M${M.left} ${bottom}H${M.left + innerW}`} stroke="#000" strokeWidth="3" />
          <path d={`M${line}`} fill="none" stroke="#000" strokeWidth="4" strokeLinejoin="round" />

          {limitX && (
            <g>
              <path d={`M${px(limitX.at)} ${M.top - 8}V${bottom}`} stroke="#000" strokeWidth="2" strokeDasharray="6 4" />
              <text {...text} x={px(limitX.at) + 6} y={M.top - 10}>
                {limitX.label}
              </text>
            </g>
          )}
          {limitY && (
            <g>
              <path d={`M${M.left} ${py(limitY.at)}H${M.left + innerW}`} stroke="#000" strokeWidth="2" strokeDasharray="6 4" />
              <text
                {...text}
                x={M.left + innerW}
                y={py(limitY.at) - 8}
                textAnchor="end"
                stroke="#fff"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {limitY.label}
              </text>
            </g>
          )}

          {marker && (
            <g transform={`translate(${px(marker.x)} ${py(f(marker.x))})`}>
              <circle r="9" fill="#ff90e8" stroke="#000" strokeWidth="4" />
              <text
                x={px(marker.x) > M.left + innerW * 0.8 ? -15 : 15}
                y="-10"
                textAnchor={px(marker.x) > M.left + innerW * 0.8 ? 'end' : 'start'}
                fontSize="16"
                fontWeight="700"
                stroke="#fff"
                strokeWidth="4"
                paintOrder="stroke"
              >
                {marker.label}
              </text>
            </g>
          )}

          {hover !== null && (
            <g>
              <path d={`M${px(hover)} ${M.top}V${bottom}`} stroke="#000" strokeWidth="1.5" />
              <circle cx={px(hover)} cy={py(f(hover))} r="6" fill="#fff" stroke="#000" strokeWidth="3" />
            </g>
          )}
        </svg>
      )}
      {tip && hover !== null && (
        <div
          className="pointer-events-none absolute top-2 rounded border-2 border-black bg-black px-3 py-1.5 text-white"
          style={px(hover) > width / 2 ? { right: width - px(hover) + 12 } : { left: px(hover) + 12 }}
        >
          <p className="text-lg leading-tight font-bold whitespace-nowrap">{tip.value}</p>
          <p className="text-sm whitespace-nowrap">{tip.label}</p>
        </div>
      )}
    </div>
  );
}
