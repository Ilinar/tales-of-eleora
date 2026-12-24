/**
 * Atak z Zaskoczenia z położenia żetonów i z przebiegu walki: pozycja okna ataku „Atak z Zaskoczenia” (walka/atak.mjs →
 * polozenieAtaku). Bez globali Foundry.
 *
 * Źródło pozycji to skrypt z oceną każdego celu ataku: `true` (cel spełnia warunek), `false` (nie spełnia) albo `null`
 * (nie wiadomo: bez żetonów na mapie albo poza walką, gdy pamięć walki nie istnieje). Pozycja jest zaznaczona sama,
 * gdy któreś źródło spełnia warunek dla któregoś celu. Cel broni się zwykle (`bez`), gdy wszystkie źródła mówią „nie
 * spełnia”; gdy system czegoś nie wie, cel zostaje, a gracz zaznacza pozycję sam (śledzi, nie blokuje).
 *
 * Skrypty z polem `zaskoczenie` (config.SKRYPTY_ATUTOW) to warunki z przebiegu walki:
 * - `pamiec`: warunek pamięci walki atakującego (rules/pamiec.mjs → warunekPamieci): Cios znikąd (pierwszy atak w turze),
 *   Błyskawiczne Natarcie (po tej akcji, przed następnym atakiem), Przewaga (po Zgarnięciu w tej turze);
 * - `zdolnosc`: tylko atak z ramki o tej nazwie (Zaskakujący Cios: Grad Ciosów); bez tej ramki skrypt nie daje pozycji;
 * - `improwizowana`: tylko atak Bronią Improwizowaną (Przewaga); inną bronią skrypt nie daje pozycji;
 * - `nowyCel`: cel, którego postać jeszcze nie atakowała w tej walce (Niespodziewany Strzał; zdarzenie `atak@<cel>`);
 * - `okazyjny`: tylko Atak Okazyjny (Nagły Atak); innym atakiem skrypt nie daje pozycji;
 * - `stanCelu`: cel ma ten stan (Rozwiązanie: Unieruchomiony); pole celu `stany`, bez aktora „nie wiadomo”;
 * - `celZaslona`: cel użył Zasłony (Srebrny Księżyc, skrypt broni); pole celu `zaslania`;
 * - `obok`: cel stoi obok atakującego według mapy (Sowia Pułapka, razem z `pamiec`); pole celu `obok`, bez mapy null;
 * - skrypt z `towarzysz` działa u właściciela, a warunek sprawdza pamięć jego Zwierzęcego Towarzysza (Lot śmierci,
 *   Skrycie): Komenda zapisuje zdarzenie w pamięci towarzysza.
 */

import { SKRYPTY_ATUTOW } from "../config.mjs";

const norm = s => String(s ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pl");

/** Klucz celu w zdarzeniach pamięci: uuid aktora, a bez niego uuid żetonu. */
export const kluczCelu = c => c?.aktor || c?.token || "";

/** Zdarzenie pamięci: atak na ten cel (Niespodziewany Strzał, „pierwszy atak na nowego przeciwnika”). */
export const zdarzenieAtakuNa = klucz => `atak@${klucz}`;

/** Zdarzenia ataku na cele do zapisu w pamięci atakującego (bez powtórzeń i pustych kluczy). */
export const zdarzeniaAtakuNaCele = (cele = []) => [...new Set(cele.map(kluczCelu).filter(Boolean))].map(zdarzenieAtakuNa);

const definicja = s => SKRYPTY_ATUTOW[s?.skrypt]?.zaskoczenie ?? null;

/** Czy skrypt to warunek Ataku z Zaskoczenia z przebiegu walki działający u właściciela w ataku towarzysza. */
export const skryptTowarzysza = s => !!definicja(s) && !!SKRYPTY_ATUTOW[s.skrypt]?.towarzysz;

/** Czy Zwierzęcy Towarzysz musi zapisywać zdarzenia w pamięci walki, bo jego właściciel ma skrypt z `towarzysz`. */
export const pamiecTowarzysza = (skryptyWlascicieli = []) => skryptyWlascicieli.some(skryptTowarzysza);

/**
 * Skrypty z warunkiem z przebiegu walki dla tego ataku: własne skrypty atakującego (bez skryptów „dla towarzysza”)
 * i skrypty „dla towarzysza” jego właścicieli, ze źródłem z imieniem właściciela.
 * @param {object[]} wlasne  skrypty atakującego
 * @param {{nazwa: string, skrypty: object[]}[]} [wlasciciele]  właściciele atakującego Zwierzęcego Towarzysza
 */
export function skryptyPrzebiegu(wlasne = [], wlasciciele = []) {
  return [...wlasne.filter(s => definicja(s) && !skryptTowarzysza(s)),
    ...wlasciciele.flatMap(w => (w.skrypty ?? []).filter(skryptTowarzysza).map(s => ({ ...s, zrodlo: `${s.zrodlo} (${w.nazwa})` })))];
}

/**
 * Źródła pozycji z przebiegu walki.
 * @param {object[]} skrypty  wynik skryptyPrzebiegu
 * @param {object} o
 * @param {((w: object) => boolean)|null} o.warunek  warunek pamięci atakującego (actor.warunekZdarzen); null poza walką
 * @param {((zdarzenie: string, okres: string) => number)|null} o.licznik  licznik zdarzeń atakującego; null poza walką
 * @param {string} [o.zdolnosc]  nazwa ramki, z której jest atak
 * @param {boolean} [o.improwizowana]  atak Bronią Improwizowaną
 * @param {boolean} [o.okazyjny]  Atak Okazyjny
 * @param {{aktor?: string, token?: string, stany?: object|null, zaslania?: boolean|null, obok?: boolean|null}[]} [o.cele]
 *   `stany`: stany celu (null bez aktora), `zaslania`: cel użył Zasłony, `obok`: cel obok atakującego (null bez mapy)
 * @returns {{zrodlo: string, cele: (boolean|null)[]}[]}  ocena każdego celu (bez celów: jedna ocena)
 */
export function zrodlaZPrzebiegu(skrypty = [], { warunek = null, licznik = null, zdolnosc = "", improwizowana = false, okazyjny = false, cele = [] } = {}) {
  const ile = Math.max(1, cele.length);
  const wynik = [];
  for (const s of skrypty) {
    const d = definicja(s);
    if (!d) continue;
    if (d.zdolnosc && norm(d.zdolnosc) !== norm(zdolnosc)) continue;
    if (d.improwizowana && !improwizowana) continue;
    if (d.okazyjny && !okazyjny) continue;
    let oceny;
    if (d.nowyCel) {
      oceny = Array.from({ length: ile }, (_, i) => {
        const k = kluczCelu(cele[i]);
        return licznik && k ? licznik(zdarzenieAtakuNa(k), "walka") === 0 : null;
      });
    } else if (d.pamiec) {
      const tak = warunek ? !!warunek(d.pamiec) : null;
      oceny = Array(ile).fill(tak);
    } else oceny = Array(ile).fill(true);
    // Warunki celu łączone z warunkiem pamięci: oba muszą być spełnione; „nie wiadomo” zostaje, gdy żaden nie mówi „nie”.
    const celu = (i, f) => { const c = cele[i]; const v = c ? f(c) : null; return v === undefined ? null : v; };
    const i2 = (a, b) => (a === false || b === false ? false : a === null || b === null ? null : true);
    if (d.stanCelu) oceny = oceny.map((o, i) => i2(o, celu(i, c => (c.stany ? !!c.stany[d.stanCelu] : null))));
    if (d.celZaslona) oceny = oceny.map((o, i) => i2(o, celu(i, c => (c.zaslania ?? null))));
    if (d.obok) oceny = oceny.map((o, i) => i2(o, celu(i, c => (c.obok ?? null))));
    wynik.push({ zrodlo: s.zrodlo ?? "", cele: oceny });
  }
  return wynik;
}

/**
 * Pozycja okna „Atak z Zaskoczenia” ze źródeł (położenie i przebieg walki); null bez źródeł.
 * @param {{zrodlo: string, cele: (boolean|null)[]}[]} zrodla
 * @returns {{aktywne: boolean, bez: Set<number>, zrodlo: string}|null}  `bez`: numery celów, które bronią się zwykle
 */
export function pozycjaZaskoczenia(zrodla = []) {
  if (!zrodla.length) return null;
  const ile = Math.max(1, ...zrodla.map(z => z.cele.length));
  const bez = new Set();
  for (let i = 0; i < ile; i++) if (zrodla.every(z => z.cele[i] === false)) bez.add(i);
  const spelniaja = zrodla.filter(z => z.cele.some(x => x === true));
  const nazwy = l => [...new Set(l.map(z => z.zrodlo).filter(Boolean))].join(", ");
  return { aktywne: spelniaja.length > 0, bez, zrodlo: nazwy(spelniaja) || nazwy(zrodla) };
}

/**
 * Mordercze strzały (Stalomiot, skrypt `morderczeStrzaly`): Krwawiący przeciwnik jest dla tej postaci Oznaczony.
 * @returns {object|null}  skrypt, gdy cel liczy się z niego jako Oznaczony
 */
export function oznaczenieZKrwawienia(skrypty = [], celKrwawi = false) {
  if (!celKrwawi) return null;
  return skrypty.find(s => s.skrypt === "morderczeStrzaly") ?? null;
}
