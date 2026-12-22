import clsx from 'clsx';
import { Minus, Pencil, Plus, Utensils, UtensilsCrossed } from 'lucide-react';
import type { ReactNode } from 'react';
import { LIMITS } from '../lib/bac.ts';
import { fmtHours, fmtNumber } from '../lib/format.ts';
import type { AppState } from '../lib/session.ts';
import type { Stomach } from '../lib/types.ts';

interface Props {
  state: AppState;
  sinceLast: number;
  onStomach: (v: Stomach) => void;
  onDuration: (v: number) => void;
  onSinceLast: (v: number) => void;
  onProfile: () => void;
}

export function ContextCard({ state, sinceLast, onStomach, onDuration, onSinceLast, onProfile }: Props) {
  return (
    <section aria-labelledby="schifo" className="card space-y-6">
      <h2 id="schifo" className="card-title">
        Quanto ho fatto schifo?
      </h2>

      <button
        type="button"
        onClick={onProfile}
        className={clsx('btn w-full justify-between! text-left! normal-case', state.profileSet ? 'bg-paper' : 'bg-pink')}
      >
        <span>
          <span className="block text-base font-bold">
            {state.sex === 'M' ? 'Uomo' : 'Donna'}, {fmtNumber(state.weight)} kg
            {state.zeroTolerance && ', limite zero'}
          </span>
          <span className="block text-sm font-medium">
            {state.profileSet ? 'Tocca per modificare' : 'È un esempio: metti i tuoi dati o il calcolo è a caso'}
          </span>
        </span>
        <Pencil className="size-5 shrink-0" aria-hidden />
      </button>

      <fieldset>
        <legend className="mb-2 text-base font-bold">Hai magnato?</legend>
        <div className="grid grid-cols-2 overflow-hidden rounded-lg border-4 border-black font-bold shadow-hard">
          {(['empty', 'full'] as const).map((v) => {
            const Icon = v === 'full' ? Utensils : UtensilsCrossed;
            return (
              <label
                key={v}
                className={clsx(
                  'flex min-h-12 cursor-pointer items-center justify-center gap-2 transition-colors has-focus-visible:outline-3 has-focus-visible:-outline-offset-6 has-focus-visible:outline-blue-700',
                  v === 'full' && 'border-l-4 border-black',
                  state.stomach === v ? (v === 'full' ? 'bg-lime' : 'bg-red-400') : 'bg-white',
                )}
              >
                <input
                  type="radio"
                  name="stomach"
                  className="sr-only"
                  checked={state.stomach === v}
                  onChange={() => onStomach(v)}
                />
                <Icon className="size-5" aria-hidden /> {v === 'full' ? 'Sì' : 'No'}
              </label>
            );
          })}
        </div>
      </fieldset>

      <Stepper
        label="Per quanto hai bevuto?"
        hint="Una cena dura circa 2 ore. Il fegato lavora già dal primo drink."
        value={state.duration}
        max={LIMITS.duration.max}
        zero="Tutto d'un fiato"
        onChange={onDuration}
      />
      <Stepper
        label="Da quanto hai smesso?"
        hint={
          state.drinks.length > 0
            ? "Da qui il tempo scorre da solo: se riapri l'app più tardi trovi il valore aggiornato."
            : 'Se stai ancora bevendo lascia così.'
        }
        value={sinceLast}
        max={LIMITS.sinceLast.max}
        zero="Adesso"
        onChange={onSinceLast}
      />
    </section>
  );
}

const STEP = 0.5;

function Stepper(props: {
  label: string;
  hint: ReactNode;
  value: number;
  max: number;
  zero: string;
  onChange: (v: number) => void;
}) {
  const { label, value, max } = props;
  const minutes = Math.round(value * 60);
  // Il valore può essere 1h 47m: + e − portano alla mezz'ora successiva o precedente.
  const down = Math.max(0, (Math.ceil(minutes / 30) - 1) * STEP);
  const up = Math.min(max, (Math.floor(minutes / 30) + 1) * STEP);

  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-base font-bold">{label}</p>
      <div className="grid grid-cols-[3.5rem_1fr_3.5rem] rounded-lg border-4 border-black bg-white shadow-hard">
        <button
          type="button"
          aria-label="Mezz'ora in meno"
          disabled={minutes === 0}
          onClick={() => props.onChange(down)}
          className="grid min-h-12 cursor-pointer place-items-center border-r-4 border-black active:bg-sun disabled:text-neutral-400"
        >
          <Minus className="size-6" aria-hidden />
        </button>
        <output className="grid place-items-center px-2 text-center text-lg font-bold">
          {minutes === 0 ? props.zero : fmtHours(value)}
        </output>
        <button
          type="button"
          aria-label="Mezz'ora in più"
          disabled={value >= max}
          onClick={() => props.onChange(up)}
          className="grid min-h-12 cursor-pointer place-items-center border-l-4 border-black active:bg-sun disabled:text-neutral-400"
        >
          <Plus className="size-6" aria-hidden />
        </button>
      </div>
      <p className="mt-2.5 text-sm text-neutral-700">{props.hint}</p>
    </div>
  );
}
