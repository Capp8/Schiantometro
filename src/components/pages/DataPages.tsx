import { FileUp, Save, Sheet, Trash2 } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { downloadFile, historyToCSV } from '../../lib/export.ts';
import { fmtBac, fmtRisk } from '../../lib/format.ts';
import { clearAppData, mergeHistory, parseSession } from '../../lib/storage.ts';
import type { PastSession } from '../../lib/types.ts';
import { ConfirmButton } from '../ConfirmButton.tsx';
import { useToast } from '../Toast.tsx';

interface Props {
  history: PastSession[];
  onHistory: (h: PastSession[]) => void;
}

export function HistoryPage({ history, onHistory }: Props) {
  const toast = useToast();
  if (history.length === 0) {
    return (
      <p className="rounded-xl border-4 border-dashed border-black px-4 py-10 text-center font-bold">
        Qui finiscono le bevute passate. La prima arriva quando tocchi "Salva e ricomincia".
      </p>
    );
  }
  return (
    <div className="space-y-5">
      <ul className="space-y-4">
        {history.map((s) => (
          <li key={s.id} className="box flex gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-sm text-neutral-700">{s.date}</p>
              <p className="text-lg font-bold">
                Picco {fmtBac(s.peakBac)} g/l, rischio {fmtRisk(s.riskPeak)}
              </p>
              <p className="mt-1 text-sm break-words">{s.drinks.map((d) => `${d.name} x${d.quantity}`).join(', ')}</p>
            </div>
            <button
              type="button"
              aria-label={`Elimina la bevuta del ${s.date}`}
              onClick={() => {
                onHistory(history.filter((x) => x.id !== s.id));
                toast('Bevuta eliminata.', () => onHistory(history));
              }}
              className="grid size-10 shrink-0 place-items-center rounded-md border-2 border-black bg-red-400"
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <ConfirmButton confirm="Sicuro? Tocca di nuovo" onConfirm={() => onHistory([])}>
        Azzera lo storico
      </ConfirmButton>
    </div>
  );
}

const MAX_BACKUP_BYTES = 2_000_000;

export function BackupPage({ history, onHistory }: Props) {
  const toast = useToast();
  const today = new Date().toLocaleDateString('sv-SE'); // AAAA-MM-GG in ora locale

  const importFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > MAX_BACKUP_BYTES) throw new Error('too big');
      const data: unknown = JSON.parse(await file.text());
      if (!Array.isArray(data)) throw new Error('not a list');
      const valid = data.map(parseSession).filter((s) => s !== null);
      const skipped = data.length - valid.length;
      if (valid.length === 0) throw new Error('nothing valid');
      const merged = mergeHistory(history, valid);
      const added = merged.length - history.length;
      onHistory(merged);
      toast(
        `Bevute aggiunte: ${added}.` +
          (valid.length > added ? ` Già presenti: ${valid.length - added}.` : '') +
          (skipped ? ` Scartate perché rovinate: ${skipped}.` : ''),
        added ? () => onHistory(history) : undefined,
      );
    } catch {
      toast('Questo file non è un backup dello Schiantometro.');
    }
    input.value = ''; // permette di riscegliere lo stesso file
  };

  const empty = history.length === 0;
  return (
    <div className="space-y-5">
      <section className="box space-y-4">
        <h3 className="font-display text-xl uppercase">Esporta</h3>
        <button
          type="button"
          disabled={empty}
          onClick={() => downloadFile(`schiantometro_storico_${today}.csv`, 'text/csv;charset=utf-8', historyToCSV(history))}
          className="btn w-full bg-pink disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Sheet className="size-5" aria-hidden /> Tabella per Excel
        </button>
        <button
          type="button"
          disabled={empty}
          onClick={() => downloadFile(`schiantometro_backup_${today}.json`, 'application/json', JSON.stringify(history, null, 2))}
          className="btn w-full bg-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save className="size-5" aria-hidden /> Backup completo
        </button>
        {empty && <p className="text-sm text-neutral-700">Lo storico è vuoto: non c'è ancora niente da esportare.</p>}
      </section>
      <section className="box space-y-4">
        <h3 className="font-display text-xl uppercase">Importa</h3>
        <label className="btn w-full cursor-pointer bg-sun has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue-700">
          <FileUp className="size-5" aria-hidden /> Scegli un backup
          <input type="file" accept=".json,application/json" onChange={importFile} className="sr-only" />
        </label>
        <p className="text-sm text-neutral-700">Le bevute importate si aggiungono a quelle che hai già.</p>
      </section>
    </div>
  );
}

export function ResetPage() {
  return (
    <div className="space-y-5">
      <div className="box space-y-2">
        <p className="font-bold">Si cancella tutto da questo dispositivo e non si torna indietro:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>lo storico delle bevute;</li>
          <li>la bevuta in corso;</li>
          <li>peso, sesso e limite;</li>
          <li>i tasti rapidi, che tornano quelli di partenza;</li>
          <li>la scelta sui cookie.</li>
        </ul>
      </div>
      <ConfirmButton
        confirm="Sicuro? Tocca di nuovo"
        onConfirm={() => {
          clearAppData();
          location.reload();
        }}
      >
        <Trash2 className="size-5" aria-hidden /> Cancella tutto
      </ConfirmButton>
    </div>
  );
}
