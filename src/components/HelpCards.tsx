import { CarTaxiFront, ExternalLink, LoaderCircle, MapPin, Phone, Siren } from 'lucide-react';
import { useState } from 'react';
import { TAXI_CITIES } from '../data/taxi.ts';
import { fmtKm } from '../lib/format.ts';
import { fetchHospitals, locate, mapsDirections, nearestTaxi, type Hospital } from '../lib/geo.ts';
import { Panda } from './CrashScene.tsx';

export function TaxiCard({ city, onCity }: { city: string | null; onCity: (name: string | null) => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [distance, setDistance] = useState<number | null>(null);
  const taxi = TAXI_CITIES.find((c) => c.name === city);

  const detect = async () => {
    setLoading(true);
    setError(null);
    try {
      const found = nearestTaxi(await locate());
      if (found) {
        onCity(found.city.name);
        setDistance(found.distance);
      } else {
        setError('Nessuna città in elenco entro 60 km. Scegline una a mano.');
      }
    } catch (e) {
      setError((e as Error).message);
    }
    setLoading(false);
  };

  return (
    <section id="taxi" aria-labelledby="taxi-titolo" className="card flex flex-col gap-5 bg-yellow-200">
      <h2 id="taxi-titolo" className="card-title flex items-center gap-3">
        <CarTaxiFront className="size-9 shrink-0" aria-hidden /> Servizio salva-patente
      </h2>
      <p className="font-bold">
        Non rischiare la Panda della nonna o la tua patente. Un taxi costa meno di un avvocato, e di un muro.
      </p>

      {taxi && (
        <div className="space-y-3">
          <a href={`tel:${taxi.number}`} className="btn min-h-16 w-full bg-black text-lg text-white shadow-[4px_4px_0_0_#facc15]!">
            <Phone className="size-6 shrink-0" aria-hidden /> Chiama {taxi.number}
          </a>
          <p className="text-sm font-bold">
            {taxi.taxiName}, {taxi.name}
            {distance !== null && ` (centro a circa ${fmtKm(distance)} km)`}
          </p>
        </div>
      )}

      <div className="space-y-4">
        <label htmlFor="taxi-citta" className="block text-sm font-bold">
          {taxi ? 'Cambia città' : 'Scegli la città'}
          <select
            id="taxi-citta"
            value={city ?? ''}
            onChange={(e) => {
              onCity(e.target.value || null);
              setDistance(null);
              setError(null);
            }}
            className="field mt-1 shadow-hard"
          >
            <option value="">Nessuna</option>
            {TAXI_CITIES.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </label>
        <button type="button" onClick={detect} disabled={loading} className="btn w-full bg-white">
          {loading ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <MapPin className="size-5" aria-hidden />}
          {loading ? 'Cerco…' : 'Usa la mia posizione'}
        </button>
        {error && (
          <p role="alert" className="rounded border-2 border-black bg-white p-3 text-sm font-bold">
            {error}
          </p>
        )}
        <p className="text-sm">La posizione resta sul tuo dispositivo.</p>
      </div>

      <svg viewBox="0 0 520 96" className="mt-auto w-full max-md:hidden" aria-hidden>
        <path d="M0 78H520" stroke="#000" strokeWidth="4" strokeDasharray="34 22" />
        <g transform="translate(340 6)">
          <rect x="34" y="-4" width="34" height="13" fill="#fff" stroke="#000" strokeWidth="3" />
          <Panda color="#facc15" />
        </g>
      </svg>
    </section>
  );
}

export function SosCard() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);

  const search = async () => {
    setLoading(true);
    setError(null);
    setHospitals([]);
    let here;
    try {
      here = await locate();
    } catch (e) {
      setError((e as Error).message);
      setLoading(false);
      return;
    }
    try {
      const found = await fetchHospitals(here);
      setHospitals(found);
      if (found.length === 0) setError('Nessun ospedale trovato entro 15 km. Prova con Google Maps o chiama il 112.');
    } catch {
      setError('La mappa non risponde. Usa Google Maps qui sotto o chiama il 112.');
    }
    setLoading(false);
  };

  return (
    <section id="sos" aria-labelledby="sos-titolo" className="card flex flex-col gap-5 bg-sos text-white">
      <h2 id="sos-titolo" className="card-title flex items-center gap-3">
        <Siren className="size-9 shrink-0" aria-hidden /> Sei a pezzi?
      </h2>

      <a href="tel:112" className="btn min-h-16 w-full bg-white text-xl text-black">
        <Phone className="size-6 shrink-0" aria-hidden /> Chiama il 112
      </a>
      <div>
        <p className="font-bold">Chiama subito, per te o per un amico, se:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>non si sveglia o non risponde;</li>
          <li>respira piano, a scatti o con lunghe pause;</li>
          <li>ha la pelle fredda, pallida o bluastra;</li>
          <li>vomita senza essere del tutto cosciente.</li>
        </ul>
        <p className="mt-2 font-bold">Intanto mettilo su un fianco e non lasciarlo solo.</p>
      </div>

      <div className="mt-auto space-y-4">
        <button type="button" onClick={search} disabled={loading} className="btn w-full bg-black text-white shadow-[4px_4px_0_0_#fff]!">
          {loading ? <LoaderCircle className="size-5 animate-spin" aria-hidden /> : <MapPin className="size-5" aria-hidden />}
          {loading ? 'Cerco…' : 'Trova ospedali vicini'}
        </button>
        {error && (
          <p role="alert" className="rounded border-2 border-black bg-white p-3 text-sm font-bold text-black">
            {error}
          </p>
        )}
        {hospitals.length > 0 && (
          <ul className="divide-y-2 divide-black rounded-lg border-4 border-black bg-white text-black">
            {hospitals.map((h) => (
              <li key={h.id} className="flex items-center gap-2 p-3">
                <div className="min-w-0 flex-1">
                  <p className="leading-tight font-bold">{h.name}</p>
                  <p className="text-sm">
                    {h.hasER ? 'Pronto soccorso' : 'Pronto soccorso non confermato'}, {fmtKm(h.distance)} km in linea d'aria
                  </p>
                </div>
                {h.phone && (
                  <a href={`tel:${h.phone}`} aria-label={`Chiama ${h.name}`} className="grid size-11 shrink-0 place-items-center rounded-lg border-2 border-black bg-lime">
                    <Phone className="size-5" aria-hidden />
                  </a>
                )}
                <a
                  href={mapsDirections(h)}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Indicazioni per ${h.name}`}
                  className="grid size-11 shrink-0 place-items-center rounded-lg border-2 border-black bg-sun"
                >
                  <ExternalLink className="size-5" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="text-sm">
          La ricerca invia a OpenStreetMap la tua posizione approssimata a circa 1 km. In alternativa{' '}
          <a
            href="https://www.google.com/maps/search/?api=1&query=pronto+soccorso"
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold underline underline-offset-2"
          >
            cerca su Google Maps
          </a>
          .
        </p>
      </div>
    </section>
  );
}
