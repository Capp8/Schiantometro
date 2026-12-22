import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { TAXI_CITIES } from '../src/data/taxi.ts';
import { computeBac, legalStatus, riskLevel, riskOf } from '../src/lib/bac.ts';
import { csvCell, historyToCSV } from '../src/lib/export.ts';
import { fmtClock, fmtHours, fmtRisk } from '../src/lib/format.ts';
import { cleanPhone, nearestTaxi, parseHospitals } from '../src/lib/geo.ts';
import { addDrink, changeQuantity, liveSinceLast, loadState, setSinceLast, startNewSession, stateBac } from '../src/lib/session.ts';
import { mergeHistory, parseDrinks, parseHistory, parsePresets, parseSession } from '../src/lib/storage.ts';

const beer = { name: 'Birra Media', volumeML: 400, abv: 5 };
const base = { drinks: [{ ...beer, quantity: 3 }], weight: 75, sex: 'M', stomach: 'empty', duration: 2, sinceLast: 0 } as const;
const near = (a: number, b: number, eps = 0.005) => assert.ok(Math.abs(a - b) < eps, `${a} ≉ ${b}`);
const HOUR = 3_600_000;
const NOW = new Date(2026, 11, 22, 23, 0).getTime();

describe('modello BAC', () => {
  it('segue la formula documentata nel README', () => {
    const r = computeBac(base);
    near(r.grams, 48);
    near(r.bac, 48 / (75 * 0.73) - 0.15);
    near(computeBac({ ...base, stomach: 'full' }).bac, 48 / (75 * 0.73 * 1.2) - 0.15);
    near(computeBac({ ...base, sex: 'F' }).bac, 48 / (75 * 0.66) - 0.15);
  });
  it('riproduce la tabella del rischio del README', () => {
    for (const [bac, risk] of [[0, 1], [0.5, 3.3], [0.8, 6.8], [1, 11], [1.5, 36.6], [2, 121.5]]) near(riskOf(bac), risk, 0.06);
  });
  it('non scende sotto zero e non dà "sobrio" con un peso assurdo', () => {
    assert.equal(computeBac({ ...base, sinceLast: 48 }).bac, 0);
    for (const weight of [0, NaN, -80]) assert.ok(computeBac({ ...base, weight }).bac > 0.5);
  });
  it('ignora durate negative, che alzerebbero il BAC a caso', () => {
    near(computeBac({ ...base, duration: -5, sinceLast: -3 }).bac, 48 / (75 * 0.73));
  });
  it('la stima prudente non è mai più ottimista di quella base', () => {
    for (const sex of ['M', 'F'] as const)
      for (const stomach of ['empty', 'full'] as const)
        for (let sinceLast = 0; sinceLast < 10; sinceLast++) {
          const r = computeBac({ ...base, sex, stomach, sinceLast });
          assert.ok(r.worstBac >= r.bac);
        }
  });
  it('calcola quando si torna sotto il limite e a zero', () => {
    const r = computeBac(base);
    near(computeBac({ ...base, sinceLast: r.hoursToLimit }).bac, 0.5);
    near(computeBac({ ...base, sinceLast: r.hoursToZero }).bac, 0);
  });
  it('assegna fasce e sanzioni ai confini giusti', () => {
    assert.equal(riskLevel(0).label, 'Sobrio');
    assert.equal(riskLevel(0.5).label, 'Al limite');
    assert.equal(riskLevel(0.51).label, 'No buono');
    assert.equal(riskLevel(9).label, 'Game over');
    assert.equal(legalStatus(0.5, false).ok, true);
    assert.equal(legalStatus(0.5, true).ok, false);
    assert.equal(legalStatus(0, true).ok, true);
    assert.match(legalStatus(0.81, false).title, /Reato/);
    assert.match(legalStatus(1.51, false).detail, /confisca/);
  });
});

describe('sessione', () => {
  const fresh = () => loadState(NOW); // in Node non c'è localStorage: si parte dai default
  it('parte dai default anche senza localStorage', () => {
    const s = fresh();
    assert.equal(s.profileSet, false);
    assert.equal(s.presets.length, 4);
  });
  it('il tempo scorre da solo e il BAC cala', () => {
    const { state } = addDrink(fresh(), beer, NOW);
    near(liveSinceLast(state, NOW + HOUR), 1);
    const heavy = { ...state, drinks: [{ ...state.drinks[0], quantity: 5 }] };
    near(stateBac(heavy, NOW).bac - stateBac(heavy, NOW + HOUR).bac, 0.15);
  });
  it('somma i drink uguali e fa ripartire il tempo solo dopo una pausa', () => {
    const first = addDrink(fresh(), beer, NOW).state;
    const quick = addDrink(first, beer, NOW + 60_000);
    assert.equal(quick.newRound, false);
    assert.equal(quick.state.drinks[0].quantity, 2);
    const later = addDrink(first, beer, NOW + 2 * HOUR);
    assert.equal(later.newRound, true);
    near(later.state.duration, 4);
    assert.equal(later.state.sinceLast, 0);
  });
  it('togliere l\'ultimo pezzo elimina il drink', () => {
    const s = addDrink(fresh(), beer, NOW).state;
    assert.equal(changeQuantity(s, s.drinks[0].id, -1, NOW).state.drinks.length, 0);
  });
  it('archivia il picco, non il valore già smaltito', () => {
    const s = setSinceLast({ ...addDrink(fresh(), beer, NOW).state, duration: 0 }, 10, NOW);
    assert.equal(stateBac(s, NOW).bac, 0);
    const done = startNewSession(s, NOW);
    near(done.history[0].peakBac, 16 / (75 * 0.73));
    assert.equal(done.drinks.length, 0);
    assert.equal(startNewSession(done, NOW).history.length, 1);
  });
});

describe('dati non fidati', () => {
  it('scarta drink e tasti rapidi malformati', () => {
    const bad = [null, 1, 'x', [], {}, { ...beer }, { ...beer, quantity: -1 }, { ...beer, abv: 500, quantity: 1 }, { ...beer, volumeML: 'x', quantity: 1 }];
    assert.deepEqual(parseDrinks(bad), []);
    assert.deepEqual(parseDrinks(null), []);
    assert.equal(parseDrinks([{ ...beer, quantity: 2 }]).length, 1);
    assert.equal(parsePresets([{ ...beer, iconName: '__proto__' }])[0].iconName, 'cocktail');
  });
  it('accetta i backup vecchi e ricostruisce il rischio mancante', () => {
    const s = parseSession({ id: 'x', date: '1 gen 2026', drinks: [{ ...beer, quantity: 1 }], peakBac: 1 });
    near(s!.riskPeak, 11.02, 0.01);
    assert.equal(parseSession({ id: 'x', date: 'd', drinks: [], peakBac: '<b>' }), null);
    assert.equal(parseSession({ id: 'x', date: 'd', drinks: {}, peakBac: 1 }), null);
  });
  it('unisce gli storici senza doppioni', () => {
    const [a] = parseHistory([{ id: 'a', date: 'd', drinks: [], peakBac: 1 }]);
    assert.equal(mergeHistory([a], [a]).length, 1);
  });
  it('neutralizza formule e virgolette nel CSV', () => {
    assert.equal(csvCell('=HYPERLINK("http://x")'), `"'=HYPERLINK(""http://x"")"`);
    assert.equal(csvCell(' @SUM(A1)'), `"' @SUM(A1)"`);
    assert.equal(csvCell('Birra; media'), '"Birra; media"');
    const csv = historyToCSV([{ id: 'a', date: 'd', drinks: [{ ...beer, quantity: 2 }], peakBac: 1.5, riskPeak: 36.6 }]);
    assert.ok(csv.startsWith('\ufeffID;'));
    assert.match(csv, /;1,50;36,6;"Birra Media x2"/);
  });
  it('ammette nei link tel: solo numeri veri', () => {
    assert.equal(cleanPhone('+39 02 1234567; 02 999'), '+39021234567');
    for (const bad of ['*#06#', '**21*123#', 'javascript:alert(1)', '12', '', null, 118]) assert.equal(cleanPhone(bad), null);
  });
  it('regge risposte Overpass sporche e mette prima i pronto soccorso', () => {
    const here = { lat: 45.46, lon: 9.19 };
    const el = (id: number, lat: unknown, tags: object | undefined) => ({ type: 'node', id, lat, lon: 9.19, tags });
    const list = parseHospitals(
      { elements: [null, {}, el(1, 45.461, { name: 'Clinica' }), el(2, 45.48, { name: 'Con PS', emergency: 'yes' }), el(3, 45.46, { emergency: 'no' }), el(4, 'x', {}), el(5, 48, {}), { type: 'way', id: 6, center: { lat: 45.47, lon: 9.19 } }] },
      here,
    );
    assert.deepEqual(list.map((h) => h.name), ['Con PS', 'Clinica', 'Ospedale senza nome']);
    assert.deepEqual(parseHospitals('boh', here), []);
  });
});

describe('formati ed elenco taxi', () => {
  it('formatta all\'italiana', () => {
    assert.equal(fmtHours(1.75), '1h 45m');
    assert.equal(fmtHours(0.999), '1h');
    assert.equal(fmtRisk(riskOf(0.5)), '3,3x');
    assert.equal(fmtRisk(riskOf(5)), '>400x');
    assert.equal(fmtClock(NOW, 0.5), '23:30');
    assert.equal(fmtClock(NOW, 2), '01:00');
    assert.equal(fmtClock(NOW, 14), 'domani 13:00');
    assert.equal(fmtClock(NOW, 26), 'gio 01:00');
  });
  it('ha numeri di telefono plausibili e trova la città giusta', () => {
    for (const c of TAXI_CITIES) assert.match(c.number, /^0\d{5,10}$/, c.name);
    assert.equal(nearestTaxi({ lat: 45.47, lon: 9.2 })?.city.name, 'Milano');
    assert.equal(nearestTaxi({ lat: 0, lon: 0 }), null);
  });
});
