/**
 * Pamięć walki: co postać już zrobiła albo otrzymała w tej walce (pierwsze trafienie, pierwszy poziom stanu,
 * trafienia od jednego atakującego w turze, trafienia Tysiącem Cięć). Zapis jest we fladze aktora razem z id walki,
 * więc w nowej walce zaczyna się od zera, a poza trwającą walką pamięci nie ma (atuty z pamięcią wtedy nie działają).
 * Bez globali Foundry; odczyt i zapis robi aktor (documents/actor.mjs).
 *
 * We fladze jako tekst JSON (zapis jednym update zastępuje całość, zamiast scalać ze starą pamięcią).
 * Kształt: { walka, stany: {krwawienie: 1}, pierwsze: {pancerz: true}, tura: {klucz, od: {uuid: 2}}, tysiacCiec: {uuid: 1},
 *   zdarzenia: {tura: {klucz, ile}, runda: {klucz, ile}} }
 * Trafienia (`tura`, `tysiacCiec`) zapisuje trafiony, z uuid atakującego: zapisuje je ten, kto zadaje obrażenia
 * z karty ataku, a on ma prawo zmieniać trafionego.
 */

const n = v => Number(v) || 0;

/** Flaga pamięci (tekst JSON) jako obiekt; zepsuty albo pusty zapis = brak pamięci. */
export function odczytajPamiec(flaga) {
  if (!flaga) return null;
  if (typeof flaga === "object") return flaga;
  try { return JSON.parse(flaga); } catch { return null; }
}

/** Pamięć dla tej walki: zapis z innej walki się nie liczy. `walka`: id trwającej walki; poza walką null. */
export const pamiecWalki = (flaga, walka = "") => !walka ? null : flaga?.walka === walka ? flaga : { walka };

/** Klucz tury do liczenia trafień w jednej turze; null poza trwającą walką. */
export const kluczTury = walka => walka?.started ? `${walka.id}|${walka.round}|${walka.turn}` : null;

/** Klucz rundy (wszystkie tury jednej rundy); null poza trwającą walką. */
export const kluczRundy = walka => walka?.started ? `${walka.id}|${walka.round}` : null;

/**
 * Zdarzenia własne postaci w tej turze i rundzie (np. „okrzyk”, „unik”, „zdolnosc:grad ciosów”): ile razy zaszły.
 * Kształt w pamięci: `zdarzenia: { tura: {klucz, ile: {okrzyk: 2}}, runda: {klucz, ile: {...}} }`; licznik z innej
 * tury albo rundy się nie liczy. Poza walką (bez pamięci albo kluczy) nic się nie zapisuje.
 * @param {object|null} pamiec
 * @param {string[]} zdarzenia  klucze zdarzeń
 * @param {{tura: string|null, runda: string|null}} klucze  kluczTury i kluczRundy
 * @returns {object|null}  nowa pamięć
 */
export function zapiszZdarzenia(pamiec, zdarzenia, { tura, runda }) {
  if (!pamiec || !zdarzenia?.length) return pamiec;
  const dodaj = (okres, klucz) => {
    if (!klucz) return pamiec.zdarzenia?.[okres];
    const stare = pamiec.zdarzenia?.[okres]?.klucz === klucz ? pamiec.zdarzenia[okres].ile ?? {} : {};
    const ile = { ...stare };
    for (const z of new Set(zdarzenia)) ile[z] = n(ile[z]) + 1;
    return { klucz, ile };
  };
  return { ...pamiec, zdarzenia: { ...pamiec.zdarzenia, tura: dodaj("tura", tura), runda: dodaj("runda", runda) } };
}

/** Ile razy zdarzenie zaszło w tej turze („tura”) albo rundzie („runda”); 0 poza walką albo w nowej turze. */
export function ileZdarzen(pamiec, zdarzenie, okres, klucze) {
  const wpis = pamiec?.zdarzenia?.[okres];
  return wpis && klucze?.[okres] && wpis.klucz === klucze[okres] ? n(wpis.ile?.[zdarzenie]) : 0;
}

/**
 * Pierwsze poziomy stanu w walce, których postać nie dostaje (efekt `pierwszyStan`, Zaszczytne Blizny).
 * @param {object[]} efekty  efekty atutów postaci
 * @param {object|null} pamiec  pamiecWalki (null poza walką: nic nie znika)
 * @param {string} stan
 * @param {number} poziom    ile poziomów ma się nałożyć
 * @returns {{poziom: number, zignorowane: number, zrodlo: string, pamiec: object|null}}  `poziom`: ile się nakłada
 */
export function pierwszyStan(efekty, pamiec, stan, poziom) {
  const bez = { poziom: n(poziom), zignorowane: 0, zrodlo: "", pamiec };
  if (!pamiec) return bez;
  const lista = efekty.filter(e => e.rodzaj === "pierwszyStan" && e.cel === stan);
  const limit = lista.reduce((a, e) => a + Math.max(0, n(e.wartosc)), 0);
  const juz = n(pamiec.stany?.[stan]);
  const zignorowane = Math.min(Math.max(0, n(poziom)), Math.max(0, limit - juz));
  if (!zignorowane) return bez;
  return {
    poziom: n(poziom) - zignorowane, zignorowane, zrodlo: lista.map(e => e.zrodlo).filter(Boolean).join(", "),
    pamiec: { ...pamiec, stany: { ...pamiec.stany, [stan]: juz + zignorowane } }
  };
}

/**
 * Premia przy pierwszym trafieniu w walce (efekt `pierwszeTrafienie`): `pancerz` przy otrzymanym, `obrazenia` przy
 * zadanym. Po wykorzystaniu (zuzyjPierwsze) już nie działa w tej walce. Efekt wyłączony (`zawsze: false` bez
 * włączonej sytuacji na karcie) się nie liczy.
 * @returns {{wartosc: number, zrodlo: string}}
 */
export function premiaPierwszegoTrafienia(efekty, pamiec, cel) {
  if (!pamiec || pamiec.pierwsze?.[cel]) return { wartosc: 0, zrodlo: "" };
  const lista = efekty.filter(e => e.rodzaj === "pierwszeTrafienie" && e.cel === cel && e.zawsze !== false);
  return { wartosc: lista.reduce((a, e) => a + n(e.wartosc), 0), zrodlo: lista.map(e => e.zrodlo).filter(Boolean).join(", ") };
}

export const zuzyjPierwsze = (pamiec, cel) => pamiec && ({ ...pamiec, pierwsze: { ...pamiec.pierwsze, [cel]: true } });

/**
 * Trafienie otrzymane przez postać (obrażenia zadane z karty ataku).
 * @param {object|null} pamiec  pamięć trafionego
 * @param {{od: string, tura: string|null, tysiacCiec?: boolean}} t  uuid atakującego, klucz tury (kluczTury)
 * @returns {{pamiec: object|null, wTurze: number}}  `wTurze`: które to trafienie od tego atakującego w tej turze
 */
export function zapiszTrafienie(pamiec, { od, tura, tysiacCiec = false }) {
  if (!pamiec || !od) return { pamiec, wTurze: 0 };
  let p = pamiec, wTurze = 0;
  if (tura) {
    const odKogo = p.tura?.klucz === tura ? p.tura.od ?? {} : {};
    wTurze = n(odKogo[od]) + 1;
    p = { ...p, tura: { klucz: tura, od: { ...odKogo, [od]: wTurze } } };
  }
  if (tysiacCiec) p = { ...p, tysiacCiec: { ...p.tysiacCiec, [od]: n(p.tysiacCiec?.[od]) + 1 } };
  return { pamiec: p, wTurze };
}

/** Wcześniejsze trafienia postaci Tysiącem Cięć od tego atakującego w tej walce (tyle obrażeń więcej). */
export const trafieniaTysiacaCiec = (pamiec, od) => n(pamiec?.tysiacCiec?.[od]);

/** Rozpruwanie: krwawienie po drugim trafieniu od tego samego atakującego w jednej turze. */
export const ROZPRUWANIE = { trafien: 2, poziom: 1, tury: 3 };
