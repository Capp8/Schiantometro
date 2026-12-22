import clsx from 'clsx';
import { useState } from 'react';
import { BETA, LEGAL_LIMIT, RISK_CAP_BAC, riskOf } from '../lib/bac.ts';
import { fmtBac, fmtClock, fmtHours, fmtNumber, fmtRisk } from '../lib/format.ts';
import { Chart } from './Chart.tsx';

type View = 'time' | 'risk';
const TABS: { id: View; label: string }[] = [
  { id: 'time', label: 'Quando mi passa' },
  { id: 'risk', label: 'Quanto rischio' },
];

export function ChartsCard({ bac, now }: { bac: number; now: number }) {
  const [chosen, setChosen] = useState<View | null>(null);
  const view = chosen ?? (bac > 0 ? 'time' : 'risk');

  return (
    <section aria-labelledby="grafici" className="card space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="grafici" className="card-title">
          La curva
        </h2>
        <div className="flex overflow-hidden rounded-lg border-4 border-black" role="group" aria-label="Scegli il grafico">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={view === tab.id}
              onClick={() => setChosen(tab.id)}
              className={clsx('min-h-11 px-3 text-sm font-bold', view === tab.id ? 'bg-black text-white' : 'bg-white')}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      {view === 'risk' ? <RiskChart bac={bac} /> : bac > 0 ? <TimeChart bac={bac} now={now} /> : <Nothing />}
    </section>
  );
}

function Nothing() {
  return (
    <p className="grid h-72 place-items-center rounded-lg border-4 border-dashed border-black bg-paper px-6 text-center font-bold">
      Sei a zero: non c'è niente da smaltire.
    </p>
  );
}

function RiskChart({ bac }: { bac: number }) {
  return (
    <>
      <Chart
        title="Rischio di incidente al variare del BAC"
        summary={`A 0,5 g/l il rischio è ${fmtRisk(riskOf(0.5))}, a 1 g/l ${fmtRisk(riskOf(1))}, a 2 g/l ${fmtRisk(riskOf(2))}. Il tuo ora è ${fmtRisk(riskOf(bac))}.`}
        f={riskOf}
        xMax={RISK_CAP_BAC}
        yDomain={[1, riskOf(RISK_CAP_BAC)]}
        log
        xTicks={[0, 0.5, 1, 1.5, 2, 2.5]}
        yTicks={[1, 3, 10, 30, 100, 400]}
        formatX={fmtNumber}
        formatY={(y) => `${y}x`}
        tooltip={(x, y) => ({ value: fmtRisk(y), label: `con ${fmtBac(x)} g/l` })}
        limitX={{ at: LEGAL_LIMIT, label: 'Limite 0,5 g/l' }}
        marker={bac > 0 ? { x: Math.min(bac, RISK_CAP_BAC), label: 'TU' } : undefined}
      />
      <p className="text-sm text-neutral-700">
        Quante volte è più probabile un incidente rispetto a chi guida sobrio. La scala verticale è logaritmica: ogni
        tacca vale circa il triplo della precedente.
      </p>
    </>
  );
}

function TimeChart({ bac, now }: { bac: number; now: number }) {
  const hoursToZero = bac / BETA;
  const xMax = Math.max(2, Math.ceil(hoursToZero));
  const step = Math.max(1, Math.ceil(xMax / 5));
  const top = Math.max(1, Math.ceil(bac * 1.15 * 2) / 2);
  const yStep = top <= 1 ? 0.25 : top <= 2.5 ? 0.5 : Math.ceil(top / 5);
  const ticks = (max: number, by: number, from = 0) =>
    Array.from({ length: Math.max(0, Math.floor((max - from) / by + 1e-9) + 1) }, (_, i) => from + i * by);
  // Tacche sulle ore intere dell'orologio (23:00, 00:00…), non a partire dal minuto attuale.
  const clock = new Date(now);
  const toFullHour = 1 - (clock.getMinutes() * 60 + clock.getSeconds()) / 3600;
  const hoursToLimit = Math.max(0, (bac - LEGAL_LIMIT) / BETA);

  return (
    <>
      <Chart
        title="Andamento previsto del BAC nelle prossime ore"
        summary={`Ora ${fmtBac(bac)} g/l. ${hoursToLimit > 0 ? `Sotto 0,5 g/l: ${fmtClock(now, hoursToLimit)}. ` : ''}A zero: ${fmtClock(now, hoursToZero)}.`}
        f={(h) => Math.max(0, bac - BETA * h)}
        xMax={xMax}
        yDomain={[0, top]}
        xTicks={ticks(xMax, step, toFullHour)}
        yTicks={ticks(top, yStep)}
        formatX={(h) => fmtClock(now, h).slice(-5)}
        formatY={(y) => y.toLocaleString('it-IT')}
        tooltip={(h, y) => ({ value: `${fmtBac(y)} g/l`, label: h < 0.02 ? 'adesso' : `${fmtClock(now, h)} (tra ${fmtHours(h)})` })}
        limitY={{ at: LEGAL_LIMIT, label: 'Limite 0,5 g/l' }}
        marker={{ x: 0, label: 'TU' }}
      />
      <p className="text-sm text-neutral-700">
        Se smetti adesso. Si smaltiscono circa 0,15 g/l all'ora: caffè, doccia fredda e corsetta non cambiano niente.
      </p>
    </>
  );
}
