import { ArrowLeft, ChevronRight, Database, Download, History, PartyPopper, Settings, ShieldCheck, Sigma, Trash2, X, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { ToastView } from './Toast.tsx';

export type MenuPage = 'main' | 'settings' | 'formula' | 'history' | 'install' | 'backup' | 'privacy' | 'reset';

const PAGES: { id: Exclude<MenuPage, 'main'>; label: string; title: string; icon: LucideIcon }[] = [
  { id: 'settings', label: 'Profilo e tasti rapidi', title: 'Impostazioni', icon: Settings },
  { id: 'history', label: 'Storico bevute', title: 'Storico', icon: History },
  { id: 'formula', label: 'Come funziona la formula', title: 'La formula', icon: Sigma },
  { id: 'install', label: "Installa l'app", title: 'Installa', icon: Download },
  { id: 'backup', label: 'Esporta e importa dati', title: 'I tuoi dati', icon: Database },
  { id: 'privacy', label: 'Privacy e cookie', title: 'Privacy', icon: ShieldCheck },
  { id: 'reset', label: 'Cancella tutto', title: 'Cancella tutto', icon: Trash2 },
];

interface Props {
  page: MenuPage;
  historyCount: number;
  hasDrinks: boolean;
  onNavigate: (page: MenuPage) => void;
  onClose: () => void;
  onNewSession: () => void;
  children: ReactNode;
}

/** Montato solo quando è aperto. */
export function Menu({ page, historyCount, hasDrinks, onNavigate, onClose, onNewSession, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const body = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dialog.current!;
    if (!el.open) el.showModal();
  }, []);
  useEffect(() => {
    body.current!.scrollTop = 0;
  }, [page]);

  const title = page === 'main' ? 'Menu' : PAGES.find((p) => p.id === page)!.title;

  return (
    <dialog
      ref={dialog}
      aria-labelledby="menu-titolo"
      className="menu flex-col overflow-hidden rounded-xl border-4 border-black bg-paper p-0 text-black shadow-hard-lg"
      onClose={onClose}
      onClick={(e) => e.target === dialog.current && dialog.current?.close()}
    >
      <header className="flex shrink-0 items-center gap-3 border-b-4 border-black bg-pink p-3 pl-4">
        {page !== 'main' && (
          <button
            type="button"
            aria-label="Torna al menu"
            onClick={() => onNavigate('main')}
            className="grid size-11 shrink-0 place-items-center rounded-lg border-2 border-black bg-white"
          >
            <ArrowLeft className="size-5" aria-hidden />
          </button>
        )}
        <h2 id="menu-titolo" className="flex-1 font-display text-2xl uppercase">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Chiudi menu"
          onClick={() => dialog.current?.close()}
          className="grid size-11 shrink-0 place-items-center rounded-lg border-2 border-black bg-white"
        >
          <X className="size-5" aria-hidden />
        </button>
      </header>

      <div ref={body} tabIndex={0} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 focus-visible:-outline-offset-4 sm:p-5">
        {page === 'main' ? (
          <div className="space-y-5">
            <button type="button" onClick={onNewSession} className="btn min-h-16 w-full bg-lime text-lg">
              <PartyPopper className="size-6 shrink-0" aria-hidden />
              {hasDrinks ? 'Salva e ricomincia' : 'Inizia nuova bevuta'}
            </button>
            <nav aria-label="Sezioni">
              <ul className="divide-y-4 divide-black overflow-hidden rounded-xl border-4 border-black bg-white shadow-hard">
                {PAGES.map(({ id, label, icon: Icon }) => (
                  <li key={id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(id)}
                      className="flex min-h-14 w-full items-center gap-3 px-4 text-left font-bold hover:bg-yellow-100 focus-visible:-outline-offset-4"
                    >
                      <Icon className="size-5 shrink-0" aria-hidden />
                      <span className="flex-1">
                        {label}
                        {id === 'history' && historyCount > 0 && ` (${historyCount})`}
                      </span>
                      <ChevronRight className="size-5" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        ) : (
          children
        )}
        <p className="mt-6 text-center text-sm text-neutral-700">Schiantometro v{__APP_VERSION__}, OBC</p>
      </div>
      <ToastView />
    </dialog>
  );
}
