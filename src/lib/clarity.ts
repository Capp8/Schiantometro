/** Microsoft Clarity: caricato solo dopo il consenso, spento e ripulito alla revoca. */
const PROJECT_ID = 'xng7bm3wi9';

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] };
type ClarityWindow = Window & { clarity?: ClarityFn };

export function startClarity(): void {
  const w = window as ClarityWindow;
  if (w.clarity) return;
  const queue: ClarityFn = (...args) => {
    (queue.q ??= []).push(args);
  };
  w.clarity = queue;
  // Solo statistiche: niente cookie pubblicitari.
  w.clarity('consentv2', { ad_Storage: 'denied', analytics_Storage: 'granted' });
  const s = document.createElement('script');
  s.async = true;
  s.src = `https://www.clarity.ms/tag/${PROJECT_ID}`;
  document.head.append(s);
}

/** Restituisce true se Clarity era attivo: serve un reload per fermarlo del tutto. */
export function stopClarity(): boolean {
  const w = window as ClarityWindow;
  const wasActive = Boolean(w.clarity);
  w.clarity?.('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
  w.clarity?.('consent', false);
  for (const name of ['_clck', '_clsk']) {
    for (const domain of ['', `; domain=${location.hostname}`, `; domain=.${location.hostname}`]) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
    }
  }
  return wasActive;
}
