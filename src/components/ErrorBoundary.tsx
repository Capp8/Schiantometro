import { Component, type ReactNode } from 'react';
import { clearAppData } from '../lib/storage.ts';

/** Ultima difesa: se qualcosa si rompe l'utente può ripartire, invece di trovarsi una pagina bianca. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <main className="mx-auto max-w-lg space-y-5 p-6 pt-16">
        <h1 className="font-display text-4xl uppercase">Lo Schiantometro si è schiantato</h1>
        <p>
          Se stai male chiama il{' '}
          <a href="tel:112" className="font-bold underline">
            112
          </a>
          . Altrimenti ricarica; se non basta, cancella i dati salvati e riparti.
        </p>
        <button type="button" onClick={() => location.reload()} className="btn w-full bg-lime">
          Ricarica
        </button>
        <button
          type="button"
          onClick={() => {
            clearAppData();
            location.reload();
          }}
          className="btn w-full bg-red-400"
        >
          Cancella i dati e riparti
        </button>
      </main>
    );
  }
}
