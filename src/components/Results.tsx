import { CarTaxiFront, Gavel, Moon, ShieldCheck, TriangleAlert } from 'lucide-react';
import type { CSSProperties } from 'react';
import { useTween } from '../hooks/useTween.ts';
import { clamp, LEGAL_LIMIT, legalStatus, riskLevel, riskOf, type BacResult } from '../lib/bac.ts';
import { fmtBac, fmtClock, fmtHours, fmtRisk } from '../lib/format.ts';
import { CrashScene } from './CrashScene.tsx';
import { Gauge } from './Gauge.tsx';

interface Props {
  result: BacResult;
  now: number;
  zeroTolerance: boolean;
  hasDrinks: boolean;
}

export function Results({ result, now, zeroTolerance, hasDrinks }: Props) {
  const { bac, worstBac, hoursToZero, hoursToLimit } = result;
  const shown = useTween(bac);
  const level = riskLevel(bac);
  const legal = legalStatus(bac, zeroTolerance);
  const maybeOver = legal.ok && worstBac > LEGAL_LIMIT;
  const LegalIcon = legal.ok ? ShieldCheck : Gavel;

  const sway: CSSProperties | undefined =
    bac > 0.3
      ? ({ '--sway': `${clamp((bac - 0.3) * 0.9, 0.2, 2)}deg`, '--sway-n': clamp((bac - 0.3) / 2, 0, 1) } as CSSProperties)
      : undefined;

  return (
    <section
      aria-labelledby="risultato"
      className="overflow-hidden rounded-xl border-4 border-black shadow-hard-lg transition-colors duration-500"
      style={{ backgroundColor: level.bg, color: level.ink }}
    >
      <h2 id="risultato" className="sr-only">
        Il tuo risultato
      </h2>

      <div className={sway && 'sway'} style={sway}>
        <div className="grid grid-cols-2 gap-3 p-4 sm:gap-6 sm:p-7">
          <div className="flex flex-col justify-center rounded-xl border-4 border-black bg-white p-2 pb-3 text-center text-black sm:p-4">
            <Gauge bac={bac} />
            <p className="mt-2 font-display text-5xl leading-none sm:text-7xl">{fmtBac(shown)}</p>
            <p className="mt-1 text-sm font-bold">g/l nel sangue</p>
          </div>

          <div className="flex h-full flex-col justify-between gap-3">
            <div className="flex flex-col items-start gap-2 sm:gap-3">
              <p
                key={level.label}
                className="sticker rotate-1 animate-pop rounded-lg border-4 bg-black px-3 py-1 font-display text-2xl leading-tight text-white uppercase sm:text-4xl"
              >
                {level.label}
              </p>
              <p className="sticker -rotate-1 rounded border-2 bg-white px-2 py-1 text-sm text-black sm:text-base">
                {level.phrase}
              </p>
            </div>
            <div>
              <p className="font-display text-5xl leading-none sm:text-7xl">{fmtRisk(riskOf(shown))}</p>
              <p className="mt-1 text-sm leading-tight font-bold sm:text-base">rischio di schianto rispetto a sobrio</p>
            </div>
          </div>
        </div>
      </div>

      <div className="border-y-4 border-black">
        <CrashScene bac={bac} />
      </div>

      <div className="space-y-4 bg-white p-4 text-black sm:p-6">
        {hasDrinks ? (
          <>
            {bac > 0 && (
              <dl className={`grid gap-x-3 ${hoursToLimit > 0 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {hoursToLimit > 0 && (
                  <Fact label="Sotto 0,5 g/l" value={fmtClock(now, hoursToLimit)} note={`tra ${fmtHours(hoursToLimit)}`} />
                )}
                <Fact label="A zero" value={fmtClock(now, hoursToZero)} note={`tra ${fmtHours(hoursToZero)}`} />
                <Fact label="Nel caso peggiore" value={`${fmtBac(worstBac)} g/l`} note="se smaltisci piano" />
              </dl>
            )}
            <p className="flex items-start gap-3 text-base leading-snug font-bold">
              <LegalIcon className="mt-0.5 size-6 shrink-0" aria-hidden />
              <span>
                <strong className="uppercase">{legal.title}.</strong> {legal.detail}
              </span>
            </p>
            {maybeOver && (
              <p className="flex items-start gap-3 rounded-lg border-2 border-black bg-sun p-3 text-sm leading-snug font-bold">
                <TriangleAlert className="size-5 shrink-0" aria-hidden />
                La stima dice che sei sotto il limite, ma con un metabolismo più lento potresti averlo già superato.
              </p>
            )}
            {bac > 0 && (
              <a href="#taxi" className="btn w-full bg-black text-white shadow-[4px_4px_0_0_#facc15]!">
                <CarTaxiFront className="size-6 shrink-0" aria-hidden /> Non guidare, chiama un taxi
              </a>
            )}
          </>
        ) : (
          <p className="flex items-center gap-3 text-base leading-snug font-bold">
            <Moon className="size-6 shrink-0" aria-hidden />
            Serata tranquilla. Aggiungi quello che hai bevuto e guarda dove va la Panda.
          </p>
        )}
      </div>
    </section>
  );
}

function Fact({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div>
      <dt className="text-sm leading-tight">{label}</dt>
      <dd>
        <span className="block text-xl leading-tight font-bold">{value}</span>
        <span className="block text-sm leading-tight text-neutral-700">{note}</span>
      </dd>
    </div>
  );
}
