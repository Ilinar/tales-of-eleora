/**
 * Położenie żetonów na mapie (podręcznik, „Walka”: sąsiedztwo, Flankowanie, Osaczenie, zasięg broni). Bez globali
 * Foundry: żeton to prostokąt w polach siatki `{x, y, w, h}` (lewy górny róg i rozmiar), a siatka to
 * `{typ, metryNaPole}`. Klej z Foundry jest w walka/polozenie.mjs.
 *
 * - Siatka kwadratowa (`kwadrat`): sąsiednie są pola stykające się bokiem albo rogiem; odległość liczy się w polach
 *   po skosie tak samo jak prosto (pole obok = 1, przez jedno puste pole = 2).
 * - Bez siatki (`brak`) i siatka heksagonalna (`heks`): odległość od środków żetonów (dla większych żetonów pomniejszona
 *   o ich rozmiar), sąsiednie są żetony bliżej niż 1,5 pola, a flanka liczy się z kąta.
 */

import { LICZNIKI_ZDARZEN } from "../config.mjs";

export const SIATKA_KWADRATOWA = "kwadrat";

/** Najmniej przeciwników na sąsiednich polach, żeby postać była Osaczona (podręcznik, „Osaczenie”). */
export const PROG_OSACZENIA = 4;

/**
 * „Za każdy metr między tobą a twoim przeciwnikiem” (Druga linia): liczymy puste pola między żetonami, więc przeciwnik
 * obok to 0 m, a przez jedno pole 1 m. Zmiana na `false` liczy pełną odległość (przeciwnik obok = 1 m).
 */
export const METRY_MIEDZY_BEZ_POLA = true;

/** Bez siatki: żetony bliżej niż tyle pól (od środków, po odjęciu rozmiaru) sąsiadują; pole po skosie (1,41) też. */
const SASIEDZTWO_BEZ_SIATKI = 1.5;

/** Kąty flanki bez siatki: naprzeciw atakującego ±22,5° to Pełna Flanka, dalej do ±67,5° Półflanka (jak na kratce). */
const KAT_PELNEJ = 157.5, KAT_POL = 112.5;

const n = v => Number(v) || 0;
const kwadrat = siatka => (siatka?.typ ?? SIATKA_KWADRATOWA) === SIATKA_KWADRATOWA;
/** Środek żetonu; rozmiar 0 albo brak rozmiaru liczy się jak 1 pole (żeton 0,5 ma środek w połowie swojego boku). */
const bok = v => n(v) > 0 ? n(v) : 1;
const srodek = t => ({ x: n(t.x) + bok(t.w) / 2, y: n(t.y) + bok(t.h) / 2 });
/** Prostokąt na kratce: zaokrąglony do całych pól, rozmiar co najmniej 1. */
const naKratce = t => ({ x: Math.round(n(t.x)), y: Math.round(n(t.y)), w: Math.max(1, Math.round(n(t.w) || 1)), h: Math.max(1, Math.round(n(t.h) || 1)) });

/**
 * Odległość dwóch żetonów w polach. Kratka: najmniejsza liczba kroków (także po skosie) z pola jednego żetonu na pole
 * drugiego; żetony obok siebie to 1, nakładające się 0. Bez siatki: odległość środków pomniejszona o rozmiar żetonów.
 * @param {{x:number, y:number, w:number, h:number}} a
 * @param {{x:number, y:number, w:number, h:number}} b
 * @param {{typ?: string}} [siatka]
 */
export function odleglosc(a, b, siatka = {}) {
  if (kwadrat(siatka)) {
    const p = naKratce(a), q = naKratce(b);
    const dx = Math.max(q.x - (p.x + p.w), p.x - (q.x + q.w));
    const dy = Math.max(q.y - (p.y + p.h), p.y - (q.y + q.h));
    if (dx < 0 && dy < 0) return 0;
    return Math.max(dx, dy, 0) + 1;
  }
  const sa = srodek(a), sb = srodek(b);
  const os = (d, r1, r2) => Math.max(0, Math.abs(d) - (Math.max(1, n(r1)) - 1) / 2 - (Math.max(1, n(r2)) - 1) / 2);
  return Math.hypot(os(sa.x - sb.x, a.w, b.w), os(sa.y - sb.y, a.h, b.h));
}

/** Czy żetony sąsiadują (stoją na sąsiednich polach albo się nakładają). */
export const sasiaduja = (a, b, siatka = {}) => kwadrat(siatka) ? odleglosc(a, b, siatka) <= 1 : odleglosc(a, b, siatka) < SASIEDZTWO_BEZ_SIATKI;

/**
 * Czy żetony stoją na tym samym polu (Wężowa Flanka: wąż Opleciony wokół właściciela). Kratka: pola żetonów się nakładają;
 * bez siatki i na heksach środki są bliżej niż pół pola (po odjęciu rozmiaru).
 */
export const naTymPolu = (a, b, siatka = {}) => kwadrat(siatka) ? odleglosc(a, b, siatka) === 0 : odleglosc(a, b, siatka) < 0.5;

/** Jednostki sceny, które są metrami (pole „jednostki siatki” sceny, małe litery). */
const JEDNOSTKI_METRY = ["m", "m.", "metr", "metry", "metrów", "metrow", "meter", "meters", "metre", "metres"];

/**
 * Metry na jedno pole sceny. Zasady liczą odległość w metrach i polach zamiennie (1 pole = 1 m), więc scena w metrach
 * daje swoją skalę, a scena w innych jednostkach (stopy, puste pole) liczy się jak w zasadach: 1 pole = 1 m.
 * @param {number} odleglosc  odległość jednego pola (grid.distance)
 * @param {string} jednostki  jednostki sceny (grid.units)
 */
export function metryNaPoleSceny(odleglosc, jednostki) {
  const d = n(odleglosc);
  return d > 0 && JEDNOSTKI_METRY.includes(String(jednostki ?? "").trim().toLowerCase()) ? d : 1;
}

/**
 * Odległość zmierzona w jednostkach sceny (canvas.grid.measurePath(...).distance) w metrach: liczba pól (odległość
 * przez odległość jednego pola) razy metry na pole (metryNaPoleSceny). Scena w stopach (pole 5 ft): 30 ft = 6 pól = 6 m.
 * @param {number} odleglosc  odległość w jednostkach sceny
 * @param {number} pole       odległość jednego pola (grid.distance)
 * @param {string} jednostki  jednostki sceny (grid.units)
 */
export function metryZJednostekSceny(odleglosc, pole, jednostki) {
  const p = n(pole) > 0 ? n(pole) : 1;
  return n(odleglosc) / p * metryNaPoleSceny(pole, jednostki);
}

/** Pola na metry (zwykle 1 pole = 1 m; skalę podaje scena, metryNaPoleSceny). */
export const naMetry = (pola, siatka = {}) => n(pola) * (n(siatka.metryNaPole) || 1);

/** Metry między żetonami dla „za każdy metr między tobą a przeciwnikiem” (METRY_MIEDZY_BEZ_POLA). */
export function metryMiedzy(a, b, siatka = {}) {
  const pola = odleglosc(a, b, siatka);
  return Math.max(0, Math.round(naMetry(METRY_MIEDZY_BEZ_POLA ? pola - 1 : pola, siatka) * 10) / 10);
}

/**
 * Zasięg broni w metrach z pola `zasieg` (tekst, np. „1”, „2”, „3 m”): pierwsza liczba; null bez liczby.
 * @param {string|number} tekst
 */
export function zasiegBroni(tekst) {
  const m = String(tekst ?? "").replace(",", ".").match(/\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

/**
 * Czy cel jest w zasięgu broni białej: odległość w polach razy metry na pole nie większa niż zasięg.
 * Bez siatki z zapasem pół pola (żetony rzadko stoją dokładnie co pole). Sąsiad jest zawsze w zasięgu (także na scenie,
 * na której pole ma więcej niż 1 m).
 * @param {number} zasieg  metry (zasięg broni z premiami)
 */
export function wZasiegu(a, b, zasieg, siatka = {}) {
  if (sasiaduja(a, b, siatka)) return true;
  const pola = odleglosc(a, b, siatka);
  const zapas = kwadrat(siatka) ? 0 : 0.5;
  return naMetry(pola, siatka) <= n(zasieg) + naMetry(zapas, siatka) + 1e-6;
}

/**
 * Premia do zasięgu broni białej z efektów `statystyka: zasiegWrecz` (Daleki Zasięg, Ciężka Kawaleria, Szyja Czapli).
 * Efekt z `rodzajBroni` działa tylko przy broni tego rodzaju; `zawsze: false` tylko przy włączonej sytuacji na karcie.
 * @param {object[]} efekty  efekty postaci (system.atuty)
 * @param {string[]} rodzaje  rodzaje broni ataku
 */
export function zasiegZAtutow(efekty = [], rodzaje = []) {
  return efekty.filter(e => e.rodzaj === "statystyka" && e.cel === "zasiegWrecz" && e.zawsze !== false)
    .filter(e => !e.rodzajBroni || rodzaje.includes(e.rodzajBroni))
    .reduce((s, e) => s + n(e.wartosc), 0);
}

/**
 * Żetony, które liczą się na mapie: bez ukrytych przez MG (także u MG, żeby gracz i MG widzieli to samo). Dotyczy
 * sąsiedztwa, flanki, Osaczenia i podpowiedzi celów; atakujący i wskazane cele liczą się zawsze.
 * @param {{hidden?: boolean}[]} zetony  dokumenty żetonów albo obiekty z polem `document`
 */
export const widoczneZetony = (zetony = []) => zetony.filter(t => !(t?.document ?? t)?.hidden);

/** Strona z nastawienia żetonu (disposition): 1 przyjazny, −1 wrogi (także ukryty, −2), 0 neutralny. */
export const stronaNastawienia = nastawienie => Math.sign(Math.max(-1, Number(nastawienie) || 0));

/**
 * Wrogowie postaci według nastawienia żetonów: ci o nastawieniu przeciwnym (wrogie wobec przyjaznego i odwrotnie,
 * ukryte liczą się jak wrogie). Neutralna postać nie ma wrogów. Zasięgu wzroku system nie sprawdza.
 * @template T
 * @param {number} moje  nastawienie żetonu postaci
 * @param {T[]} inni
 * @param {(x: T) => number} nastawienie  nastawienie innego (domyślnie pole `disposition`)
 * @returns {T[]}
 */
export function wrogowie(moje, inni = [], nastawienie = x => x?.disposition) {
  const s = stronaNastawienia(moje);
  return s ? inni.filter(x => stronaNastawienia(nastawienie(x)) === -s) : [];
}

/**
 * Flanka w oknie ataku: z mapy albo Pełna z Przynęty (Sokolnik) lub ze stanu Flankowanie celu (Omamienie), wtedy
 * lepsza z nich. `zPrzynety`: Pełną Flankę daje takie źródło (opis pozycji podaje je, a nie mapę).
 * @param {"pelna"|"pol"|null} zMapy
 * @param {boolean} przyneta  Pełna Flanka z Przynęty albo Flankowania celu
 * @returns {{rodzaj: "pelna"|"pol"|null, zPrzynety: boolean}}
 */
export function flankaAtaku(zMapy, przyneta) {
  const rodzaj = lepszaFlanka(zMapy ?? null, przyneta ? "pelna" : null);
  return { rodzaj, zPrzynety: !!przyneta };
}

/** Lepsza z dwóch flank: Pełna przed Półflanką przed żadną. */
export const lepszaFlanka = (a, b) => (a === "pelna" || b === "pelna") ? "pelna" : (a === "pol" || b === "pol") ? "pol" : null;

/**
 * Pola Pełnej Flanki i Półflanki wokół celu na kratce. Pełna Flanka to pole przy celu w „centralnym punkcie
 * naprzeciwko” atakującego. Gdy atakujący stoi na wprost boku celu (dzieli z nim rząd albo kolumnę), są to pola
 * po drugiej stronie celu w tych samych rzędach (kolumnach), także przy celu większym niż 1 pole. Inaczej (po skosie)
 * odbijamy środek atakującego względem środka celu i bierzemy najbliższe pole wokół celu (przy remisie każde
 * z najbliższych). Półflanka to pola wokół celu, które stykają się bokiem z polem Pełnej Flanki.
 * @returns {{pelna: {x:number, y:number}[], pol: {x:number, y:number}[]}}
 */
export function polaFlanki(atak, cel) {
  const c = naKratce(cel);
  const sc = srodek(c), sa = srodek(atak);
  if (Math.abs(sa.x - sc.x) < 1e-6 && Math.abs(sa.y - sc.y) < 1e-6) return { pelna: [], pol: [] };
  const px = 2 * sc.x - sa.x, py = 2 * sc.y - sa.y;
  const wokol = [];
  for (let i = c.x - 1; i <= c.x + c.w; i++) {
    for (let j = c.y - 1; j <= c.y + c.h; j++) {
      if (i >= c.x && i < c.x + c.w && j >= c.y && j < c.y + c.h) continue;
      wokol.push({ x: i, y: j, d: Math.hypot(i + 0.5 - px, j + 0.5 - py) });
    }
  }
  const a = naKratce(atak);
  const zakres = (p1, d1, p2, d2) => { const z = []; for (let k = Math.max(p1, p2); k < Math.min(p1 + d1, p2 + d2); k++) z.push(k); return z; };
  const rzedy = zakres(a.y, a.h, c.y, c.h), kolumny = zakres(a.x, a.w, c.x, c.w);
  let naWprost = [];
  if (rzedy.length && a.x + a.w <= c.x) naWprost = rzedy.map(j => ({ x: c.x + c.w, y: j }));
  else if (rzedy.length && a.x >= c.x + c.w) naWprost = rzedy.map(j => ({ x: c.x - 1, y: j }));
  else if (kolumny.length && a.y + a.h <= c.y) naWprost = kolumny.map(i => ({ x: i, y: c.y + c.h }));
  else if (kolumny.length && a.y >= c.y + c.h) naWprost = kolumny.map(i => ({ x: i, y: c.y - 1 }));
  const min = Math.min(...wokol.map(p => p.d));
  const pelna = naWprost.length ? wokol.filter(p => naWprost.some(q => q.x === p.x && q.y === p.y)) : wokol.filter(p => p.d <= min + 1e-6);
  const pol = wokol.filter(p => !pelna.includes(p) && pelna.some(f => Math.abs(f.x - p.x) + Math.abs(f.y - p.y) === 1));
  const bezD = l => l.map(({ x, y }) => ({ x, y }));
  return { pelna: bezD(pelna), pol: bezD(pol) };
}

/** Czy żeton zajmuje to pole kratki. */
const zajmuje = (t, p) => {
  const r = naKratce(t);
  return p.x >= r.x && p.x < r.x + r.w && p.y >= r.y && p.y < r.y + r.h;
};

/** Kąt (stopnie) między kierunkami od środka celu do dwóch żetonów. */
function kat(cel, a, b) {
  const s = srodek(cel), sa = srodek(a), sb = srodek(b);
  const ax = sa.x - s.x, ay = sa.y - s.y, bx = sb.x - s.x, by = sb.y - s.y;
  const d = Math.hypot(ax, ay) * Math.hypot(bx, by);
  if (!d) return 0;
  return Math.acos(Math.max(-1, Math.min(1, (ax * bx + ay * by) / d))) * 180 / Math.PI;
}

/**
 * Flanka atakującego na celu (podręcznik, „Flankowanie”): sojusznik po drugiej stronie celu. Pełna Flanka, gdy stoi
 * w centralnym punkcie naprzeciwko atakującego, Półflanka, gdy na polu obok niego. Sojusznik musi stać przy celu;
 * to, że ma dobytą broń białą i jest przytomny, sprawdza ten, kto podaje listę.
 * @param {object} atak  żeton atakującego
 * @param {object} cel   żeton celu
 * @param {object[]} sojusznicy  żetony sojuszników atakującego (bez niego samego)
 * @returns {{rodzaj: "pelna"|"pol"|null, ktory: number}}  `ktory`: indeks sojusznika, który daje flankę (−1 bez flanki)
 */
export function flanka(atak, cel, sojusznicy = [], siatka = {}) {
  let wynik = { rodzaj: null, ktory: -1 };
  const lepszy = (rodzaj, i) => { if (lepszaFlanka(rodzaj, wynik.rodzaj) !== wynik.rodzaj) wynik = { rodzaj, ktory: i }; };
  if (kwadrat(siatka)) {
    const { pelna, pol } = polaFlanki(atak, cel);
    sojusznicy.forEach((s, i) => {
      if (pelna.some(p => zajmuje(s, p))) lepszy("pelna", i);
      else if (pol.some(p => zajmuje(s, p))) lepszy("pol", i);
    });
    return wynik;
  }
  sojusznicy.forEach((s, i) => {
    if (!sasiaduja(s, cel, siatka)) return;
    const k = kat(cel, atak, s);
    if (k >= KAT_PELNEJ) lepszy("pelna", i);
    else if (k >= KAT_POL) lepszy("pol", i);
  });
  return wynik;
}

/**
 * Flanka, którą atakujący tworzy z sojusznikiem (Znienacka, Okazja): atakujący musi mieć cel w zasięgu broni białej
 * (`zasieg` w metrach; sąsiad zawsze), bo z daleka nikogo nie flankuje. Dalej jak `flanka`.
 */
export const flankaZBliska = (atak, cel, sojusznicy = [], siatka = {}, zasieg = 1) =>
  wZasiegu(atak, cel, zasieg, siatka) ? flanka(atak, cel, sojusznicy, siatka) : { rodzaj: null, ktory: -1 };

/**
 * Numery celów, które nie stoją obok żadnego innego celu (Cięcie, Zamaszysty Atak: pola sąsiadujące ze sobą).
 * Przy jednym celu nie ma czego sprawdzać.
 */
export const celeBezSasiada = (cele = [], siatka = {}) => cele.length < 2 ? []
  : cele.flatMap((c, i) => cele.some((d, j) => j !== i && sasiaduja(c, d, siatka)) ? [] : [i]);

/** Ile z podanych żetonów sąsiaduje z tym żetonem. */
export const ileObok = (t, inni = [], siatka = {}) => inni.filter(x => sasiaduja(t, x, siatka)).length;

/**
 * Osaczenie (podręcznik, „Osaczenie”): co najmniej `prog` przeciwników na sąsiednich polach.
 * @returns {{osaczony: boolean, ile: number}}
 */
export function osaczenie(cel, przeciwnicy = [], siatka = {}, prog = PROG_OSACZENIA) {
  const ile = ileObok(cel, przeciwnicy, siatka);
  return { osaczony: ile >= prog, ile };
}

/**
 * Komu walka nakłada stan Osaczenie i komu go zdejmuje (walka/osaczenie.mjs). Zdejmuje tylko stan, który sama nałożyła
 * (`auto`); nałożony ręcznie zostaje.
 * @template T
 * @param {{kto: T, osaczony: boolean, maStan: boolean, auto: boolean}[]} postacie
 * @returns {{naloz: T[], zdejmij: T[]}}
 */
export function zmianyOsaczenia(postacie = []) {
  return {
    naloz: postacie.filter(p => p.osaczony && !p.maStan).map(p => p.kto),
    zdejmij: postacie.filter(p => p.auto && !p.osaczony).map(p => p.kto)
  };
}

/**
 * Aktorzy do jednorazowej zmiany nastawienia z wrogiego na przyjazne: postacie, które mają gracza, i ich Zwierzęcy
 * Towarzysze, bo wrogi towarzysz osaczałby własnego pana.
 */
export function stronaGraczy(aktorzy = []) {
  const postacie = aktorzy.filter(a => a.type === "postac" && a.hasPlayerOwner);
  const towarzysze = new Set(postacie.flatMap(a => a.system?.towarzysze ?? []));
  return aktorzy.filter(a => postacie.includes(a) || towarzysze.has(a.uuid));
}

/**
 * Ilu przeciwników postać flankuje: stoi przy przeciwniku, a któryś z jej sojuszników jest na Pełnej Flance albo
 * Półflance (W Ogniu Walki, Wszystko pod kontrolą).
 */
export const ileFlankowanych = (ja, przeciwnicy = [], sojusznicy = [], siatka = {}) =>
  przeciwnicy.filter(p => sasiaduja(ja, p, siatka) && flanka(ja, p, sojusznicy, siatka).rodzaj).length;

/**
 * Liczby z położenia dla `zaKazde` (LICZNIKI_ZDARZEN z polem `polozenie`): okno rzutu wpisuje je samo. Inne liczby
 * (z pamięci walki) zostają bez zmian; brak liczby w `liczby` (np. walka bez mapy) zostawia liczbę do wpisania.
 * @param {object[]} efekty
 * @param {Record<string, number>} liczby  np. { metryDoCelu: 2, sojusznicyObok: 1 }
 */
export const dodajLiczbyPolozenia = (efekty = [], liczby = {}) =>
  efekty.map(e => (LICZNIKI_ZDARZEN[e.zaKazde]?.polozenie || LICZNIKI_ZDARZEN[e.zaKazde]?.okno) && Number.isFinite(liczby[e.zaKazde]) ? { ...e, ile: Math.max(0, Math.floor(liczby[e.zaKazde])) } : e);

/**
 * Żeton `p` wobec linii od żetonu `a` przez żeton `c` (Szpica, Przeszywające Pchnięcie, Na Przestrzał, Na Wylot).
 * `wzdluz`: odległość środka `p` od środka `a` wzdłuż linii (w polach, ujemna za plecami `a`), `wBok`: odsunięcie środka
 * `p` od linii, `naLinii`: linia przechodzi przez wnętrze żetonu `p` (także przez jego róg po skosie) przed `a`; linia,
 * która tylko dotyka rogu, go nie obejmuje.
 * @returns {{wzdluz: number, wBok: number, naLinii: boolean}}
 */
export function naLinii(a, c, p) {
  const A = srodek(a), C = srodek(c), P = srodek(p);
  const dx = C.x - A.x, dy = C.y - A.y, dl = Math.hypot(dx, dy);
  if (!dl) return { wzdluz: 0, wBok: 0, naLinii: false };
  const wzdluz = ((P.x - A.x) * dx + (P.y - A.y) * dy) / dl;
  const wBok = Math.abs((P.x - A.x) * dy - (P.y - A.y) * dx) / dl;
  // Połowa szerokości prostokąta `p` w poprzek linii.
  const polSzerokosci = (bok(p.w) * Math.abs(dy) + bok(p.h) * Math.abs(dx)) / dl / 2;
  return { wzdluz, wBok, naLinii: wzdluz > 0 && wBok < polSzerokosci - 1e-6 };
}

/**
 * Cele strzału przez linię (Na Przestrzał, Na Wylot): pierwszy cel jest główny (`glowny`). Pozostałe: przed nim na
 * linii strzału (`przestrzal`), pierwsza postać za nim na linii nie dalej niż `zaGlownymMetry` od niego (`wylot`;
 * bez `zaGlownymMetry` nie ma takiego miejsca) albo poza linią (`poza`). Bez mapy (`zetony[i]` null) cel to `przestrzal`.
 * @param {object|null} ja  prostokąt atakującego
 * @param {(object|null)[]} zetony  prostokąty celów w kolejności wskazania
 * @param {{siatka?: object, zaGlownymMetry?: number|null}} [o]
 * @returns {("glowny"|"przestrzal"|"wylot"|"poza")[]}
 */
export function celeNaLinii(ja, zetony = [], { siatka = {}, zaGlownymMetry = null } = {}) {
  const C = zetony[0];
  if (!ja || !C) return zetony.map((_, i) => i ? "przestrzal" : "glowny");
  const doGlownego = naLinii(ja, C, C).wzdluz;
  const wynik = zetony.map((p, i) => {
    if (!i) return "glowny";
    if (!p) return "przestrzal";
    const l = naLinii(ja, C, p);
    if (!l.naLinii) return "poza";
    return l.wzdluz < doGlownego ? "przestrzal" : "za";
  });
  // Na Wylot: tylko najbliższa głównemu postać za nim i nie dalej niż podane metry.
  const za = wynik.flatMap((w, i) => w === "za" ? [i] : []).sort((i, j) => naLinii(ja, C, zetony[i]).wzdluz - naLinii(ja, C, zetony[j]).wzdluz);
  for (const [k, i] of za.entries()) {
    wynik[i] = k === 0 && zaGlownymMetry !== null && naMetry(odleglosc(C, zetony[i], siatka), siatka) <= n(zaGlownymMetry) + 1e-6 ? "wylot" : "poza";
  }
  return wynik;
}

/**
 * Postacie, które zasłaniają atak dystansowy (podręcznik, „Zasłonięcie”: każda postać albo przeszkoda na linii strzału):
 * żetony z `inne`, przez które przechodzi linia od środka `a` do środka `c`, przed `c`.
 * @param {object} a  prostokąt atakującego
 * @param {object} c  prostokąt celu
 * @param {object[]} inne  prostokąty pozostałych żetonów (bez atakującego i celu; mogą mieć dodatkowe pola, np. nazwę)
 */
export function naLiniiMiedzy(a, c, inne = []) {
  if (!a || !c) return [];
  const doCelu = naLinii(a, c, c).wzdluz;
  return inne.filter(p => {
    const l = naLinii(a, c, p);
    return l.naLinii && l.wzdluz < doCelu - 1e-6;
  });
}

/**
 * Czy żeton `p` stoi w stożku od żetonu `a` w stronę żetonu `ku` (Garłacz, Kosa: trzy pola przed atakującym).
 * Kąt stożka liczymy od środka `a` (domyślnie 90°, jak obszar stożka na mapie), długość w metrach jak zasięg broni:
 * odległość w polach razy metry na pole. Żeton na polu atakującego nie stoi w stożku. Poza siatką kwadratową długość ma zapas pół
 * pola (jak `wZasiegu`), a na heksach domyślny kąt to 120° (trzy sąsiednie heksy przed atakującym).
 * @param {object} a  prostokąt atakującego
 * @param {object} ku  prostokąt, w którego stronę idzie stożek (pierwszy cel)
 * @param {object} p  sprawdzany prostokąt
 * @param {number} metry  długość stożka
 * @param {object} [siatka]
 * @param {number} [kat]  kąt rozwarcia w stopniach (domyślnie 90°, na heksach 120°)
 */
export function wStozku(a, ku, p, metry, siatka = {}, kat = siatka?.typ === "heks" ? 120 : 90) {
  if (!a || !ku || !p || naTymPolu(a, p, siatka)) return false;
  const A = srodek(a), K = srodek(ku), P = srodek(p);
  const kx = K.x - A.x, ky = K.y - A.y, px = P.x - A.x, py = P.y - A.y;
  const dk = Math.hypot(kx, ky), dp = Math.hypot(px, py);
  if (!dk || !dp) return false;
  const cos = (kx * px + ky * py) / (dk * dp);
  const zapas = kwadrat(siatka) ? 0 : 0.5;
  return cos >= Math.cos((n(kat) / 2) * Math.PI / 180) - 1e-6
    && naMetry(odleglosc(a, p, siatka), siatka) <= n(metry) + naMetry(zapas, siatka) + 1e-6;
}

/**
 * Postacie mijane na drodze żetonu (Zamęt: przejście po polach obok postaci albo przez jej pole): numery żetonów
 * z `inne`, które sąsiadują z którymś polem drogi poza polem startu.
 * @param {object[]} pola  pola drogi jako prostokąty (pierwsze to start)
 * @param {object[]} inne  prostokąty innych żetonów
 */
export function mijaneNaDrodze(pola = [], inne = [], siatka = {}) {
  const droga = pola.slice(1);
  return inne.flatMap((p, i) => droga.some(q => sasiaduja(q, p, siatka)) ? [i] : []);
}

/** Pola drogi (bez startu) obok żetonu `p` jako klucze "x,y". */
const polaObok = (pola, p, siatka) =>
  pola.slice(1).filter(q => sasiaduja(q, p, siatka) && !naTymPolu(q, p, siatka)).map(q => `${Math.round(n(q.x))},${Math.round(n(q.y))}`);

/** Ile różnych pól drogi (bez startu) sąsiaduje z żetonem `p` (Pętla: ruch po 3 polach obok przeciwnika). */
export function polaDrogiObok(pola = [], p, siatka = {}) {
  return new Set(polaObok(pola, p, siatka)).size;
}

/**
 * Pętla przez całą turę („w jednej turze poruszysz się po 3 polach”): dopisuje pola tego ruchu obok przeciwnika do pól
 * zebranych pod kluczem (postać, przeciwnik, tura) i zwraca, ile ich jest. Ruch klawiaturą to wiele ruchów po jednym polu.
 * Przeciwnik, który sam się przesunął, ma pola liczone względem miejsca, w którym stał przy każdym ruchu.
 * @param {Map<string, Set<string>>} zebrane
 */
export function zbierzPolaObok(zebrane, klucz, pola = [], p, siatka = {}) {
  const zbior = zebrane.get(klucz) ?? new Set();
  for (const k of polaObok(pola, p, siatka)) zbior.add(k);
  zebrane.set(klucz, zbior);
  return zbior.size;
}

/**
 * Strażnik kart po ruchu: funkcja, która dla danego klucza (skrypt, postać, cel, tura) zwraca true tylko za pierwszym
 * razem. Ruch klawiaturą to wiele ruchów po jednym polu, a karta ma przyjść raz. `max`: po tylu kluczach zapis zaczyna się od nowa.
 */
export function straznikKart(max = 2000) {
  const byly = new Set();
  return klucz => {
    if (byly.has(klucz)) return false;
    if (byly.size >= max) byly.clear();
    byly.add(klucz);
    return true;
  };
}

/**
 * Szarża (podręcznik, „Szarża”): ruch kończy się odcinkiem co najmniej 5 metrów w linii prostej; Trofeum z Dzika
 * (skrypt `krotkaSzarza`) obniża wymóg do 3 metrów. System liczy metry całej drogi żetonu w tej turze, nie sam ostatni
 * odcinek (docs/DO-DECYZJI.md, „Liczenie: położenie”).
 */
export const SZARZA_METRY = 5;
export const SZARZA_METRY_KROTKA = 3;

/** Czy przebyte w tej turze metry wystarczają na Szarżę (`krotka`: Trofeum z Dzika). */
export const poSzarzy = (metry, { krotka = false } = {}) => n(metry) + 1e-6 >= (krotka ? SZARZA_METRY_KROTKA : SZARZA_METRY);

/**
 * Czy ruch odbywał się w zasięgu (Postawa Strzelecka, Kontrola: przeciwnik „porusza się w zasięgu”): droga ma co
 * najmniej dwa pola, a któreś z nich jest w zasięgu.
 * @param {boolean[]} wZasiegu  dla każdego pola drogi (pierwsze to start), czy jest w zasięgu
 */
export const ruchWZasiegu = (wZasiegu = []) => wZasiegu.length > 1 && wZasiegu.some(Boolean);

/** Czy ruch wyprowadził z zasięgu (Pogoń: przeciwnik „opuści zasięg twojej broni”): pole w zasięgu, po nim pole poza nim. */
export const wyjscieZZasiegu = (wZasiegu = []) => wZasiegu.some((w, i) => i > 0 && !!wZasiegu[i - 1] && !w);

const normPl = s => String(s ?? "").trim().toLocaleLowerCase("pl");

/**
 * Wybór z nazwy atutu: tekst w nawiasie na końcu („Lęk przed rodzajem broni (Topory)” → „topory”); "" bez nawiasu.
 * @param {string} nazwa
 */
export const wyborZNazwy = nazwa => normPl(/\(([^)]+)\)\s*$/.exec(String(nazwa ?? ""))?.[1]);

/**
 * Czy tekst wyboru pasuje do którejś nazwy: każde słowo wyboru (od 3 liter) ma w nazwie słowo o tych samych pierwszych
 * literach (do 4, nie więcej niż długość krótszego słowa), bez wielkości liter i polskich znaków („topory” pasuje do „Topór”, „wilki” do „Wilk”).
 * Słowo „broń” (i jego odmiany) w wyborze się pomija, bo rodzaj broni ma krótką etykietę („Broń palna” pasuje do „Palna”).
 */
export function pasujeWybor(wybor, nazwy = []) {
  const rdzen = s => normPl(s).normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/g, "l").split(/[^\p{L}]+/u).filter(x => x.length >= 3);
  const zgodne = (a, b) => { const k = Math.min(4, a.length, b.length); return a.slice(0, k) === b.slice(0, k); };
  const w = rdzen(wybor).filter(x => !/^bron/.test(x));
  if (!w.length) return false;
  return nazwy.some(n => { const r = rdzen(n); return w.every(x => r.some(y => zgodne(x, y))); });
}
