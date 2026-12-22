import { DEFAULT_PRESETS } from '../data/presets.ts';
import { TAXI_CITIES } from '../data/taxi.ts';
import { clamp, computeBac, LIMITS, riskOf, type BacResult } from './bac.ts';
import { newId, parseDrinks, parseHistory, parseNumber, parsePresets, read, readJSON, write } from './storage.ts';
import type { Drink, PastSession, Preset, Sex, Stomach } from './types.ts';

export interface AppState {
  /** false finché l'utente non ha inserito il proprio peso: si sta usando un valore d'esempio. */
  profileSet: boolean;
  weight: number;
  sex: Sex;
  /** Neopatentati, under 21 e conducenti professionali: limite a zero. */
  zeroTolerance: boolean;
  stomach: Stomach;
  duration: number;
  /** Ore dall'ultimo drink al momento `anchor`; da lì in poi scorre da solo. */
  sinceLast: number;
  anchor: number;
  drinks: Drink[];
  presets: Preset[];
  history: PastSession[];
  taxiCity: string | null;
}

const HOUR = 3_600_000;
/** Un drink aggiunto dopo questa pausa conta come bevuto adesso, non dimenticato prima. */
const NEW_ROUND_AFTER = 0.25;

export function loadState(now: number): AppState {
  const weight = parseNumber(read('weight'), LIMITS.weight);
  const anchor = parseNumber(read('anchor'), { min: 0, max: now });
  const presets = parsePresets(readJSON('presets'));
  // Le versioni precedenti salvavano l'intero oggetto città, telefono compreso:
  // si tiene solo il nome e il numero si prende sempre dall'elenco dell'app.
  const city = readJSON('taxiCity') as { name?: unknown } | null;
  return {
    profileSet: weight !== null,
    weight: weight ?? 75,
    sex: read('sex') === 'F' ? 'F' : 'M',
    zeroTolerance: read('zeroTolerance') === '1',
    stomach: read('stomach') === 'full' ? 'full' : 'empty',
    duration: parseNumber(read('duration'), LIMITS.duration) ?? 2,
    sinceLast: parseNumber(read('sinceLast'), LIMITS.sinceLast) ?? 0,
    anchor: anchor ?? now,
    drinks: parseDrinks(readJSON('drinks')),
    presets: presets.length ? presets : DEFAULT_PRESETS,
    history: parseHistory(readJSON('history')),
    taxiCity: TAXI_CITIES.find((c) => c.name === city?.name)?.name ?? null,
  };
}

export function saveState(s: AppState): void {
  if (s.profileSet) write('weight', String(s.weight));
  write('sex', s.sex);
  write('zeroTolerance', s.zeroTolerance ? '1' : null);
  write('stomach', s.stomach);
  write('duration', String(s.duration));
  write('sinceLast', String(s.sinceLast));
  write('anchor', String(s.anchor));
  write('drinks', JSON.stringify(s.drinks));
  write('presets', JSON.stringify(s.presets));
  write('history', JSON.stringify(s.history));
  write('taxiCity', s.taxiCity && JSON.stringify({ name: s.taxiCity }));
}

/** Ore dall'ultimo drink, compreso il tempo passato da quando è stato inserito. */
export function liveSinceLast(s: AppState, now: number): number {
  if (s.drinks.length === 0) return s.sinceLast;
  return s.sinceLast + Math.max(0, now - s.anchor) / HOUR;
}

export function stateBac(s: AppState, now: number): BacResult {
  return computeBac({ ...s, sinceLast: liveSinceLast(s, now) });
}

export function setSinceLast(s: AppState, value: number, now: number): AppState {
  return { ...s, sinceLast: clamp(value, LIMITS.sinceLast.min, LIMITS.sinceLast.max), anchor: now };
}

export function setDuration(s: AppState, value: number): AppState {
  return { ...s, duration: clamp(value, LIMITS.duration.min, LIMITS.duration.max) };
}

/** `newRound` è true se la pausa ha fatto ripartire il tempo dall'ultimo drink. */
export function addDrink(
  s: AppState,
  drink: Omit<Drink, 'id' | 'quantity'>,
  now: number,
): { state: AppState; newRound: boolean } {
  const same = (d: Drink) => d.name === drink.name && d.volumeML === drink.volumeML && d.abv === drink.abv;
  const drinks = s.drinks.some(same)
    ? s.drinks.map((d) => (same(d) ? { ...d, quantity: Math.min(LIMITS.quantity.max, d.quantity + 1) } : d))
    : [...s.drinks, { id: newId(), ...drink, quantity: 1 }];

  if (s.drinks.length === 0) return { state: { ...s, drinks, anchor: now }, newRound: false };

  const elapsed = (now - s.anchor) / HOUR;
  if (elapsed < NEW_ROUND_AFTER) return { state: { ...s, drinks }, newRound: false };
  const duration = Math.min(LIMITS.duration.max, s.duration + liveSinceLast(s, now));
  return { state: { ...s, drinks, duration, sinceLast: 0, anchor: now }, newRound: true };
}

export function changeQuantity(s: AppState, id: string, delta: -1 | 1, now: number) {
  const target = s.drinks.find((d) => d.id === id);
  if (!target) return { state: s, newRound: false };
  if (delta === 1) return addDrink(s, { name: target.name, volumeML: target.volumeML, abv: target.abv }, now);
  const drinks = s.drinks.flatMap((d) =>
    d.id !== id ? [d] : d.quantity > 1 ? [{ ...d, quantity: d.quantity - 1 }] : [],
  );
  return { state: { ...s, drinks }, newRound: false };
}

/** Archivia la bevuta corrente (se c'è) e riparte da zero. */
export function startNewSession(s: AppState, now: number): AppState {
  let history = s.history;
  if (s.drinks.length > 0) {
    const { peakBac } = stateBac(s, now);
    const lastRound = new Date(s.anchor);
    const entry: PastSession = {
      id: newId(),
      date: lastRound.toLocaleString('it-IT', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      drinks: s.drinks.map(({ name, volumeML, abv, quantity }) => ({ name, volumeML, abv, quantity })),
      peakBac,
      riskPeak: riskOf(peakBac),
    };
    history = [entry, ...history];
  }
  return { ...s, history, drinks: [], duration: 2, sinceLast: 0, stomach: 'empty', anchor: now };
}
