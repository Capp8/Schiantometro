import { RISK_CAP_BAC, riskOf } from './bac.ts';

const nf = (digits: number) =>
  new Intl.NumberFormat('it-IT', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const nf0 = nf(0);
const nf1 = nf(1);
const nf2 = nf(2);
const nfAuto = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 });

export const fmtBac = (bac: number) => nf2.format(bac);
export const fmtKm = (km: number) => nf1.format(km);
export const fmtNumber = (n: number) => nfAuto.format(n);

export function fmtRisk(risk: number): string {
  if (risk > riskOf(RISK_CAP_BAC)) return '>400x';
  return `${(risk >= 100 ? nf0 : nf1).format(risk)}x`;
}

/** 1.75 → "1h 45m" */
export function fmtHours(hours: number): string {
  const total = Math.round(hours * 60);
  const h = Math.floor(total / 60);
  const m = total % 60;
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

/** Orario a cui si arriva fra `hours` ore. Il giorno si aggiunge solo quando l'orario da solo è ambiguo. */
export function fmtClock(now: number, hours: number): string {
  const at = new Date(now + hours * 3_600_000);
  const time = at.toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' });
  if (hours < 12) return time;
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(at) - midnight(new Date(now))) / 86_400_000);
  if (days === 0) return time;
  return days === 1 ? `domani ${time}` : `${at.toLocaleDateString('it-IT', { weekday: 'short' })} ${time}`;
}
