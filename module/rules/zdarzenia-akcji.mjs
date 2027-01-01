/**
 * Akcje i reakcje zapisywane w pamięci walki. Czyste reguły bez globali Foundry;
 * zapis, karty w czacie i ruch żetonów są w walka/zdarzenia-akcji.mjs.
 */
import { rozlozEkwipunek } from "./miejsca.mjs";

const n = v => Number(v) || 0;
const norm = s => String(s ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pl");

/** Zdarzenie użytej reakcji o tej nazwie (dwie takie same reakcje w turze, Sowia Strategia): „reakcja:unik”. */
export const zdarzenieReakcji = nazwa => `reakcja:${norm(nazwa)}`;

/**
 * Reakcja ataku za Reakcję: Atak Okazyjny albo atak z pozycji o tej nazwie (Pikujący Sokół, Bycza Szarża).
 * @param {boolean} okazyjny
 * @param {string} [nazwa]  nazwa zdolności, z której idzie atak
 */
export const zdarzenieReakcjiAtaku = (okazyjny, nazwa) => zdarzenieReakcji(okazyjny ? "atak okazyjny" : nazwa || "atak");

/** Zdarzenie Ataku Okazyjnego tą bronią (limit jednego Ataku Okazyjnego każdą bronią, Mam cię!). */
export const zdarzenieOkazjiBroni = id => `atakOkazyjny@${id || "bezBroni"}`;

/** Nazwy atutów i ich przycisków, które pozwalają na kolejny Atak Okazyjny tą samą bronią. */
const PRAWO_ROZY = "prawo róży";
const DRUGA_OKAZJA = [PRAWO_ROZY, "szkoła sowy: drugi atak okazyjny"];

/**
 * Czy postaci nie dotyczy limit jednego Ataku Okazyjnego każdą bronią: Mam cię! (skrypt), Prawo Róży (każdy Atak
 * Okazyjny) i Szkoła Sowy (tylko atak z jej przycisku).
 * @param {{skrypty?: object[], efekty?: object[], zdolnosc?: string}} o  zdolnosc: nazwa przycisku, z którego idzie atak
 */
export const bezLimituOkazji = ({ skrypty = [], efekty = [], zdolnosc = "" } = {}) => skrypty.some(s => s.skrypt === "mamCie")
  || efekty.some(e => e.rodzaj === "reakcja" && norm(e.zrodlo) === PRAWO_ROZY) || DRUGA_OKAZJA.includes(norm(zdolnosc));

/**
 * Czy darmowy Atak Okazyjny nie wlicza się do limitu: Litania Walki z Olbrzymami daje go po każdym chybieniu.
 * @param {{skrypty?: object[], koszt?: string, okazyjny?: boolean}} o
 */
export const darmowaOkazjaPozaLimitem = ({ skrypty = [], koszt = "", okazyjny = false } = {}) =>
  okazyjny && koszt === "darmowa" && skrypty.some(s => s.skrypt === "okazjaPoChybieniu");

/** Zdarzenie akcji Ataku tą bronią białą (limit jednej akcji Ataku każdą bronią w turze). */
export const zdarzenieAtakuBroni = id => `akcjaAtaku@${id}`;

/**
 * Ile akcji Ataku w turze można wykonać tą bronią (zasady walki: „jedną akcję Ataku każdą używaną bronią”). Bez limitu:
 * strzał i rzut (ogranicza je liczba pocisków), preparat (`rzut.rodzaj`, rules/rzut.mjs → bronRzutu), atak bez broni, część ciała z mutacji i bestie. Kilka sztuk w jednym
 * wpisie (pole `amunicja`: 5 noży) to kilka broni.
 * @param {object|null} bron  dane przedmiotu broni (system); null: atak bez broni
 * @param {{wrecz?: boolean, bestia?: boolean}} [o]  wrecz: cios, a nie strzał ani rzut
 */
export const limitAtakowBronia = (bron, { wrecz = false, bestia = false } = {}) =>
  !bron || !wrecz || bestia || bron.bezBroni || bron.naturalna || bron.rzut?.rodzaj ? Infinity : Math.max(1, n(bron.atakiNaTure), n(bron.amunicja));

/** Zdarzenia działań, które Nadpobudliwość porównuje, gdy w zapisie nie ma reakcji (kolejność: ważniejsze najpierw). */
const DZIALANIA = ["atak", "inkantacja", "okrzyk", "przygotowanie", "zaslona", "przeladowanie"];

/**
 * Jakim działaniem był zapis pamięci (Nadpobudliwość: dwie takie same akcje albo reakcje z rzędu): reakcja z nazwą,
 * jedno z DZIALANIA albo użycie pozycji listy akcji („uzycie:interakcja”). null, gdy zapis nie jest działaniem
 * (trafienie, nokaut, wyzwolenie formuły…).
 * @param {string[]} zdarzenia
 * @returns {string|null}
 */
export function kluczDzialania(zdarzenia = []) {
  return zdarzenia.find(z => z.startsWith("reakcja:")) ?? DZIALANIA.find(d => zdarzenia.includes(d))
    ?? zdarzenia.find(z => z.startsWith("uzycie:")) ?? null;
}

/** Działanie Ruchu w pamięci walki: to samo, co zapisuje przycisk „Ruch” z listy akcji (rules/pamiec.mjs → zdarzenieUzycia). */
export const DZIALANIE_RUCHU = "uzycie:ruch";

/**
 * Czy przesunięcie żetonu zapisać jako działanie Ruchu (Nadpobudliwość: „dwie takie same akcje bądź reakcje z rzędu”,
 * a Ruch to akcja, więc atak, ruch, atak to nie dwa ataki z rzędu). Tylko we własnej turze postaci (przesunięcie
 * w cudzej turze to zwykle Odrzucenie albo inny ruch wymuszony) i gdy ostatnie działanie nie jest już Ruchem.
 * @param {{nadpobudliwosc: boolean, wlasnaTura: boolean, ostatnie?: string|null}} o
 */
export const ruchJakoDzialanie = ({ nadpobudliwosc, wlasnaTura, ostatnie = null }) =>
  !!nadpobudliwosc && !!wlasnaTura && ostatnie !== DZIALANIE_RUCHU;

/** Akcje do wyboru przy Komendach Bojowych (nazwa w nawiasie przy atucie) i ich zdarzenia w pamięci walki. */
export const WYBRANE_AKCJE = {
  "przeładowanie": "przeladowanie", "inkantacja": "inkantacja", "celowanie": "uzycie:celowanie",
  "zasłona": "zaslona", "interakcja": "uzycie:interakcja"
};

/**
 * Warunek ulgi z akcją wybraną przy atucie (Komendy Bojowe: „Komendy Bojowe (Celowanie)”): warunek pamięci z `wybor`
 * dostaje `po` z nazwy w nawiasie. null, gdy nazwa nie ma znanej akcji (pozycja zostaje do zaznaczenia).
 * @param {{okres: string, wybor: true}} w
 * @param {string} zrodlo  nazwa atutu na postaci
 */
export function warunekWyboru(w, zrodlo) {
  const m = /\(([^)]+)\)\s*$/.exec(String(zrodlo ?? ""));
  const po = m ? WYBRANE_AKCJE[norm(m[1])] : null;
  return po ? { okres: w.okres, po } : null;
}

/** Skrypty, z którymi Przeładowanie nie prowokuje Ataku Okazyjnego (Bezpieczne Ładowanie, Strzelec 7). */
const PRZELADOWANIE_BEZ_OKAZJI = ["bezpieczneLadowanie"];

/**
 * Czy Przeładowanie prowokuje Atak Okazyjny („Prowokują go Inkantacja, Przeładowanie…”): każda akcja ładowania, także
 * w reakcji i darmowa. Dla Inkantacji: rules/zdarzenia-magii.mjs → prowokacjaInkantacji.
 * @param {{skrypt: string, zrodlo?: string}[]} skrypty  skrypty postaci (system.skrypty)
 * @returns {{prowokuje: boolean, zrodla: string[]}}  `zrodla`: zdolności, które wykluczają Atak Okazyjny
 */
export function prowokacjaPrzeladowania(skrypty = []) {
  const wykluczaja = (skrypty ?? []).filter(s => PRZELADOWANIE_BEZ_OKAZJI.includes(s.skrypt));
  return { prowokuje: !wykluczaja.length, zrodla: [...new Set(wykluczaja.map(s => s.zrodlo).filter(Boolean))] };
}

/**
 * Czy ruch przeciwnika prowokuje Atak Okazyjny przy Wojskowym Przygotowaniu: kolejne pola drogi (pierwsze to start)
 * w zasięgu broni białej albo poza nim. Ruch z pola w zasięgu na pole w zasięgu i wyjście z zasięgu prowokują; wejście
 * w zasięg tylko z Mam cię! (`wejscie`).
 * @param {boolean[]} wZasiegu  dla każdego pola drogi, czy jest w zasięgu
 * @param {{wejscie?: boolean}} [o]
 * @returns {"ruch"|"wyjscie"|"wejscie"|null}  pierwszy powód
 */
export function prowokacjaRuchu(wZasiegu = [], { wejscie = false } = {}) {
  for (let i = 1; i < wZasiegu.length; i++) {
    const przed = !!wZasiegu[i - 1], teraz = !!wZasiegu[i];
    if (przed && teraz) return "ruch";
    if (przed && !teraz) return "wyjscie";
    if (!przed && teraz && wejscie) return "wejscie";
  }
  return null;
}

/**
 * Pola drogi żetonu co jedno pole (w polach siatki, zaokrąglone): kolejne różne pola od startu. Punkty co pół pola dałyby
 * „ruch w zasięgu” już przy wejściu na jedno pole.
 * @param {{x: number, y: number}[]} punkty  punkty drogi w polach (lewy górny róg żetonu)
 */
export function polaDrogi(punkty = []) {
  const wynik = [];
  for (const p of punkty) {
    const pole = { x: Math.round(n(p.x)), y: Math.round(n(p.y)) };
    const ost = wynik.at(-1);
    if (!ost || ost.x !== pole.x || ost.y !== pole.y) wynik.push(pole);
  }
  return wynik;
}

/**
 * Metry przebyte w tej rundzie (Zawsze w ruchu): zapis z pamięci walki `{runda, metry}` liczy się tylko w tej samej rundzie.
 * @param {{runda?: string, metry?: number}|undefined} zapis
 * @param {string|null} runda  klucz rundy (rules/pamiec.mjs → kluczRundy)
 */
export const metryWRundzie = (zapis, runda) => runda && zapis?.runda === runda ? n(zapis.metry) : 0;

/** Nowy zapis metrów rundy po ruchu żetonu (zaokrąglony do 0,1 m). */
export const dodajMetry = (zapis, runda, metry) =>
  ({ runda, metry: Math.round((metryWRundzie(zapis, runda) + Math.max(0, n(metry))) * 10) / 10 });

/**
 * Przedmioty do Dobycia: bronie (bez Pięści i części ciała) i tarcze, założone albo nie, także te z plecaka i z pasa;
 * i rzucone, ale bez rzeczy ze schowka. `gdzie`: gdzie leży rzecz (rules/miejsca.mjs). Ile można dobyć jedną reakcją:
 * 1, z Podwójnym Dobyciem 2 (więcej tylko ostrzega).
 * @param {{id: string, name: string, type: string, system: object}[]} items
 * @param {{miejscaRzeczy?: boolean}} [o]  false: bestia, której miejsca na rzeczy nie obowiązują
 * `pole`: pole „w ręku” przedmiotu (broń: `zalozona`, tarcza: `uzywana`).
 * @returns {{id: string, nazwa: string, zalozona: boolean, pole: string, gdzie: string}[]}
 */
export function przedmiotyDobycia(items = [], { miejscaRzeczy = true } = {}) {
  const miejsca = miejscaRzeczy ? rozlozEkwipunek(items).miejsca : new Map();
  return items.filter(i => miejsca.get(i.id) !== "schowek").filter(i => (i.type === "bron" && !i.system?.bezBroni && !i.system?.naturalna) || i.type === "tarcza")
    .map(i => {
      const pole = i.type === "tarcza" ? "uzywana" : "zalozona";
      const gdzie = miejsca.get(i.id) ?? "";
      return { id: i.id, nazwa: i.name, zalozona: gdzie !== "rzucone" && i.system?.[pole] !== false, pole, gdzie };
    });
}

/** Ile rzeczy dobywa jedna reakcja Dobycia. */
export const limitDobycia = podwojne => podwojne ? 2 : 1;
