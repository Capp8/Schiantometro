import { Cookie } from 'lucide-react';

interface Props {
  onAccept: () => void;
  onReject: () => void;
  onPolicy: () => void;
}

export function CookieBanner({ onAccept, onReject, onPolicy }: Props) {
  return (
    <aside
      aria-label="Scelta sui cookie"
      className="fixed inset-x-3 bottom-safe z-40 mx-auto max-w-xl animate-rise space-y-3 rounded-xl border-4 border-black bg-white p-4 shadow-hard"
    >
      <p className="flex gap-3 text-sm leading-snug">
        <Cookie className="size-6 shrink-0" aria-hidden />
        <span>
          Vorrei usare Microsoft Clarity per capire come viene usata l'app. I tuoi drink restano oscurati.{' '}
          <button type="button" onClick={onPolicy} className="font-bold underline underline-offset-2">
            Dettagli
          </button>
        </span>
      </p>
      {/* Stesso peso visivo per le due scelte, come chiedono le linee guida del Garante. */}
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={onReject} className="btn min-h-11 bg-sun px-2! text-sm">
          Solo necessari
        </button>
        <button type="button" onClick={onAccept} className="btn min-h-11 bg-sun px-2! text-sm">
          Accetta
        </button>
      </div>
    </aside>
  );
}
