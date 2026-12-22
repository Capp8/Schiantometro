import type { PastSession } from './types.ts';

/**
 * Una cella che inizia con = + - @ viene eseguita come formula da Excel
 * ("CSV injection"): i nomi dei drink sono testo libero, quindi si neutralizza.
 */
export function csvCell(value: string): string {
  const safe = /^\s*[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

const decimal = (n: number, digits: number) => n.toFixed(digits).replace('.', ',');

/** CSV per Excel italiano: separatore ";", virgola decimale e BOM per gli accenti. */
export function historyToCSV(history: PastSession[]): string {
  const rows = history.map((s) =>
    [
      csvCell(s.id),
      csvCell(s.date),
      decimal(s.peakBac, 2),
      decimal(s.riskPeak, 1),
      csvCell(s.drinks.map((d) => `${d.name} x${d.quantity}`).join(', ')),
    ].join(';'),
  );
  return '\ufeff' + ['ID;Data;BAC Massimo (g/l);Rischio Incidente (x);Dettaglio Bevande', ...rows].join('\r\n') + '\r\n';
}

export function downloadFile(name: string, type: string, content: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
