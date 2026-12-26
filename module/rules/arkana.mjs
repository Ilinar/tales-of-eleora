/**
 * Arkana (docs/MAGIA-PROJEKT.md, część 2 „Arkana”): budowa Formuły, kolejność Słów Mocy, koniec formuły, karta
 * efektów, Trudność słowa, obrażenia za porażkę i odchylenie zaklęcia. Czyste funkcje bez globali Foundry (testy w Node).
 *
 * Formuła ma budowę zapisaną jak na stronie zasad („Intencja (+) > Projekcja > Alokacja”), z której parsujBudowe robi
 * listę miejsc. Krok Inkantacji (`system.magia.inkantacja.kroki`) pamięta numer miejsca, które zajął (`miejsce`,
 * liczone od 1; 0 = słowo poza budową, czyli Wolne Słowo) i rodzaj słowa (`rodzaj`: intencja, projekcja, alokacja,
 * wolne albo zamkniecie).
 */
import { GRUPY_SLOW, MAGIA } from "../config.mjs";
import { trudnoscZaklecia } from "./magia.mjs";
import { odchyleniePreparatu } from "./rzut.mjs";

const n = v => Number(v) || 0;
/** Porównanie nazw bez wielkości liter, polskich znaków i nadmiarowych odstępów. */
export const normalizuj = s => String(s ?? "").replace(/[łŁ]/g, "l").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .toLowerCase().replace(/\s+/g, " ").trim();

/** Nazwa słowa, które zamyka formułę w dowolnym miejscu (Słowa Formuły). */
export const ZAMKNIECIE = "Zamknięcie";
export const czyZamkniecie = nazwa => normalizuj(nazwa) === normalizuj(ZAMKNIECIE);

/** Rodzaje słów, które zajmują miejsce w budowie formuły. */
/** Wolne Słowa trwającej formuły (kroki bez miejsca) z liczbą Wzmocnień: „Ogień +2, Wiatr”. */
export const opisWolnychSlow = (kroki = []) => kroki.filter(k => !k.miejsce)
  .map(k => (k.wzmocnienia ? `${k.nazwa} +${k.wzmocnienia}` : k.nazwa)).join(", ");

export const RODZAJE_MIEJSC = ["intencja", "projekcja", "alokacja"];

/** Grupa Słów Żywiołów (GRUPY_SLOW): Intencja Żywiołu, Mieszanie Żywiołów. */
export const GRUPA_ZYWIOLOW = "slowa-zywiolow";

/** Zwykłe miejsce Intencji: bez jednego słowa (Przemiana, Nasycenie) i bez grupy. */
const miejsceIntencji = m => m?.rodzaj === "intencja" && !m.slowo && !m.grupa;

/**
 * Stałe nazwy w budowie (poza samymi rodzajami): miejsce na jedno konkretne słowo albo na słowa jednej grupy.
 * Klucz po normalizuj().
 */
const STALE_MIEJSCA = {
  "przemiana": { rodzaj: "intencja", slowo: "Przemiana" },
  "nasycenie": { rodzaj: "intencja", slowo: "Nasycenie" },
  "zamkniecie": { rodzaj: "wolne", slowo: ZAMKNIECIE },
  "slowo zamkniecia": { rodzaj: "wolne", slowo: ZAMKNIECIE },
  "slowo transformacji": { rodzaj: "projekcja", grupa: "projekcje-transformacji" },
  "slowa transformacji": { rodzaj: "projekcja", grupa: "projekcje-transformacji" },
  "wzrost": { rodzaj: "projekcja", grupa: "slowa-wzrostu" },
  "slowo wzrostu": { rodzaj: "projekcja", grupa: "slowa-wzrostu" }
};

/**
 * Budowa formuły ze strony → lista miejsc. Miejsca dzieli „>” (albo „›”), „(+)” znaczy, że miejsce można wypełnić
 * wiele razy. Miejsce to rodzaj słowa („Intencja”), rodzaj z jednym słowem („Alokacja Na Dłoń”) albo stała nazwa
 * (Przemiana, Nasycenie, Słowo Transformacji, Wzrost, Zamknięcie, Słowo Zamknięcia).
 * @param {string} tekst
 * @returns {{miejsca: {rodzaj: string, grupa: string, slowo: string, wiele: boolean}[], bledy: string[]}}
 */
export function parsujBudowe(tekst) {
  const miejsca = [], bledy = [];
  const czesci = String(tekst ?? "").split(/[>›]/).map(s => s.trim()).filter(Boolean);
  for (const czesc of czesci) {
    const wiele = /\(\s*\+\s*\)/.test(czesc);
    const nazwa = czesc.replace(/\(\s*\+\s*\)/g, "").replace(/\s+/g, " ").trim();
    const klucz = normalizuj(nazwa);
    const pierwsze = klucz.split(" ")[0];
    let m = null;
    if (STALE_MIEJSCA[klucz]) m = { grupa: "", slowo: "", ...STALE_MIEJSCA[klucz] };
    else if (RODZAJE_MIEJSC.includes(pierwsze)) {
      // „Alokacja Na Dłoń”: rodzaj i jedno słowo (z pisownią z budowy).
      const slowo = nazwa.split(" ").slice(1).join(" ");
      m = { rodzaj: pierwsze, grupa: "", slowo };
    }
    if (!m) { bledy.push(`nieznane miejsce „${nazwa}”. Dozwolone: Intencja, Projekcja, Alokacja (także z nazwą słowa, np. „Alokacja Na Dłoń”), ${Object.values(STALE_MIEJSCA).map(x => x.slowo || x.grupa).filter((x, i, a) => a.indexOf(x) === i).join(", ")}`); continue; }
    miejsca.push({ ...m, wiele });
  }
  if (!czesci.length) bledy.push("budowa jest pusta. Wzór: „Intencja > Projekcja > Alokacja”");
  return { miejsca, bledy };
}

/** Zapis miejsc z powrotem w budowę (np. do podglądu na karcie). */
export function nazwaMiejsca(m) {
  if (m.slowo && m.rodzaj !== "wolne") return `${wielka(m.rodzaj)} ${m.slowo}`;
  if (m.slowo) return m.slowo;
  if (m.grupa) return m.grupa === "slowa-wzrostu" ? "Wzrost" : "Słowo Transformacji";
  return wielka(m.rodzaj);
}
const wielka = s => s.charAt(0).toUpperCase() + s.slice(1);

/** Rodzaj słowa z jego grupy (GRUPY_SLOW); Zamknięcie ma własny rodzaj. */
export function rodzajSlowa({ nazwa = "", grupa = "" } = {}) {
  if (czyZamkniecie(nazwa)) return "zamkniecie";
  return GRUPY_SLOW[grupa]?.rodzaj ?? "";
}

/**
 * Czy słowo pasuje do miejsca w budowie: ten sam rodzaj, a gdy miejsce ma grupę albo jedno słowo, także ta grupa
 * albo to słowo.
 * @param {{rodzaj: string, grupa?: string, slowo?: string}} miejsce
 * @param {{nazwa: string, grupa: string}} slowo
 */
export function pasuje(miejsce, slowo) {
  if (!miejsce) return false;
  const rodzaj = rodzajSlowa(slowo);
  if (miejsce.slowo) return normalizuj(miejsce.slowo) === normalizuj(slowo.nazwa);
  if (rodzaj !== miejsce.rodzaj) return false;
  return !miejsce.grupa || miejsce.grupa === slowo.grupa;
}

/** Numer ostatniego zajętego miejsca (od 1; 0 = żadne). */
const ostatnieMiejsce = (kroki = []) => kroki.reduce((m, k) => (n(k.miejsce) > 0 ? n(k.miejsce) : m), 0);

/**
 * Które miejsca budowy może zająć następne słowo (numery od 1). Na początku pierwsze; po miejscu z „(+)” to samo
 * albo następne; po zwykłym miejscu następne. Pusta lista: budowa wypełniona.
 * @param {object[]} miejsca
 * @param {object[]} kroki  kroki trwającej formuły
 * @returns {number[]}
 */
export function nastepneMiejsca(miejsca = [], kroki = []) {
  const i = ostatnieMiejsce(kroki);
  if (!i) return miejsca.length ? [1] : [];
  const lista = miejsca[i - 1]?.wiele ? [i, i + 1] : [i + 1];
  return lista.filter(x => x <= miejsca.length);
}

/** Formuła skończona przez budowę: zajęte ostatnie miejsce, które nie ma „(+)”. */
export function czyKoniec(miejsca = [], kroki = []) {
  const i = ostatnieMiejsce(kroki);
  return i > 0 && i === miejsca.length && !miejsca[i - 1]?.wiele;
}

/**
 * Czy formułę wolno już zakończyć przyciskiem „Zakończ”: ma `przerwanie` (Pusta Formuła) albo ostatnie miejsce
 * budowy jest zajęte (także z „(+)”, np. Wolna Formuła po Alokacji).
 */
export function moznaZakonczyc({ miejsca = [], przerwanie = false } = {}, kroki = []) {
  if (przerwanie) return kroki.length > 0;
  return miejsca.length > 0 && ostatnieMiejsce(kroki) === miejsca.length;
}

/**
 * Ocena słowa przed rzutem i po nim, względem trwającej formuły.
 * - `pozaFormula`: słowo inkantowane bez formuły (Słowa Rozkazu), stan formuły się nie zmienia;
 * - `pasuje`: zajmuje miejsce `miejsce` (od 1);
 * - `zamkniecie`: Zamknięcie kończy formułę w dowolnym miejscu (`miejsce` > 0, gdy budowa ma na nie miejsce);
 * - `wolne`: Wolne Słowo, nie zajmuje miejsca (gdzie wolno go użyć, mówi opis słowa);
 * - `nowa`: słowo nie pasuje do następnego miejsca, ale pasuje do pierwszego: poprzednia formuła jest zerwana,
 *   a to słowo zaczyna ją od nowa;
 * - `poza`: słowo w złej kolejności, formuła jest zerwana.
 * `koniec`: czy po tym słowie formuła się kończy.
 * Z `zywiolJakoIntencja` (atut Intencja Żywiołu, skrypt `intencjaZywiolu`) Słowo Żywiołu zajmuje następne miejsce
 * Intencji (zwykłe, bez nazwy słowa ani grupy), gdy takie jest wśród następnych; wtedy jego rodzaj to „intencja”.
 * Gdy następne miejsce nie przyjmuje Intencji, zostaje Wolnym Słowem.
 * @param {{miejsca: object[]}} formula
 * @param {object[]} kroki  kroki trwającej formuły (puste, gdy dopiero się zaczyna)
 * @param {{nazwa: string, grupa: string, pozaFormula?: boolean}} slowo
 * @param {{zywiolJakoIntencja?: boolean}} [o]
 * @returns {{wynik: string, miejsce: number, rodzaj: string, koniec: boolean}}
 */
export function ocenSlowo(formula, kroki = [], slowo, { zywiolJakoIntencja = false } = {}) {
  const miejsca = formula?.miejsca ?? [];
  const rodzaj = rodzajSlowa(slowo);
  if (slowo.pozaFormula) return { wynik: "pozaFormula", miejsce: 0, rodzaj, koniec: false };
  const nastepne = nastepneMiejsca(miejsca, kroki);
  const numer = nastepne.find(i => pasuje(miejsca[i - 1], slowo)) ?? 0;
  if (rodzaj === "zamkniecie") return { wynik: "zamkniecie", miejsce: numer, rodzaj, koniec: true };
  if (numer) {
    const po = [...kroki, { miejsce: numer }];
    return { wynik: "pasuje", miejsce: numer, rodzaj, koniec: czyKoniec(miejsca, po) };
  }
  if (zywiolJakoIntencja && slowo.grupa === GRUPA_ZYWIOLOW) {
    const intencja = nastepne.find(i => miejsceIntencji(miejsca[i - 1])) ?? 0;
    if (intencja) return { wynik: "pasuje", miejsce: intencja, rodzaj: "intencja", koniec: czyKoniec(miejsca, [...kroki, { miejsce: intencja }]) };
  }
  if (rodzaj === "wolne") return { wynik: "wolne", miejsce: 0, rodzaj, koniec: false };
  if (kroki.length && pasuje(miejsca[0], slowo)) {
    return { wynik: "nowa", miejsce: 1, rodzaj, koniec: czyKoniec(miejsca, [{ miejsce: 1 }]) };
  }
  return { wynik: "poza", miejsce: 0, rodzaj, koniec: false };
}

/**
 * Ograniczenia formuły i słowa sprawdzane przed rzutem. System śledzi, nie blokuje: okno Inkantacji tylko ostrzega.
 * - formuła `bezPowtorzen` (rodzaje słów albo grupy z GRUPY_SLOW): słowo tego rodzaju albo grupy, które już padło
 *   w tej formule (Rarogona, Pętająca, Wolna: Intencja; Mokoszy: Projekcja; Welesa: Słowo Transformacji;
 *   Zaklinająca: Słowo Zaklinania);
 * - formuła `projekcje` (nazwy): Projekcja spoza tej listy (Pętająca: Łańcuch albo Pole Łańcuchów);
 * - słowo `formuly` (nazwy): słowo poza tymi formułami (Słowa Zaklinania: Formuła Zaklinająca);
 * - słowo `wymagaSlow` (nazwy): żadne z tych słów nie padło wcześniej w tej formule (Przez Wodę: Spojrzenie);
 * - Słowo Żywiołu, gdy w formule jest już `limitZywiolow` takich słów (MAGIA.arkana, Mieszanie Żywiołów).
 * @param {{nazwa?: string, bezPowtorzen?: string[], projekcje?: string[]}|null} formula  null: słowo bez formuły
 * @param {{nazwa: string, grupa?: string}[]} kroki  słowa trwającej formuły (z grupą słowa)
 * @param {{nazwa: string, grupa?: string, formuly?: string[], wymagaSlow?: string[]}} slowo
 * @param {{rodzaj?: string, limitZywiolow?: number}} [o]  `rodzaj`: rodzaj, który słowo zajmie (ocenSlowo)
 * @returns {{klucz: string, dane: object}[]}  klucz tłumaczenia (EL.Arkana.uwaga…) i dane do niego
 */
export function uwagiFormuly(formula, kroki = [], slowo = {}, { rodzaj = "", limitZywiolow = MAGIA.arkana.slowaZywiolow } = {}) {
  const uwagi = [];
  const nazwa = normalizuj(slowo.nazwa);
  const lista = v => (Array.isArray(v) ? v : []).map(normalizuj).filter(Boolean);
  const bez = lista(formula?.bezPowtorzen);
  if (bez.length && (bez.includes(rodzaj) || bez.includes(slowo.grupa)) && kroki.some(k => normalizuj(k.nazwa) === nazwa)) {
    uwagi.push({ klucz: "EL.Arkana.uwagaPowtorzone", dane: { slowo: slowo.nazwa, formula: formula.nazwa } });
  }
  const projekcje = lista(formula?.projekcje);
  if (rodzaj === "projekcja" && projekcje.length && !projekcje.includes(nazwa)) {
    uwagi.push({ klucz: "EL.Arkana.uwagaProjekcja", dane: { formula: formula.nazwa, projekcje: formula.projekcje.join(", ") } });
  }
  const formuly = lista(slowo.formuly);
  if (formuly.length && !formuly.includes(normalizuj(formula?.nazwa))) {
    uwagi.push({ klucz: "EL.Arkana.uwagaTylkoWFormule", dane: { slowo: slowo.nazwa, formuly: slowo.formuly.join(", ") } });
  }
  const wymaga = lista(slowo.wymagaSlow);
  if (wymaga.length && !kroki.some(k => wymaga.includes(normalizuj(k.nazwa)))) {
    uwagi.push({ klucz: "EL.Arkana.uwagaWymagaSlow", dane: { slowo: slowo.nazwa, slowa: slowo.wymagaSlow.join(", ") } });
  }
  if (slowo.grupa === GRUPA_ZYWIOLOW) {
    const ile = kroki.filter(k => k.grupa === GRUPA_ZYWIOLOW).length;
    if (ile >= n(limitZywiolow)) uwagi.push({ klucz: "EL.Arkana.uwagaZywioly", dane: { juz: ile, limit: n(limitZywiolow) } });
  }
  return uwagi;
}

/**
 * Po słowie jakiego rodzaju powstaje karta efektów, gdy formuła nie ma pola `wyzwala`: rodzaj ostatniego miejsca
 * z „(+)” za pierwszą Alokacją (Mokoszy i Dziewanny: Projekcja, Pętająca: Intencja, Bryzara i Wolna: Alokacja),
 * a bez takiego miejsca Alokacja. Zgadza się ze wszystkimi dziesięcioma formułami ze strony.
 * @param {object[]} miejsca
 */
export function wyzwalaZBudowy(miejsca = []) {
  const alokacja = miejsca.findIndex(m => m.rodzaj === "alokacja");
  if (alokacja < 0) return "alokacja";
  const wiele = miejsca.slice(alokacja).filter(m => m.wiele && RODZAJE_MIEJSC.includes(m.rodzaj)).at(-1);
  return wiele?.rodzaj ?? "alokacja";
}

/**
 * Karta efektów po słowie: powstaje po słowie rodzaju `wyzwala` (domyślnie Alokacja) albo na końcu formuły, gdy
 * formuła ma już Alokację, a od poprzedniej karty doszło jakieś słowo (poza Zamknięciem). Zamknięcie przed Alokacją
 * kończy formułę bez efektów.
 * @param {{wyzwala?: string, miejsca?: object[]}} formula  `wyzwala` puste: wyzwalaZBudowy
 * @param {object[]} kroki  wszystkie kroki formuły razem z nowym
 * @param {{karta?: number, koniec?: boolean}} [o]  `karta`: ile kroków objęła poprzednia karta
 * @returns {{slowa: object[], nowe: number}|null}  `nowe`: od którego indeksu słowa są nowe
 */
export function kartaWyzwolenia({ wyzwala = "", miejsca = [] } = {}, kroki = [], { karta = 0, koniec = false } = {}) {
  if (!kroki.some(k => k.rodzaj === "alokacja")) return null;
  const ostatni = kroki.at(-1);
  const poKarcie = kroki.slice(karta).filter(k => k.rodzaj !== "zamkniecie");
  if (!poKarcie.length) return null;
  if (ostatni?.rodzaj !== (wyzwala || wyzwalaZBudowy(miejsca)) && !koniec) return null;
  return { slowa: kroki, nowe: Math.min(karta, kroki.length) };
}

/**
 * Obszar na karcie efektów: które słowo daje przycisk „Połóż obszar” i czyje efekty trafiają w obszar.
 * - Obszar daje ostatnie nowe słowo, które go ma. Gdy doszła Alokacja bez nowej Projekcji (Bryzara, Wolna), kształt daje
 *   ostatnia Projekcja formuły, o ile ma obszar.
 * - W obszar trafiają nowe słowa oraz wszystkie Intencje i Słowa Żywiołów formuły: to nowe trafienie całym zaklęciem.
 *   Efekt Alokacji (Na Dłoń) dotyczy rzucającego, więc nie czeka na obszar.
 * @param {{rodzaj: string, grupa?: string, maObszar?: boolean}[]} slowa  słowa formuły po kolei
 * @param {number} nowe  od którego indeksu słowa są nowe (kartaWyzwolenia)
 * @returns {{zrodlo: number, wObszarze: number[]}}  `zrodlo`: indeks słowa z obszarem albo −1
 */
export function obszarKarty(slowa = [], nowe = 0) {
  const doszlo = rodzaj => slowa.some((k, i) => i >= nowe && k.rodzaj === rodzaj);
  let zrodlo = slowa.findLastIndex((k, i) => i >= nowe && k.maObszar);
  if (zrodlo < 0 && doszlo("alokacja") && !doszlo("projekcja")) {
    zrodlo = slowa.findLastIndex(k => k.rodzaj === "projekcja");
    if (!slowa[zrodlo]?.maObszar) zrodlo = -1;
  }
  if (zrodlo < 0) return { zrodlo: -1, wObszarze: [] };
  const wObszarze = slowa.map((k, i) => i).filter(i => slowa[i].rodzaj !== "alokacja"
    && (i >= nowe || i === zrodlo || slowa[i].rodzaj === "intencja" || slowa[i].grupa === "slowa-zywiolow"));
  return { zrodlo, wObszarze };
}

/**
 * Trudność Inkantacji słowa: Trudność słowa (0 = równa Poziomowi) + dodatek za każde Wzmocnienie
 * (rules/magia.mjs → trudnoscZaklecia, tryb z MAGIA.wzmocnienie).
 */
export function trudnoscSlowa({ trudnosc = 0, poziom = 0 } = {}, wzmocnienia = 0, o = {}) {
  return trudnoscZaklecia({ trudnosc: n(trudnosc) || n(poziom), poziom }, wzmocnienia, o);
}

/** Trudność bez Wzmocnień (do okna testu i kart). */
export const trudnoscPodstawowa = ({ trudnosc = 0, poziom = 0 } = {}) => n(trudnosc) || n(poziom);

/**
 * Kości w teście Alokacji za Wzmocnienia Pocisku w tej formule (treść słowa Pocisk). Słowo poznajemy po nazwie, więc
 * działa też kopia, która jest na karcie postaci od dawna. Nieudane słowo i tak działa, więc jego Wzmocnienia się liczą.
 * @param {{nazwa: string, wzmocnienia?: number}[]} kroki  wcześniejsze słowa trwającej formuły
 */
export function kosciPocisku(kroki = []) {
  return kroki.filter(k => normalizuj(k.nazwa) === "pocisk").reduce((s, k) => s + Math.max(0, n(k.wzmocnienia)), 0) * MAGIA.arkana.kosciPocisku;
}

/** Obrażenia rzucającego po nieudanym słowie: za każdy brakujący sukces MAGIA.arkana.obrazeniaZaBrak. */
export function obrazeniaZaPorazke(sukcesy, trudnosc, zaBrak = MAGIA.arkana.obrazeniaZaBrak) {
  return Math.max(0, n(trudnosc) - n(sukcesy)) * n(zaBrak);
}

/**
 * Odchylenie zaklęcia (Na Kogoś, Na Miejsce): każdy brakujący sukces znosi zaklęcie o 1 metr w kierunku z rzutu 1k8
 * (1 to północ, dalej zgodnie z zegarem). Ta sama zasada co przy rzucie preparatem (rules/rzut.mjs).
 * @returns {{brak: number, metry: number, kierunek: string|null}}
 */
export function odchylenieSlowa(sukcesy, potrzeba, k8) {
  return odchyleniePreparatu(sukcesy, potrzeba, k8);
}
