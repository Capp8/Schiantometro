import { Check, Download } from 'lucide-react';
import type { ReactNode } from 'react';
import type { useInstall } from '../../hooks/useInstall.ts';

const REPO = 'https://github.com/Capp8/Schiantometro';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="box space-y-3 leading-relaxed">
      <h3 className="font-display text-xl leading-tight uppercase">{title}</h3>
      {children}
    </section>
  );
}

function Formula({ children }: { children: ReactNode }) {
  return <p className="overflow-x-auto rounded border-2 border-black bg-paper px-3 py-2 text-center font-bold">{children}</p>;
}

const list = 'list-disc space-y-1.5 pl-5';

export function FormulaPage() {
  return (
    <div className="space-y-5">
      <Block title="1. Quanto alcol hai bevuto">
        <Formula>G = ml × (gradi / 100) × 0,8 × quantità</Formula>
        <p>Sono i grammi di alcol puro. 0,8 g/ml è la densità dell'etanolo.</p>
      </Block>
      <Block title="2. Quanto finisce nel sangue">
        <Formula>BAC₀ = G / (peso × r × f)</Formula>
        <ul className={list}>
          <li>
            <strong>r</strong> è la quota di acqua nel corpo: 0,73 per gli uomini, 0,66 per le donne.
          </li>
          <li>
            <strong>f</strong> è lo stomaco: 1 se è vuoto, 1,2 se è pieno. Mangiare abbassa il picco del 16,7%.
          </li>
        </ul>
      </Block>
      <Block title="3. Quanto ne smaltisci">
        <Formula>BAC = BAC₀ − 0,15 × T</Formula>
        <p>
          Il fegato toglie circa 0,15 g/l all'ora e non si può accelerare. T è metà della durata della bevuta più il tempo
          passato dall'ultimo drink.
        </p>
      </Block>
      <Block title="4. Quanto rischi">
        <Formula>Rischio = e^(2,4 × BAC)</Formula>
        <p>
          Viene dallo studio di Borkenstein a Grand Rapids: 3,3x a 0,5 g/l, 11x a 1 g/l, 36,6x a 1,5 g/l. Oltre 2,5 g/l non
          ci sono dati a sostegno, quindi mostro solo &gt;400x.
        </p>
      </Block>
      <Block title="Il caso peggiore">
        <p>
          Due persone uguali sulla carta possono avere valori molto diversi. La stima prudente usa i coefficienti originali
          di Widmark (0,68 e 0,55), uno smaltimento lento di 0,10 g/l all'ora e nessuno sconto per la cena.
        </p>
        <p className="font-bold">
          Resta una stima: non sostituisce un etilometro e non ti autorizza a guidare. L'unico valore sicuro è zero.
        </p>
      </Block>
    </div>
  );
}

export function InstallPage({ installed, canInstall, install }: ReturnType<typeof useInstall>) {
  return (
    <div className="space-y-5">
      {installed && (
        <p className="box flex items-center gap-3 bg-lime font-bold">
          <Check className="size-6 shrink-0" aria-hidden /> È già installato. Funziona anche senza rete.
        </p>
      )}
      {canInstall && (
        <button type="button" onClick={install} className="btn min-h-16 w-full bg-lime text-lg">
          <Download className="size-6" aria-hidden /> Installa ora
        </button>
      )}
      <Block title="iPhone e iPad">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Apri questa pagina in Safari.</li>
          <li>Tocca Condividi, il quadrato con la freccia in su.</li>
          <li>Scegli "Aggiungi alla schermata Home" e conferma.</li>
        </ol>
      </Block>
      <Block title="Android">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Apri questa pagina in Chrome.</li>
          <li>Tocca i tre puntini in alto a destra.</li>
          <li>Scegli "Installa app" o "Aggiungi a schermata Home".</li>
        </ol>
      </Block>
      <Block title="Computer">
        <ol className="list-decimal space-y-1.5 pl-5">
          <li>Usa Chrome o Edge.</li>
          <li>Clicca l'icona di installazione a destra nella barra degli indirizzi.</li>
          <li>Conferma con "Installa".</li>
        </ol>
      </Block>
    </div>
  );
}

export type Consent = 'pending' | 'accepted' | 'rejected';
const CONSENT_LABEL: Record<Consent, string> = {
  accepted: 'statistiche attive',
  rejected: 'solo il necessario',
  pending: 'non hai ancora scelto',
};

export function PrivacyPage({ consent, onChange }: { consent: Consent; onChange: (c: 'accepted' | 'rejected') => void }) {
  return (
    <div className="space-y-5">
      <Block title="In breve">
        <p>
          Peso, sesso, drink e storico restano nel tuo browser: non vengono mai inviati a nessuno. Niente account, niente
          pubblicità.
        </p>
      </Block>
      <Block title="Le tue scelte">
        <p>
          Ora: <strong>{CONSENT_LABEL[consent]}</strong>.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button type="button" disabled={consent === 'accepted'} onClick={() => onChange('accepted')} className="btn bg-white px-2! text-sm disabled:cursor-default disabled:bg-sun">
            Accetta statistiche
          </button>
          <button type="button" disabled={consent === 'rejected'} onClick={() => onChange('rejected')} className="btn bg-white px-2! text-sm disabled:cursor-default disabled:bg-sun">
            Solo necessari
          </button>
        </div>
        <p className="text-sm">Se cambi idea, i cookie di Clarity vengono cancellati e la pagina si ricarica.</p>
      </Block>
      <Block title="Chi riceve cosa">
        <ul className={list}>
          <li>
            <strong>GitHub Pages</strong> ospita il sito e, come ogni server, vede il tuo indirizzo IP.
          </li>
          <li>
            <strong>OpenStreetMap</strong> (overpass-api.de) riceve la tua posizione arrotondata a circa 1 km, e l'IP, solo
            quando tocchi "Trova ospedali vicini". Per i taxi il calcolo avviene sul dispositivo.
          </li>
          <li>
            <strong>Microsoft Clarity</strong>, solo se accetti, registra tocchi, scorrimento e tipo di dispositivo. I testi e
            i numeri della pagina arrivano oscurati.
          </li>
          <li>
            <strong>Google Maps</strong> si apre solo se tocchi un suo link.
          </li>
        </ul>
      </Block>
      <Block title="Cosa viene salvato">
        <ul className={list}>
          <li>
            <strong>schiantometro_*</strong> nel localStorage: dati e preferenze, finché non li cancelli.
          </li>
          <li>
            <strong>_clck, _clsk</strong>, cookie di Clarity, solo con il consenso: servono a contare visite e sessioni.
          </li>
        </ul>
      </Block>
      <Block title="Base giuridica e diritti">
        <p>
          La memoria tecnica serve a far funzionare l'app e non richiede consenso (art. 122 D.Lgs. 196/2003). Le statistiche
          e la posizione si basano sul tuo consenso (art. 6.1.a GDPR), che puoi ritirare quando vuoi.
        </p>
        <p>
          Puoi chiedere accesso, rettifica, cancellazione, limitazione, opposizione e portabilità (artt. 15-22 GDPR) e fare
          reclamo al Garante Privacy.
        </p>
        <p>
          Titolare del trattamento è il team OBC, contattabile dalla{' '}
          <a href={REPO} target="_blank" rel="noopener noreferrer" className="font-bold underline underline-offset-2">
            pagina GitHub del progetto
          </a>
          .
        </p>
        <p className="text-sm text-neutral-700">Aggiornata a dicembre 2026.</p>
      </Block>
    </div>
  );
}
