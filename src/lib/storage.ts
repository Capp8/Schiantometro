import { LIMITS } from './bac.ts';
import type { Drink, IconName, PastSession, Preset } from './types.ts';

/**
 * Tutto ciò che arriva da localStorage o da un backup è input non fidato:
 * un solo record malformato non deve poter mandare in bianco l'app.
 */
const PREFIX = 'schiantometro_';
const MAX_HISTORY = 1000;
const MAX_ITEMS = 50;

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function read(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null; // storage bloccato dal browser
  }
}

export function write(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(PREFIX + key);
    else localStorage.setItem(PREFIX + key, value);
  } catch {
    // storage pieno o bloccato: l'app continua in memoria
  }
}

export function readJSON(key: string): unknown {
  const raw = read(key);
  if (raw === null) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/** Cancella solo i dati dell'app: l'origine *.github.io è condivisa con altri progetti. */
export function clearAppData(): void {
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    // niente da cancellare
  }
}

type Rec = Record<string, unknown>;
const isRec = (v: unknown): v is Rec => typeof v === 'object' && v !== null && !Array.isArray(v);

export function parseNumber(v: unknown, { min, max }: { min: number; max: number }): number | null {
  if (typeof v !== 'number' && (typeof v !== 'string' || v.trim() === '')) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= min && n <= max ? n : null;
}

function parseText(v: unknown, max: number): string | null {
  if (typeof v !== 'string') return null;
  const clean = v.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max);
  return clean || null;
}

function parseDrinkBase(v: unknown): Omit<Drink, 'id'> | null {
  if (!isRec(v)) return null;
  const name = parseText(v.name, 60);
  const volumeML = parseNumber(v.volumeML, LIMITS.volume);
  const abv = parseNumber(v.abv, LIMITS.abv);
  const quantity = parseNumber(v.quantity, LIMITS.quantity);
  if (!name || volumeML === null || abv === null || quantity === null) return null;
  return { name, volumeML, abv, quantity: Math.round(quantity) };
}

const compact = <T>(list: (T | null)[]): T[] => list.filter((x): x is T => x !== null);

export function parseDrinks(v: unknown): Drink[] {
  if (!Array.isArray(v)) return [];
  return compact(
    v.slice(0, MAX_ITEMS).map((d) => {
      const base = parseDrinkBase(d);
      return base && { id: newId(), ...base };
    }),
  );
}

const ICONS: IconName[] = ['beer', 'wine', 'cocktail', 'shot'];

export function parsePresets(v: unknown): Preset[] {
  if (!Array.isArray(v)) return [];
  return compact(
    v.slice(0, MAX_ITEMS).map((p) => {
      if (!isRec(p)) return null;
      const base = parseDrinkBase({ ...p, quantity: 1 });
      if (!base) return null;
      const iconName = ICONS.find((i) => i === p.iconName) ?? 'cocktail';
      return { id: newId(), name: base.name, volumeML: base.volumeML, abv: base.abv, iconName };
    }),
  );
}

export function parseSession(v: unknown): PastSession | null {
  if (!isRec(v) || !Array.isArray(v.drinks)) return null;
  const id = parseText(v.id, 64);
  const date = parseText(v.date, 40);
  const peakBac = parseNumber(v.peakBac, { min: 0, max: 100 });
  if (!id || !date || peakBac === null) return null;
  return {
    id,
    date,
    drinks: compact(v.drinks.slice(0, MAX_ITEMS).map(parseDrinkBase)),
    peakBac,
    riskPeak: parseNumber(v.riskPeak, { min: 1, max: Number.MAX_VALUE }) ?? Math.exp(2.4 * peakBac),
  };
}

export function parseHistory(v: unknown): PastSession[] {
  return Array.isArray(v) ? mergeHistory(compact(v.map(parseSession)), []) : [];
}

/** Unisce due storici senza doppioni; a parità di id vince il primo elenco. */
export function mergeHistory(first: PastSession[], second: PastSession[]): PastSession[] {
  const byId = new Map<string, PastSession>();
  for (const s of [...first, ...second]) if (!byId.has(s.id)) byId.set(s.id, s);
  return [...byId.values()].slice(0, MAX_HISTORY);
}
