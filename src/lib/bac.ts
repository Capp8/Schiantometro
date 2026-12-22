import type { Drink, Sex, Stomach } from './types.ts';

/** Limiti accettati dagli input: fuori da qui il calcolo non ha senso. */
export const LIMITS = {
  weight: { min: 30, max: 250 },
  volume: { min: 1, max: 5000 },
  abv: { min: 0.1, max: 100 },
  quantity: { min: 1, max: 99 },
  duration: { min: 0, max: 24 },
  sinceLast: { min: 0, max: 48 },
} as const;

export const LEGAL_LIMIT = 0.5;
export const ETHANOL_DENSITY = 0.8; // g/ml
export const BETA = 0.15; // g/l all'ora
/** Oltre questo BAC la curva di rischio non ha più dati a sostegno: si mostra ">400x". */
export const RISK_CAP_BAC = 2.5;

const R: Record<Sex, number> = { M: 0.73, F: 0.66 };
const STOMACH: Record<Stomach, number> = { empty: 1, full: 1.2 };

// Ipotesi prudenti per la stima "nel caso peggiore": coefficienti originali di
// Widmark, smaltimento lento, nessuno sconto per lo stomaco pieno.
const WORST_R: Record<Sex, number> = { M: 0.68, F: 0.55 };
const WORST_BETA = 0.1;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function gramsOf(d: Pick<Drink, 'volumeML' | 'abv' | 'quantity'>): number {
  return d.volumeML * (d.abv / 100) * ETHANOL_DENSITY * d.quantity;
}

export function riskOf(bac: number): number {
  return bac > 0 ? Math.exp(2.4 * bac) : 1;
}

export interface BacInput {
  drinks: readonly Pick<Drink, 'volumeML' | 'abv' | 'quantity'>[];
  weight: number;
  sex: Sex;
  stomach: Stomach;
  duration: number;
  sinceLast: number;
}

export interface BacResult {
  grams: number;
  bac: number;
  /** BAC stimato con ipotesi prudenti, sempre >= bac. */
  worstBac: number;
  /** BAC alla fine della bevuta, prima dello smaltimento successivo. */
  peakBac: number;
  risk: number;
  hoursToZero: number;
  hoursToLimit: number;
}

export function computeBac(input: BacInput): BacResult {
  const weight = clamp(input.weight || 0, LIMITS.weight.min, LIMITS.weight.max);
  const duration = Math.max(0, input.duration || 0);
  const sinceLast = Math.max(0, input.sinceLast || 0);
  const grams = input.drinks.reduce((sum, d) => sum + gramsOf(d), 0);
  const hours = duration / 2 + sinceLast;

  const start = grams / (weight * R[input.sex] * STOMACH[input.stomach]);
  const bac = Math.max(0, start - BETA * hours);
  const peakBac = Math.max(0, start - (BETA * duration) / 2);
  const worstBac = Math.max(bac, grams / (weight * WORST_R[input.sex]) - WORST_BETA * hours);

  return {
    grams,
    bac,
    worstBac,
    peakBac,
    risk: riskOf(bac),
    hoursToZero: bac / BETA,
    hoursToLimit: Math.max(0, (bac - LEGAL_LIMIT) / BETA),
  };
}

export interface RiskLevel {
  label: string;
  phrase: string;
  bg: string;
  /** Colore del testo leggibile sopra bg. */
  ink: '#000' | '#fff';
}

const LEVELS: { upTo: number; level: RiskLevel }[] = [
  { upTo: 0.3, level: { label: 'Vai tra', phrase: 'Ora guidi come Richi.', bg: '#fef08a', ink: '#000' } },
  { upTo: 0.5, level: { label: 'Al limite', phrase: 'Un boero e saluti la patente.', bg: '#facc15', ink: '#000' } },
  { upTo: 0.8, level: { label: 'No buono', phrase: 'Ti piace il brivido.', bg: '#fb923c', ink: '#000' } },
  { upTo: 1.2, level: { label: 'Male', phrase: 'Il carrello della spesa puoi ancora guidarlo.', bg: '#f97316', ink: '#000' } },
  { upTo: 1.5, level: { label: 'Molto male', phrase: "L'avvocato ringrazia.", bg: '#ef4444', ink: '#000' } },
  { upTo: 2.0, level: { label: 'Kamikaze', phrase: 'Stai come i draghi!!', bg: '#b91c1c', ink: '#fff' } },
  { upTo: Infinity, level: { label: 'Game over', phrase: 'Come fai a leggere???', bg: '#7f1d1d', ink: '#fff' } },
];

const SOBER: RiskLevel = { label: 'Sobrio', phrase: 'Guidi meglio di Richi.', bg: '#a3e635', ink: '#000' };

export function riskLevel(bac: number): RiskLevel {
  if (bac <= 0) return SOBER;
  return LEVELS.find((l) => bac <= l.upTo)!.level;
}

export interface LegalStatus {
  ok: boolean;
  title: string;
  detail: string;
}

/** Artt. 186 e 186-bis del Codice della Strada. */
export function legalStatus(bac: number, zeroTolerance: boolean): LegalStatus {
  if (bac > 1.5)
    return { ok: false, title: 'Reato', detail: 'Arresto da 6 mesi a 1 anno, patente sospesa da 1 a 2 anni, confisca del veicolo.' };
  if (bac > 0.8)
    return { ok: false, title: 'Reato', detail: 'Arresto fino a 6 mesi, patente sospesa da 6 mesi a 1 anno.' };
  if (bac > LEGAL_LIMIT)
    return { ok: false, title: 'Fuori legge', detail: 'Multa e patente sospesa da 3 a 6 mesi.' };
  if (bac > 0 && zeroTolerance)
    return { ok: false, title: 'Fuori legge', detail: 'Per te il limite è zero: multa anche sotto 0,5 g/l.' };
  if (bac > 0)
    return { ok: true, title: 'Sotto il limite', detail: 'Per la legge sì, per i riflessi no: il rischio è già salito.' };
  return { ok: true, title: 'In regola', detail: 'Zero alcol, zero problemi.' };
}
