import { Minus, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent, type MouseEvent } from 'react';
import { LIMITS } from '../lib/bac.ts';
import { fmtNumber } from '../lib/format.ts';
import { parseNumber } from '../lib/storage.ts';
import type { Drink, Preset } from '../lib/types.ts';
import { DrinkIcon } from './DrinkIcon.tsx';

type NewDrink = Omit<Drink, 'id' | 'quantity'>;

interface Props {
  drinks: Drink[];
  presets: Preset[];
  onAdd: (drink: NewDrink) => void;
  onQuantity: (id: string, delta: -1 | 1) => void;
  onRemove: (id: string) => void;
}

let splashId = 0;

export function DrinksCard({ drinks, presets, onAdd, onQuantity, onRemove }: Props) {
  const [volume, setVolume] = useState('');
  const [abv, setAbv] = useState('');
  const [error, setError] = useState<{ volume: boolean; abv: boolean } | null>(null);
  const [splashes, setSplashes] = useState<{ id: number; x: number; y: number }[]>([]);

  const add = (e: MouseEvent<HTMLButtonElement>, p: Preset) => {
    const { left, top, width } = e.currentTarget.getBoundingClientRect();
    setSplashes((prev) => [...prev, { id: ++splashId, x: left + width / 2, y: top }]);
    onAdd({ name: p.name, volumeML: p.volumeML, abv: p.abv });
  };

  const addCustom = (e: FormEvent) => {
    e.preventDefault();
    const v = parseNumber(volume, LIMITS.volume);
    const a = parseNumber(abv, LIMITS.abv);
    if (v === null || a === null) return setError({ volume: v === null, abv: a === null });
    onAdd({ name: `Pers. (${fmtNumber(v)}ml, ${fmtNumber(a)}%)`, volumeML: v, abv: a });
    setVolume('');
    setAbv('');
    setError(null);
  };

  const countOf = (p: Preset) =>
    drinks.find((d) => d.name === p.name && d.volumeML === p.volumeML && d.abv === p.abv)?.quantity;

  return (
    <section aria-labelledby="bevuto" className="card space-y-6 bg-lilac">
      <h2 id="bevuto" className="card-title">
        Quanto ho bevuto?
      </h2>

      {splashes.map((s) => (
        <span
          key={s.id}
          className="splash"
          style={{ left: s.x, top: s.y }}
          onAnimationEnd={() => setSplashes((prev) => prev.filter((x) => x.id !== s.id))}
          aria-hidden
        >
          💦
        </span>
      ))}

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {presets.map((p) => {
          const count = countOf(p);
          return (
            <button
              key={p.id}
              type="button"
              onClick={(e) => add(e, p)}
              className="btn relative min-h-16 justify-start! gap-3 bg-white p-2.5! text-left! normal-case"
            >
              <span className="rounded-lg border-2 border-black bg-sun p-1.5">
                <DrinkIcon name={p.iconName} className="size-6" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm leading-tight font-bold break-words uppercase">{p.name}</span>
                <span className="mt-0.5 block text-xs text-neutral-700">
                  {fmtNumber(p.volumeML)} ml, {fmtNumber(p.abv)}%
                </span>
              </span>
              {count && (
                <span
                  key={count}
                  className="absolute -top-3 -right-2 min-w-8 animate-pop rounded-full border-3 border-black bg-pink px-1.5 text-center text-sm font-bold"
                >
                  {count}
                  <span className="sr-only"> già inseriti</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      <form onSubmit={addCustom} noValidate className="border-t-4 border-black pt-5">
        <fieldset>
          <legend className="float-left mb-3 w-full text-base font-bold">Altro? Scrivilo tu</legend>
          <div className="clear-both grid grid-cols-[1fr_1fr_auto] items-end gap-3">
            <label className="text-sm font-bold">
              Volume (ml)
              <input
                id="custom-volume"
                type="number"
                inputMode="decimal"
                step="any"
                placeholder="330"
                value={volume}
                aria-invalid={error?.volume ?? false}
                aria-describedby={error ? 'custom-error' : undefined}
                onChange={(e) => setVolume(e.target.value)}
                className="field mt-1"
              />
            </label>
            <label className="text-sm font-bold">
              Gradi (%)
              <input
                id="custom-abv"
                type="number"
                inputMode="decimal"
                step="any"
                placeholder="5"
                value={abv}
                aria-invalid={error?.abv ?? false}
                aria-describedby={error ? 'custom-error' : undefined}
                onChange={(e) => setAbv(e.target.value)}
                className="field mt-1"
              />
            </label>
            <button type="submit" className="btn bg-black px-3! text-white" aria-label="Aggiungi drink">
              <Plus className="size-6" aria-hidden />
            </button>
          </div>
        </fieldset>
        {error && (
          <p id="custom-error" role="alert" className="mt-3 rounded border-2 border-black bg-white px-3 py-2 text-sm font-bold">
            {error.volume && `Il volume va da ${LIMITS.volume.min} a ${LIMITS.volume.max} ml. `}
            {error.abv && `I gradi vanno da 0,1 a ${LIMITS.abv.max}%.`}
          </p>
        )}
      </form>

      <div>
        <h3 className="text-base font-bold">Bevande inserite</h3>
        {drinks.length === 0 ? (
          <p className="mt-3 rounded-xl border-4 border-dashed border-black bg-white/50 px-4 py-6 text-center font-bold">
            Ancora niente. Bravo, o bugiardo.
          </p>
        ) : (
          <ul className="mt-3 space-y-3">
            {drinks.map((d) => (
              <li
                key={d.id}
                className="flex animate-pop items-center gap-2 rounded-lg border-4 border-black bg-white p-2 pl-3 shadow-hard"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold uppercase">{d.name}</p>
                  <p className="text-xs text-neutral-700">
                    {fmtNumber(d.volumeML)} ml, {fmtNumber(d.abv)}%
                  </p>
                </div>
                <div className="flex items-center rounded-md border-2 border-black">
                  <button
                    type="button"
                    aria-label={`Togli un ${d.name}`}
                    onClick={() => onQuantity(d.id, -1)}
                    className="grid size-10 place-items-center active:bg-neutral-200"
                  >
                    <Minus className="size-4" aria-hidden />
                  </button>
                  <output className="min-w-6 text-center font-bold tabular-nums">{d.quantity}</output>
                  <button
                    type="button"
                    aria-label={`Aggiungi un ${d.name}`}
                    disabled={d.quantity >= LIMITS.quantity.max}
                    onClick={() => onQuantity(d.id, 1)}
                    className="grid size-10 place-items-center active:bg-neutral-200 disabled:opacity-30"
                  >
                    <Plus className="size-4" aria-hidden />
                  </button>
                </div>
                <button
                  type="button"
                  aria-label={`Elimina ${d.name}`}
                  onClick={() => onRemove(d.id)}
                  className="grid size-10 place-items-center rounded-md border-2 border-black bg-red-400 active:bg-red-500"
                >
                  <Trash2 className="size-4" aria-hidden />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
