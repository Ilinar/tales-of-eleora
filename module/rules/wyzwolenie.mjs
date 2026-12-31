/**
 * Wyzwolenie (strona zasad, „Walka” → „Wyzwolenie”, „Unieruchomienie”): kto trzyma postać, jaka jest Trudność i co się
 * zmienia po teście. Bez globali Foundry; zapis robi documents/actor.mjs, a okna i przyciski walka/wyzwolenie.mjs.
 *
 * Unieruchomienie: każda trzymająca postać to osobna grupa z własną Siłą (Trudnością). „Jeśli kilka efektów Unieruchomienia
 * ma jedno źródło, wyrywasz się ze wszystkich na raz”, więc test dotyczy jednej grupy.
 * Przerażenie i Szał: jedna grupa dla całego stanu (Hart, config.STANY → `wyzwolenie`).
 *
 * Dane stanu na postaci (`dane`):
 * - `osobny`: stan nałożony osobno (ikona) albo null: { poziom, zrodla: [{ sprawca, ile, sila }] };
 * - `efekty`: efekty czasowe: [{ id, sprawca, system: { aktywna, stany: [{ stan, poziom, sila, sprawca, bezPoziomu }] } }],
 *   gdzie `sprawca` efektu zastępuje brak sprawcy we wpisie (efekty sprzed tego pola).
 * `sprawca` to uuid świata, „” = nieznany. `sila` 0 = nieznana.
 */
import { STANY } from "../config.mjs";

const n = v => Math.max(0, Math.floor(Number(v) || 0));

/** Czy stan kończy się testem Hartu (Przerażenie, Szał): wszystkie źródła to wtedy jedna grupa. */
export const wspolnaTrudnosc = stan => n(STANY[stan]?.wyzwolenie) > 0;

/* ---------- Źródła stanu nałożonego osobno ---------- */

/** Mapa { uuid: ile } z flagi sprzed listy źródeł; Foundry rozbijało w niej uuid na zagnieżdżone pola ({Actor: {id: 1}}). */
const splaszcz = (o, przed = "") => Object.entries(o ?? {}).flatMap(([k, v]) => v && typeof v === "object" ? splaszcz(v, `${przed}${k}.`) : [[`${przed}${k}`, n(v)]]);

/** Źródła z flag ikony stanu: lista `zrodla`, a przy starszym wpisie mapa `sprawcy` (bez Siły). */
export const zrodlaZFlag = (zrodla, sprawcy) => (Array.isArray(zrodla) ? zrodla.map(z => ({ sprawca: z?.sprawca ?? "", ile: n(z?.ile), sila: n(z?.sila) }))
  : splaszcz(sprawcy).map(([sprawca, ile]) => ({ sprawca, ile, sila: 0 }))).filter(z => z.ile > 0);

/** { uuid: ile poziomów } ze źródeł, których sprawcę znamy (rules/sprawcy.mjs). */
export const sprawcyZeZrodel = (zrodla = []) => Object.fromEntries((zrodla ?? []).filter(z => z.sprawca).map(z => [z.sprawca, z.ile]));

/** Źródła z dopisanym nałożeniem: ten sam sprawca dostaje więcej poziomów, a jego Siła liczy się od nowa („Trudność resetuje się”). */
export function dodajZrodlo(zrodla = [], { sprawca = "", ile = 1, sila = 0 } = {}) {
  const lista = (zrodla ?? []).map(z => ({ ...z }));
  const jest = lista.find(z => (z.sprawca ?? "") === sprawca);
  if (!jest) return [...lista, { sprawca, ile: n(ile), sila: n(sila) }];
  jest.ile = n(jest.ile) + n(ile);
  jest.sila = n(sila);
  return lista;
}

/** Źródła po spadku stanu do `poziom`: najpierw znikają poziomy bez sprawcy, potem najnowsze. */
export function przytnijZrodla(zrodla = [], poziom = 0) {
  const lista = (zrodla ?? []).map(z => ({ ...z, ile: n(z.ile) }));
  let nadmiar = lista.reduce((s, z) => s + z.ile, 0) - n(poziom);
  const kolejnosc = [...lista.filter(z => !z.sprawca), ...lista.filter(z => z.sprawca).reverse()];
  for (const z of kolejnosc) {
    if (nadmiar <= 0) break;
    const ile = Math.min(z.ile, nadmiar);
    z.ile -= ile;
    nadmiar -= ile;
  }
  return lista.filter(z => z.ile > 0);
}

/** Źródła stanu nałożonego osobno razem z poziomami, których sprawcy system nie zna (menu żetonu). */
function zrodlaOsobnego(osobny) {
  if (!osobny || !(n(osobny.poziom) > 0)) return [];
  const znane = (osobny.zrodla ?? []).filter(z => n(z.ile) > 0).map(z => ({ sprawca: z.sprawca ?? "", ile: n(z.ile), sila: n(z.sila) }));
  const reszta = n(osobny.poziom) - znane.reduce((s, z) => s + z.ile, 0);
  if (reszta <= 0) return znane;
  const bez = znane.find(z => !z.sprawca);
  if (bez) { bez.ile += reszta; return znane; }
  return [...znane, { sprawca: "", ile: reszta, sila: 0 }];
}

/** Wpis stanu w efekcie, który wzmacnia Unieruchomienie z nieznanego źródła (Pętanie): należy do niego, nie do właściciela efektu. */
export const NIEZNANY_SPRAWCA = "nieznany";

const sprawcaWpisu = (efekt, wpis) => wpis?.sprawca === NIEZNANY_SPRAWCA ? "" : wpis?.sprawca || efekt?.sprawca || "";
const wpisyStanu = (efekt, stan) => efekt?.system?.aktywna === false ? []
  : (efekt?.system?.stany ?? []).filter(s => s?.stan === stan && n(s.poziom) > 0);

/* ---------- Grupy ---------- */

/**
 * Kto trzyma postać w tym stanie i z jaką Trudnością, od najsilniejszego.
 * @returns {{sprawca: string, sila: number}[]}  `sila` 0: nieznana
 */
export function grupyStanu(stan, { osobny = null, efekty = [] } = {}) {
  const wspolna = wspolnaTrudnosc(stan), domyslna = wspolna ? n(STANY[stan].wyzwolenie) : 0;
  const grupy = new Map();
  const dodaj = (sprawca, sila) => {
    const klucz = wspolna ? "" : sprawca;
    grupy.set(klucz, Math.max(grupy.get(klucz) ?? 0, n(sila) || domyslna));
  };
  for (const z of zrodlaOsobnego(osobny)) dodaj(z.sprawca, z.sila);
  for (const e of efekty ?? []) for (const s of wpisyStanu(e, stan)) dodaj(sprawcaWpisu(e, s), s.sila);
  return [...grupy].map(([sprawca, sila]) => ({ sprawca, sila })).sort((a, b) => b.sila - a.sila);
}

const nalezy = (stan, sprawca, czyj) => wspolnaTrudnosc(stan) || czyj === sprawca;

/**
 * Udane Wyzwolenie: co zdjąć. Znika wszystko od tego sprawcy, a reszta zostaje.
 * @returns {{osobny: {poziom: number, zrodla: object[]}|null, efekty: {id: string, stany: object[]}[]}}
 *   `osobny` null: bez zmian; `efekty`: nowe listy stanów
 */
export function planZdjecia(stan, { osobny = null, efekty = [] } = {}, sprawca = "") {
  const zrodla = zrodlaOsobnego(osobny), zostaje = zrodla.filter(z => !nalezy(stan, sprawca, z.sprawca));
  const poziom = Math.min(n(osobny?.poziom), zostaje.reduce((s, z) => s + z.ile, 0));
  return {
    osobny: zostaje.length < zrodla.length ? { poziom, zrodla: zostaje } : null,
    efekty: (efekty ?? []).filter(e => wpisyStanu(e, stan).some(s => nalezy(stan, sprawca, sprawcaWpisu(e, s))))
      .map(e => ({ id: e.id, stany: e.system.stany.filter(s => s?.stan !== stan || !nalezy(stan, sprawca, sprawcaWpisu(e, s))) }))
  };
}

/**
 * Nieudane Wyzwolenie: Trudność tej grupy spada o `ile`. `trudnosc` > 0: Trudność podana w oknie testu, gdy system jej
 * nie znał albo gracz wpisał inną. Słabsze źródło z tej grupy nie rośnie: ma najwyżej tyle, ile miało.
 * @returns {{przed: number, po: number, osobny: {poziom: number, zrodla: object[]}|null, efekty: {id: string, stany: object[]}[]}|null}
 *   null: Trudność nieznana albo tej grupy już nie ma; `po` 0: postać się wyzwala (planZdjecia)
 */
export function planTrudnosci(stan, dane = {}, sprawca = "", { ile = 0, trudnosc = 0 } = {}) {
  const grupa = grupyStanu(stan, dane).find(g => nalezy(stan, sprawca, g.sprawca));
  const przed = grupa ? n(trudnosc) || grupa.sila : 0;
  if (!(przed > 0)) return null;
  const po = Math.max(0, przed - n(ile));
  const zrodla = zrodlaOsobnego(dane.osobny);
  const zmien = zrodla.some(z => nalezy(stan, sprawca, z.sprawca));
  const domyslna = n(STANY[stan]?.wyzwolenie);
  const nowa = sila => {
    const byla = n(sila) || domyslna;
    return byla > 0 && byla < grupa.sila ? Math.min(byla, po) : po;
  };
  return {
    przed, po,
    osobny: zmien ? { poziom: n(dane.osobny.poziom), zrodla: zrodla.map(z => nalezy(stan, sprawca, z.sprawca) ? { ...z, sila: nowa(z.sila) } : z) } : null,
    efekty: (dane.efekty ?? []).filter(e => wpisyStanu(e, stan).some(s => nalezy(stan, sprawca, sprawcaWpisu(e, s))))
      .map(e => ({ id: e.id, stany: e.system.stany.map(s => s?.stan === stan && nalezy(stan, sprawca, sprawcaWpisu(e, s)) ? { ...s, sila: nowa(s.sila) } : s) }))
  };
}

/* ---------- Iluzja ---------- */

/** Nazwa wpisu z Trudnością: „Iluzja (Trudność 2)”; nazwa zmieniona przez MG zostaje, zmienia się tylko liczba. */
export const nazwaIluzji = (nazwa = "Iluzja", trudnosc = 0) => `${String(nazwa).replace(/\s*\(Trudność \d+\)\s*$/, "") || "Iluzja"} (Trudność ${n(trudnosc)})`;

/* ---------- Przyciski pod testem ---------- */

/**
 * Ramki pod testem Wyzwolenia: po udanym teście zdjęcie efektu, po nieudanym niższa Trudność. Obie działają tylko na samą
 * postać. `trudnosc` 0: liczy się Trudność zapisana na postaci.
 * @param {{uuid: string, nazwa: string, img?: string, stan: string, sprawca?: string, wpis?: string, tytul: string,
 *   przycisk: string, napis: string, tytulPorazki: string, przyciskPorazki: string, napisPorazki: string}} o
 *   `napis`: co stoi w miejscu przycisku po kliknięciu; `stan`: klucz STANY albo „iluzja” (wtedy `wpis`:
 *   id efektu z zapamiętaną Trudnością albo „”)
 */
export function ramkiWyzwolenia({ uuid, nazwa, img = "", stan, sprawca = "", wpis = "", tytul, przycisk, napis, tytulPorazki, przyciskPorazki, napisPorazki }) {
  const wspolne = { img, aktor: uuid, zrodlo: nazwa, tury: 0, koniec: "turaCelu", liczy: uuid, coIle: 1, efekty: [], stany: [],
    obrazenia: [], cele: [{ aktor: uuid, nazwa }], tylkoCele: true };
  const dane = { stan, sprawca, wpis, trudnosc: 0 };
  return [
    // Bez zapamiętanej Iluzji nie ma czego zdjąć: przycisk pokaże się dopiero, gdy ta karta zapisała wpis, a wynik zmienił
    // się potem na udany (walka/efekty-czasowe.mjs → stanKarty).
    { ...wspolne, nazwa: tytul, przycisk, napis, klucz: `wyzwolenie:${uuid}`, wyzwolenie: { ...dane } },
    { ...wspolne, nazwa: tytulPorazki, przycisk: przyciskPorazki, napis: napisPorazki, klucz: `wyzwolenie-porazka:${uuid}`, poPorazce: true, zmianaSily: "sukcesy", wyzwolenie: { ...dane } }
  ];
}
