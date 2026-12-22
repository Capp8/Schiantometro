import { Menu as MenuIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ChartsCard } from './components/ChartsCard.tsx';
import { ContextCard } from './components/ContextCard.tsx';
import { CookieBanner } from './components/CookieBanner.tsx';
import { DrinksCard } from './components/DrinksCard.tsx';
import { SosCard, TaxiCard } from './components/HelpCards.tsx';
import { Menu, type MenuPage } from './components/Menu.tsx';
import { BackupPage, HistoryPage, ResetPage } from './components/pages/DataPages.tsx';
import { FormulaPage, InstallPage, PrivacyPage, type Consent } from './components/pages/InfoPages.tsx';
import { SettingsPage } from './components/pages/SettingsPage.tsx';
import { Results } from './components/Results.tsx';
import { ToastView, useToast } from './components/Toast.tsx';
import { useInstall } from './hooks/useInstall.ts';
import { useNow } from './hooks/useNow.ts';
import { clamp, riskLevel } from './lib/bac.ts';
import { startClarity, stopClarity } from './lib/clarity.ts';
import { fmtBac, fmtHours } from './lib/format.ts';
import { addDrink, changeQuantity, liveSinceLast, loadState, saveState, setDuration, setSinceLast, startNewSession, stateBac, type AppState } from './lib/session.ts';
import { read, write } from './lib/storage.ts';

function loadConsent(): Consent {
  const saved = read('cookie_consent');
  return saved === 'accepted' || saved === 'rejected' ? saved : 'pending';
}

/** Ore dopo le quali una bevuta già smaltita viene considerata finita. */
const STALE_AFTER = 6;

export default function App() {
  const [state, setState] = useState(() => loadState(Date.now()));
  const [consent, setConsent] = useState(loadConsent);
  const [menu, setMenu] = useState<MenuPage | null>(null);
  const install = useInstall();
  const toast = useToast();
  const tick = useNow();
  // Dopo un tocco `anchor` può essere più recente dell'ultimo aggiornamento dell'orologio.
  const now = Math.max(tick, state.anchor);

  useEffect(() => saveState(state), [state]);
  useEffect(() => {
    if (consent === 'accepted') startClarity();
  }, [consent]);

  const patch = (p: Partial<AppState>) => setState((s) => ({ ...s, ...p }));

  const result = stateBac(state, now);
  const { bac } = result;
  const level = riskLevel(bac);
  const sinceLast = liveSinceLast(state, now);
  const hasDrinks = state.drinks.length > 0;
  const stale = hasDrinks && bac === 0 && (now - state.anchor) / 3_600_000 > STALE_AFTER;

  /** Applica un drink in più; se è passato del tempo spiega perché la durata è cambiata. */
  const apply = ({ state: next, newRound }: { state: AppState; newRound: boolean }) => {
    const before = state;
    setState(next);
    if (newRound) {
      toast(`Nuovo giro: ora la bevuta dura ${fmtHours(next.duration)} e l'ultimo drink è di adesso.`, () => setState(before));
    }
  };

  const newSession = () => {
    const before = state;
    setState(startNewSession(state, Date.now()));
    setMenu(null);
    toast(hasDrinks ? 'Bevuta salvata nello storico.' : 'Si riparte da zero.', () => setState(before));
  };

  const chooseConsent = (choice: 'accepted' | 'rejected') => {
    write('cookie_consent', choice);
    setConsent(choice);
    if (choice === 'rejected' && stopClarity()) location.reload();
  };

  return (
    <div className="min-h-dvh overflow-x-clip pb-16">
      <div className="vignette" style={{ opacity: clamp((bac - 0.8) * 0.5, 0, 0.6) }} />

      <header
        className="sticky top-0 z-20 gutter border-b-4 border-black pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 transition-colors duration-500"
        style={hasDrinks ? { backgroundColor: level.bg, color: level.ink } : { backgroundColor: '#ff90e8' }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <h1 className="font-display text-[1.7rem] leading-none uppercase sm:text-4xl">Schiantometro</h1>
          <div className="flex items-center gap-2 sm:gap-3">
            {hasDrinks && (
              <p className="rounded-lg border-2 border-black bg-white px-2 py-1.5 text-sm font-bold whitespace-nowrap text-black sm:text-base">
                {fmtBac(bac)} g/l
              </p>
            )}
            <button
              type="button"
              aria-label="Apri menu"
              onClick={() => setMenu('main')}
              className="grid size-11 shrink-0 place-items-center rounded-lg border-2 border-black bg-white text-black shadow-[2px_2px_0_0_#000] active:translate-0.5 active:shadow-none"
            >
              <MenuIcon className="size-6" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <main className="gutter mx-auto max-w-7xl space-y-8 py-6 sm:py-10 lg:space-y-10">
        {stale && (
          <div className="box flex flex-wrap items-center justify-between gap-4 bg-lime">
            <p className="font-bold">Questa bevuta è finita da un pezzo. La archivio?</p>
            <button type="button" onClick={newSession} className="btn bg-white">
              Salva e ricomincia
            </button>
          </div>
        )}

        {/* Su telefono il risultato viene prima; su schermo largo sta a destra, accanto agli input. */}
        <div className="grid gap-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-10">
          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            <Results result={result} now={now} zeroTolerance={state.zeroTolerance} hasDrinks={hasDrinks} />
          </div>
          <div className="min-w-0 space-y-8 lg:col-span-5 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:space-y-10">
            <DrinksCard
              drinks={state.drinks}
              presets={state.presets}
              onAdd={(d) => apply(addDrink(state, d, Date.now()))}
              onQuantity={(id, delta) => apply(changeQuantity(state, id, delta, Date.now()))}
              onRemove={(id) => {
                const before = state;
                patch({ drinks: state.drinks.filter((d) => d.id !== id) });
                toast('Drink eliminato.', () => setState(before));
              }}
            />
            <ContextCard
              state={state}
              sinceLast={sinceLast}
              onStomach={(stomach) => patch({ stomach })}
              onDuration={(v) => setState((s) => setDuration(s, v))}
              onSinceLast={(v) => setState((s) => setSinceLast(s, v, Date.now()))}
              onProfile={() => setMenu('settings')}
            />
          </div>
          <div className="min-w-0 lg:col-span-7 lg:col-start-6">
            <ChartsCard bac={bac} now={now} />
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:gap-10">
          <TaxiCard city={state.taxiCity} onCity={(taxiCity) => patch({ taxiCity })} />
          <SosCard />
        </div>

        <p className="mx-auto max-w-2xl text-center text-sm">
          Lo Schiantometro fa una stima statistica: non è un etilometro e non dice se puoi guidare. Se hai bevuto, non guidare.
        </p>
      </main>

      {consent === 'pending' && menu === null && (
        <CookieBanner
          onAccept={() => chooseConsent('accepted')}
          onReject={() => chooseConsent('rejected')}
          onPolicy={() => setMenu('privacy')}
        />
      )}

      {menu === null ? (
        <ToastView />
      ) : (
        <Menu
          page={menu}
          historyCount={state.history.length}
          hasDrinks={hasDrinks}
          onNavigate={setMenu}
          onClose={() => setMenu(null)}
          onNewSession={newSession}
        >
          {menu === 'settings' && (
            <SettingsPage
              state={state}
              onProfile={(p) => patch({ ...p, profileSet: state.profileSet || p.weight !== undefined })}
              onPresets={(presets) => patch({ presets })}
            />
          )}
          {menu === 'formula' && <FormulaPage />}
          {menu === 'history' && <HistoryPage history={state.history} onHistory={(history) => patch({ history })} />}
          {menu === 'backup' && <BackupPage history={state.history} onHistory={(history) => patch({ history })} />}
          {menu === 'install' && <InstallPage {...install} />}
          {menu === 'privacy' && <PrivacyPage consent={consent} onChange={chooseConsent} />}
          {menu === 'reset' && <ResetPage />}
        </Menu>
      )}
    </div>
  );
}
