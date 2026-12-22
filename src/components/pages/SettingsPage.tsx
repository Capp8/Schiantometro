import clsx from 'clsx';
import { Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { LIMITS } from '../../lib/bac.ts';
import { fmtNumber } from '../../lib/format.ts';
import type { AppState } from '../../lib/session.ts';
import { newId, parseNumber } from '../../lib/storage.ts';
import type { IconName, Preset, Sex } from '../../lib/types.ts';
import { DrinkIcon, ICON_LABELS } from '../DrinkIcon.tsx';

interface Props {
  state: AppState;
  onProfile: (patch: Partial<Pick<AppState, 'sex' | 'weight' | 'zeroTolerance'>>) => void;
  onPresets: (presets: Preset[]) => void;
}

export function SettingsPage({ state, onProfile, onPresets }: Props) {
  return (
    <div className="space-y-6">
      <Profile state={state} onProfile={onProfile} />
      <Presets presets={state.presets} onPresets={onPresets} />
    </div>
  );
}

function Profile({ state, onProfile }: Pick<Props, 'state' | 'onProfile'>) {
  const [weight, setWeight] = useState(state.profileSet ? String(state.weight) : '');
  const parsed = parseNumber(weight.replace(',', '.'), LIMITS.weight);
  const invalid = weight !== '' && parsed === null;

  return (
    <section className="box space-y-5">
      <fieldset>
        <legend className="mb-2 font-bold">Sesso biologico</legend>
        <div className="grid grid-cols-2 overflow-hidden rounded-lg border-4 border-black font-bold">
          {(['M', 'F'] as Sex[]).map((v) => (
            <label
              key={v}
              className={clsx(
                'grid min-h-12 cursor-pointer place-items-center has-focus-visible:outline-3 has-focus-visible:-outline-offset-6 has-focus-visible:outline-blue-700',
                v === 'F' && 'border-l-4 border-black',
                state.sex === v ? 'bg-sun' : 'bg-white',
              )}
            >
              <input type="radio" name="sex" className="sr-only" checked={state.sex === v} onChange={() => onProfile({ sex: v })} />
              {v === 'M' ? 'Uomo' : 'Donna'}
            </label>
          ))}
        </div>
        <p className="mt-2 text-sm text-neutral-700">Serve solo a stimare quanta acqua c'è nel corpo.</p>
      </fieldset>

      <div>
        <label htmlFor="peso" className="font-bold">
          Peso (kg)
        </label>
        <input
          id="peso"
          type="text"
          inputMode="decimal"
          autoComplete="off"
          placeholder="Es. 75"
          value={weight}
          aria-invalid={invalid}
          aria-describedby="peso-nota"
          onChange={(e) => {
            setWeight(e.target.value);
            const n = parseNumber(e.target.value.replace(',', '.'), LIMITS.weight);
            if (n !== null) onProfile({ weight: n });
          }}
          onBlur={() => parsed === null && state.profileSet && setWeight(String(state.weight))}
          className="field mt-2"
        />
        <p id="peso-nota" className="mt-2 text-sm text-neutral-700">
          {invalid
            ? `Da ${LIMITS.weight.min} a ${LIMITS.weight.max} kg. Finché non è valido uso ${fmtNumber(state.weight)} kg.`
            : 'Resta solo su questo dispositivo.'}
        </p>
      </div>

      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={state.zeroTolerance}
          onChange={(e) => onProfile({ zeroTolerance: e.target.checked })}
          className="mt-0.5 size-6 shrink-0 accent-black"
        />
        <span>
          <span className="block font-bold">Per me il limite è zero</span>
          <span className="text-sm text-neutral-700">
            Meno di 21 anni, patente B da meno di 3 anni o guida per lavoro.
          </span>
        </span>
      </label>
    </section>
  );
}

function Presets({ presets, onPresets }: { presets: Preset[]; onPresets: (p: Preset[]) => void }) {
  const [name, setName] = useState('');
  const [volume, setVolume] = useState('');
  const [abv, setAbv] = useState('');
  const [icon, setIcon] = useState<IconName>('cocktail');
  const [error, setError] = useState<string | null>(null);

  const add = (e: FormEvent) => {
    e.preventDefault();
    const v = parseNumber(volume, LIMITS.volume);
    const a = parseNumber(abv, LIMITS.abv);
    if (!name.trim()) return setError('Dagli un nome.');
    if (v === null) return setError(`Il volume va da ${LIMITS.volume.min} a ${LIMITS.volume.max} ml.`);
    if (a === null) return setError(`I gradi vanno da 0,1 a ${LIMITS.abv.max}%.`);
    onPresets([...presets, { id: newId(), name: name.trim(), volumeML: v, abv: a, iconName: icon }]);
    setName('');
    setVolume('');
    setAbv('');
    setError(null);
  };

  return (
    <section className="box space-y-4">
      <h3 className="font-display text-xl uppercase">Tasti rapidi</h3>
      <ul className="divide-y-2 divide-black border-y-2 border-black">
        {presets.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-2">
            <DrinkIcon name={p.iconName} className="size-5 shrink-0" />
            <span className="min-w-0 flex-1 text-sm break-words">
              <strong>{p.name}</strong>, {fmtNumber(p.volumeML)} ml, {fmtNumber(p.abv)}%
            </span>
            <button
              type="button"
              aria-label={`Rimuovi ${p.name}`}
              disabled={presets.length === 1}
              title={presets.length === 1 ? 'Ne serve almeno uno' : undefined}
              onClick={() => onPresets(presets.filter((x) => x.id !== p.id))}
              className="grid size-10 shrink-0 place-items-center rounded-md border-2 border-black bg-red-400 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={add} noValidate className="space-y-3">
        <label className="block text-sm font-bold">
          Nome
          <input value={name} maxLength={40} placeholder="Es. Gin Tonic" onChange={(e) => setName(e.target.value)} className="field mt-1" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-bold">
            Volume (ml)
            <input type="number" inputMode="decimal" step="any" value={volume} placeholder="200" onChange={(e) => setVolume(e.target.value)} className="field mt-1" />
          </label>
          <label className="text-sm font-bold">
            Gradi (%)
            <input type="number" inputMode="decimal" step="any" value={abv} placeholder="12" onChange={(e) => setAbv(e.target.value)} className="field mt-1" />
          </label>
        </div>
        <fieldset className="flex items-center justify-between gap-3">
          <legend className="float-left text-sm font-bold">Icona</legend>
          <div className="flex gap-2">
            {(Object.keys(ICON_LABELS) as IconName[]).map((i) => (
              <label
                key={i}
                title={ICON_LABELS[i]}
                className={clsx(
                  'grid size-11 cursor-pointer place-items-center rounded-lg border-2 border-black has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blue-700',
                  icon === i ? 'bg-pink' : 'bg-white',
                )}
              >
                <input type="radio" name="icon" className="sr-only" checked={icon === i} onChange={() => setIcon(i)} aria-label={ICON_LABELS[i]} />
                <DrinkIcon name={i} className="size-5" />
              </label>
            ))}
          </div>
        </fieldset>
        {error && (
          <p role="alert" className="rounded border-2 border-black bg-red-200 px-3 py-2 text-sm font-bold">
            {error}
          </p>
        )}
        <button type="submit" className="btn w-full bg-lime">
          <Plus className="size-5" aria-hidden /> Aggiungi tasto
        </button>
      </form>
    </section>
  );
}
