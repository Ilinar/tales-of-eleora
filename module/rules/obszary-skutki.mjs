/**
 * Skutki obszarów na mapie dla postaci, która w nich stoi, wchodzi albo z nich wychodzi (Pył Śnieżny: Zmrożenie na
 * początku tury, Ognista Oliwa: Podpalenie przy wejściu, Oliwa z Szamury: Oślepienie zdjęte po wyjściu). Czyste funkcje
 * bez globali Foundry: co komu się należy i jakie przyciski ma karta w czacie. Klej z mapą i czatem jest
 * w walka/obszary-skutki.mjs. System niczego nie nakłada sam: karta proponuje przyciski (śledzi, nie blokuje).
 *
 * Pole `skutkiObszaru` źródła (receptura, słowo, modlitwa, Litania, Emanacja, Pieśń, zaklęcie) trafia przy kładzeniu
 * do flagi Regionu (`skutki`). Listy według chwili (MOMENTY_SKUTKOW), każda pozycja to jeden skutek:
 * - `efekt: true` — efekt źródła (pole `czasowy`, przycisk „Nałóż” jak na karcie rzutu);
 * - `stan` (+ `poziom`, `tury`) — stan jako osobny efekt; przy Unieruchomieniu `opis` podaje Siłę;
 * - `obrazenia` + `typ` (+ `nieuniknione`) — obrażenia przyciskiem „Nałóż”; `typ: leczenie` leczy (Magiczne Leczenie);
 * - `test` (atrybut albo umiejętność) + `trudnosc` (+ `opis`, np. „przed ruchem”) — przycisk testu dla właściciela postaci;
 * - `zdejmij` — stan do zdjęcia przyciskiem (tylko po wyjściu);
 * - sam `opis` — przypomnienie bez przycisku.
 * `sasiedzi: true` przy stanie albo obrażeniach (tylko `poczatekTuryEfektu`): przycisk „Nałóż” dla postaci obok tej,
 * która ma efekt, a nie dla niej (Nosiciel); przy samym opisie: przypomnienie tylko wtedy, gdy ktoś stoi obok.
 * `raz: true`: skutki wejścia i ruchu dostaje każda postać tylko raz (Żar); flaga Regionu pamięta ją w `dotknieci`.
 * `razWRundzie: true`: skutki wejścia i ruchu każda postać dostaje raz na rundę walki (Grzęzawisko Osłabienia: „po raz
 * pierwszy w rundzie wchodzi”); flaga Regionu pamięta „postać|walka:runda” w `dotknieciRunda`. Poza walką bez limitu.
 */
import { ATRYBUTY, UMIEJETNOSCI, STANY, TYPY_OBRAZEN_NAKLADANYCH } from "../config.mjs";
import { TURY_KRWAWIENIA } from "./krwawienie.mjs";

const n = v => Number(v) || 0;

/**
 * Chwile, w których obszar daje skutek:
 * - `wejscie`: żeton wszedł do obszaru (także gdy tylko przez niego przeszedł);
 * - `ruch`: żeton poruszył się w obszarze albo do niego wszedł (Żar: „każdy kto porusza się w jego obszarze”);
 * - `poczatekTury`, `koniecTury`: tura postaci zaczyna się albo kończy, gdy żeton stoi w obszarze;
 * - `wyjscie`: żeton wyszedł z obszaru (także po przejściu przez niego);
 * - `poczatekTuryEfektu`: początek tury postaci, która ma efekt tego źródła, także poza obszarem (Oliwa z Cykuty:
 *   „Podpaleni do momentu ugaszenia na początku każdej tury…”). Efekt znika po ugaszeniu, więc karta też;
 * - `poczatekTuryUzywajacego`: początek tury postaci, która nałożyła efekt tego źródła: karta dla każdej postaci, która
 *   ma ten efekt i jego stan (Schwytanie hieny: „Schwytani przez ciebie… na początku twojej tury”);
 * - `poczatekTuryWlasnej`: początek tury postaci, która ma tę cechę na karcie (Śluz Damokosza leczy samego Damokosza).
 */
export const MOMENTY_SKUTKOW = ["wejscie", "ruch", "poczatekTury", "koniecTury", "wyjscie", "poczatekTuryEfektu", "poczatekTuryUzywajacego",
  "poczatekTuryWlasnej", "koniecTuryEfektuBezRuchu"];

/**
 * Chwile, w których źródło działa przez efekt na postaci: „Nałóż” zostawia na niej wpis efektu także wtedy, gdy pole
 * `czasowy` nie ma stanów ani efektów (Mdłości: sam znacznik „pod wpływem zaklęcia”), bo karta szuka tego wpisu.
 */
export const MOMENTY_EFEKTU = ["poczatekTuryEfektu", "poczatekTuryUzywajacego", "koniecTuryEfektuBezRuchu"];

/** Chwile, w których działa `raz` (każda postać tylko raz). */
const MOMENTY_RAZ = ["wejscie", "ruch"];

/** Pola jednego skutku w pliku treści. */
export const POLA_SKUTKU = ["efekt", "stan", "poziom", "tury", "obrazenia", "typ", "nieuniknione", "sasiedzi", "test", "trudnosc", "zdejmij", "opis"];

/** Typy obrażeń skutku: typy obrażeń i `leczenie` (config.TYPY_OBRAZEN_NAKLADANYCH). */
export const TYPY_SKUTKU = TYPY_OBRAZEN_NAKLADANYCH;

/** Rodzaj skutku z jego pól: efekt, stan, obrazenia, test, zdejmij, opis albo null (pusty wpis). */
export function rodzajSkutku(s) {
  if (!s || typeof s !== "object") return null;
  if (s.efekt) return "efekt";
  if (s.zdejmij) return "zdejmij";
  if (s.stan) return "stan";
  if (n(s.obrazenia) > 0) return "obrazenia";
  if (s.test) return "test";
  if (String(s.opis ?? "").trim()) return "opis";
  return null;
}

/** Jeden skutek tylko z polami, które mają znaczenie dla jego rodzaju (null: pusty albo nieznany). */
function czystySkutek(s) {
  const rodzaj = rodzajSkutku(s);
  const opis = String(s?.opis ?? "").trim();
  const sasiedzi = s?.sasiedzi ? { sasiedzi: true } : {};
  switch (rodzaj) {
    case "efekt": return { efekt: true };
    case "zdejmij": return { zdejmij: String(s.zdejmij) };
    case "stan": return { stan: String(s.stan), poziom: Math.max(1, n(s.poziom) || 1), ...(n(s.tury) > 0 ? { tury: n(s.tury) } : {}), ...sasiedzi, ...(opis ? { opis } : {}) };
    case "obrazenia": return { obrazenia: n(s.obrazenia), typ: s.typ || "fizyczne", ...(s.nieuniknione ? { nieuniknione: true } : {}), ...sasiedzi };
    case "test": return { test: String(s.test), trudnosc: Math.max(0, n(s.trudnosc)), ...(opis ? { opis } : {}) };
    case "opis": return { opis, ...sasiedzi };
    default: return null;
  }
}

/**
 * Skutki obszaru w postaci do flagi Regionu: każda chwila to lista skutków (bez pustych), `raz` jako tak/nie.
 * Brak pola albo same puste listy: null (obszar bez skutków).
 * @param {object|null|undefined} skutki  pole `skutkiObszaru` źródła
 */
export function skutkiDoFlagi(skutki) {
  if (!skutki || typeof skutki !== "object") return null;
  const w = {};
  for (const m of MOMENTY_SKUTKOW) {
    const lista = (Array.isArray(skutki[m]) ? skutki[m] : []).map(czystySkutek).filter(Boolean);
    if (lista.length) w[m] = lista;
  }
  if (!Object.keys(w).length) return null;
  if (skutki.raz) w.raz = true;
  if (skutki.razWRundzie) w.razWRundzie = true;
  return w;
}

/** Czy źródło działa przez efekt na postaci (MOMENTY_EFEKTU), więc „Nałóż” ma zostawić wpis efektu. */
export const dzialaPrzezEfekt = skutki => MOMENTY_EFEKTU.some(m => skutkiDoFlagi(skutki)?.[m]?.length);

/** Czy źródło ma choć jeden skutek obszaru. */
export const maSkutki = skutki => !!skutkiDoFlagi(skutki);

/** Wpis `dotknieciRunda`: postać i runda walki („walka:runda”). */
const wpisRundy = (uuid, runda) => `${uuid}|${runda}`;

/**
 * Skutki obszaru (flaga Regionu) w danej chwili dla postaci `uuid`. Przy `raz` postać, która już je dostała
 * (`flaga.dotknieci`), nie dostaje ich drugi raz; przy `razWRundzie` nie dostaje ich drugi raz w tej samej rundzie.
 * @param {object} flaga  flaga obszaru (rules/obszary.mjs → flagaObszaru)
 * @param {string} moment  MOMENTY_SKUTKOW
 * @param {string} [uuid]  postać w obszarze
 * @param {string} [runda]  bieżąca runda walki („walka:runda”), pusta poza walką
 */
export function skutkiZFlagi(flaga, moment, uuid = "", runda = "") {
  const lista = flaga?.skutki?.[moment];
  if (!Array.isArray(lista) || !lista.length) return [];
  if (flaga.skutki.raz && MOMENTY_RAZ.includes(moment) && uuid && (flaga.dotknieci ?? []).includes(uuid)) return [];
  if (flaga.skutki.razWRundzie && MOMENTY_RAZ.includes(moment) && uuid && runda
    && (flaga.dotknieciRunda ?? []).includes(wpisRundy(uuid, runda))) return [];
  return lista;
}

/**
 * Czy obszar ma `razWRundzie` i postać dostała teraz w walce skutki wejścia albo ruchu: wtedy jej wpis z tą rundą
 * trafia do `dotknieciRunda` (starszy wpis tej postaci znika).
 * @returns {string[]|null}  nowa lista `dotknieciRunda` albo null (bez zmiany)
 */
export function dotknieciRundaPo(flaga, uuid, momenty = [], runda = "") {
  if (!flaga?.skutki?.razWRundzie || !uuid || !runda || !momenty.some(m => MOMENTY_RAZ.includes(m) && flaga.skutki[m]?.length)) return null;
  const stare = flaga.dotknieciRunda ?? [];
  const wpis = wpisRundy(uuid, runda);
  return stare.includes(wpis) ? null : [...stare.filter(x => !x.startsWith(`${uuid}|`)), wpis];
}

/**
 * Czy efekt na postaci jeszcze działa: efekt ze stanami tylko wtedy, gdy postać ma choć jeden z nich („do momentu
 * ugaszenia”: Podpalenie; Schwytanie: Unieruchomienie), efekt bez stanów zawsze (znacznik Mdłości).
 * @param {{stan: string}[]} stany  stany efektu
 * @param {(stan: string) => boolean} maStan
 */
export const efektTrwa = (stany = [], maStan = () => false) => !stany?.length || stany.some(x => maStan(x?.stan));

/** Czy przedmiot o tym uuid (klucz efektu na postaci) należy do postaci `aktor` (uuid): Schwytanie tej hieny. */
export const przedmiotPostaci = (klucz, aktor) => !!klucz && !!aktor && String(klucz).startsWith(`${aktor}.Item.`);

/** Czy obszar ma skutki ruchu (wejście, ruch w środku albo wyjście), więc trzeba śledzić żetony po ruchu. */
export const maSkutkiRuchu = flaga => ["wejscie", "ruch", "wyjscie"].some(m => flaga?.skutki?.[m]?.length);

/**
 * Czy obszar ma `raz` i postać dostała teraz skutki, które to liczą: wtedy jej uuid trafia do `dotknieci`.
 * @returns {string[]|null}  nowa lista `dotknieci` albo null (bez zmiany)
 */
export function dotknieciPo(flaga, uuid, momenty = []) {
  if (!flaga?.skutki?.raz || !uuid || !momenty.some(m => MOMENTY_RAZ.includes(m) && flaga.skutki[m]?.length)) return null;
  const stare = flaga.dotknieci ?? [];
  return stare.includes(uuid) ? null : [...stare, uuid];
}

/**
 * Co zrobił żeton względem obszaru w jednym ruchu, z odcinków drogi (Foundry: TokenDocument →
 * segmentizeRegionMovementPath, typ odcinka: 1 wejście, −1 wyjście, 0 ruch w środku; CONST.REGION_MOVEMENT_SEGMENTS).
 * Przejście przez obszar to wejście i wyjście naraz. Wyjście i powrót w tym samym ruchu to samo wejście (żeton kończy
 * w środku, więc nie ma czego zdejmować).
 * @param {number[]} typy  typy odcinków drogi w tym obszarze
 * @param {boolean} wSrodku  czy żeton stoi w obszarze po ruchu
 * @returns {{wejscie: boolean, ruch: boolean, wyjscie: boolean}}
 */
export function ruchWzgledemObszaru(typy = [], wSrodku = false) {
  const wejscie = typy.includes(1);
  return { wejscie, ruch: wejscie || typy.includes(0), wyjscie: typy.includes(-1) && !wSrodku };
}

/**
 * Punkty na drodze żetonu co `krok` pikseli, z początkiem i końcem każdego odcinka. Pierwszy punkt to miejsce startu:
 * służy tylko do porównania (Mina liczy wejście na pole, nie zejście z niego; wchodziNaPole). Odcinek, który kończy
 * się punktem ze `skok: true` (teleport w Foundry), nie ma punktów pośrednich, a jego koniec też ma `skok: true`.
 * @param {{x: number, y: number, skok?: boolean}[]} punkty  punkty drogi w pikselach
 * @param {number} krok  odstęp w pikselach (np. pół pola)
 */
export function punktyNaDrodze(punkty = [], krok = 50) {
  const wynik = [];
  const k = Math.max(1, n(krok));
  for (let i = 0; i < punkty.length; i++) {
    const b = { x: n(punkty[i].x), y: n(punkty[i].y) };
    if (i === 0) { wynik.push(b); continue; }
    if (punkty[i].skok) { wynik.push({ ...b, skok: true }); continue; }
    const a = { x: n(punkty[i - 1].x), y: n(punkty[i - 1].y) };
    const ile = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / k);
    for (let j = 1; j <= ile; j++) wynik.push({ x: Math.round(a.x + (b.x - a.x) * j / ile), y: Math.round(a.y + (b.y - a.y) * j / ile) });
    if (!ile) wynik.push(b);
  }
  return wynik;
}

/**
 * Czy droga wchodzi na pole: któryś punkt (bez startu) leży na polu, a punkt przed nim nie. Start na polu i zejście
 * z niego to nie wejście (Saper zostawia Minę pod sobą i odchodzi); zejście i powrót to wejście. Punkt ze `skok: true`
 * (teleport) nie wchodzi na pole.
 * @param {{x: number, y: number, skok?: boolean}[]} punkty  punkty drogi (punktyNaDrodze)
 * @param {(p: {x: number, y: number}) => boolean} naPolu
 */
export function wchodziNaPole(punkty = [], naPolu = () => false) {
  let byl = punkty.length ? naPolu(punkty[0]) : false;
  for (let i = 1; i < punkty.length; i++) {
    const jest = naPolu(punkty[i]);
    if (jest && !byl && !punkty[i].skok) return true;
    byl = jest;
  }
  return false;
}

/**
 * Czy tura daje kartę skutków: nie, gdy Foundry ją przeskoczyło (`context.skipped`: pominięci pokonani, przeskok
 * tur albo rund) i gdy uczestnik jest pokonany.
 * @param {{skipped?: boolean}|undefined} context  kontekst Combat#_onStartTurn i _onEndTurn
 * @param {boolean} pokonany  Combatant#isDefeated
 */
export const turaDajeKarte = (context, pokonany = false) => !context?.skipped && !pokonany;

/**
 * Co karta ma przy skutku „zdejmij”: przycisk, gdy postać ma efekt z tego obszaru (klucz z `klucze`) z tym stanem;
 * uwagę, gdy ma ten stan tylko z innego źródła (zostaje, MG zdejmuje go ręcznie); nic, gdy stanu nie ma.
 * @param {{stan: string, klucze?: string[]}} z  pozycja `zdejmij` z przyciskiSkutkow
 * @param {{klucz: string, stany: string[]}[]} efekty  efekty czasowe postaci (klucz i id stanów)
 * @param {boolean} maStan  czy postać ma ten stan z jakiegokolwiek źródła
 * @returns {"przycisk"|"uwaga"|null}
 */
export function zdejmowanie(z, efekty = [], maStan = false) {
  if ((efekty ?? []).some(e => (z?.klucze ?? []).includes(e.klucz) && (e.stany ?? []).includes(z.stan))) return "przycisk";
  return maStan ? "uwaga" : null;
}

/* ---------- Zdolności właściciela obszaru ---------- */

/** Rodzaje obszarów zaklęć (config.OBSZARY: zaklecieKolo, zaklecieAura, zaklecieStozek, zaklecieLinia). */
export const OBSZARY_ZAKLEC = ["zaklecieKolo", "zaklecieAura", "zaklecieStozek", "zaklecieLinia"];

/**
 * Zdolności, które dokładają skutek obszarom swojego właściciela (skrypt postaci, config.SKRYPTY_ATUTOW):
 * - `moment`: chwila (MOMENTY_SKUTKOW); `rodzaje`: rodzaje obszarów (config.OBSZARY) tej postaci;
 * - `ile`: w ilu różnych takich obszarach postać musi stać (Dusząca Mieszanka: w dwóch Pyłach);
 * - `wrog`: tylko przeciwnik właściciela (inne nastawienie żetonu);
 * - `warunek`: czego system nie wie (np. czy Projekcję wzmocniło Słowo Woda) — karta to dopisuje (lang:
 *   EL.Obszar.Skutki.warunek.<skrypt>), a gracz decyduje, czy kliknąć;
 * - `skutki`: skutki jak w polu `skutkiObszaru`.
 */
export const SKUTKI_ZDOLNOSCI = {
  // Cień, poziom 7: przeciwnik na początku tury w obszarze dwóch różnych Pyłów postaci: 3 obrażenia Ogłuszające
  // (w systemie: Obuchowe).
  duszacaMieszanka: { moment: "poczatekTury", rodzaje: ["pyl"], ile: 2, wrog: true, skutki: [{ obrazenia: 3, typ: "obuchowe" }] },
  // Błękitne Czarodziejki, poziom 4: przeciwnik kończy turę w Projekcji wzmocnionej Żywiołem Wody: 2 Ogłuszające.
  topienie: { moment: "koniecTury", rodzaje: OBSZARY_ZAKLEC, ile: 1, wrog: true, warunek: true, skutki: [{ obrazenia: 2, typ: "obuchowe" }] },
  // Błękitne Czarodziejki, poziom 9: przeciwnik zaczyna turę w Projekcji wzmocnionej Słowem Woda: Unieruchomienie
  // z Siłą 1 i 1 więcej za każde Wzmocnienie Słowa Woda.
  uchwytWody: { moment: "poczatekTury", rodzaje: OBSZARY_ZAKLEC, ile: 1, wrog: true, warunek: true,
    skutki: [{ stan: "unieruchomienie", poziom: 1, opis: "Siła 1 i 1 więcej za każde Wzmocnienie Słowa Woda" }] }
};

/**
 * Skutki ze zdolności właścicieli obszarów, w których stoi postać.
 * @param {{id: string, flaga: object}[]} obszary  obszary, w których stoi żeton
 * @param {Object<string, {skrypty?: {skrypt: string, zrodlo?: string}[], wrog?: boolean}>} wlasciciele  uuid postaci →
 *   jej skrypty i czy postać w obszarze jest jej przeciwnikiem
 * @param {string} moment
 * @returns {{skrypt: string, zrodlo: string, aktor: string, warunek: boolean, skutki: object[], obszary: string[]}[]}
 */
export function skutkiZdolnosci(obszary = [], wlasciciele = {}, moment = "poczatekTury") {
  const wynik = [];
  for (const [uuid, w] of Object.entries(wlasciciele)) {
    for (const { skrypt, zrodlo = "" } of w?.skrypty ?? []) {
      const cfg = SKUTKI_ZDOLNOSCI[skrypt];
      if (!cfg || cfg.moment !== moment || (cfg.wrog && !w.wrog)) continue;
      if (wynik.some(x => x.skrypt === skrypt && x.aktor === uuid)) continue;
      const pasujace = obszary.filter(o => o.flaga?.aktor === uuid && cfg.rodzaje.includes(o.flaga.rodzaj));
      if (pasujace.length < (cfg.ile ?? 1)) continue;
      wynik.push({ skrypt, zrodlo, aktor: uuid, warunek: !!cfg.warunek, skutki: cfg.skutki, obszary: pasujace.map(o => o.flaga.nazwa ?? "") });
    }
  }
  return wynik;
}

/* ---------- Karta w czacie: przyciski ---------- */

/** Klucz testu: atrybut albo umiejętność (null: nieznany). */
export function rodzajTestu(test) {
  if (ATRYBUTY[test]) return "atrybut";
  if (UMIEJETNOSCI[test]) return "umiejetnosc";
  return null;
}

/**
 * Skutki jednego wpisu karty jako dane przycisków: „Nałóż” (walka/efekty-czasowe.mjs, z celem: postać w obszarze),
 * testy, stany do zdjęcia i przypomnienia.
 * @param {object[]} skutki  lista skutków (skutkiZFlagi, skutkiZdolnosci)
 * @param {object} o
 * @param {{aktor: string, nazwa: string}} o.cel  postać w obszarze
 * @param {string} o.nazwa  nazwa wpisu (obszar albo zdolność) — nazwa efektu przy „Nałóż”
 * @param {string} o.aktor  uuid właściciela obszaru (używający efektu)
 * @param {string} o.klucz  klucz efektu na postaci (ten sam przy każdym nałożeniu z tego obszaru: wpis się wymienia)
 * @param {object[]} [o.nakladanie]  efekt źródła (flaga obszaru `nakladanie`) dla skutku `efekt`
 * @param {{aktor: string, nazwa: string}[]} [o.sasiedzi]  postacie obok tej z karty (skutki z `sasiedzi: true`)
 * @returns {{nakladanie: object[], testy: object[], zdejmij: object[], opisy: string[]}}
 */
export function przyciskiSkutkow(skutki = [], { cel, nazwa = "", aktor = "", klucz = "", nakladanie = [], sasiedzi = [] } = {}) {
  const w = { nakladanie: [], testy: [], zdejmij: [], opisy: [] };
  const cele = cel ? [{ aktor: cel.aktor, nazwa: cel.nazwa }] : [];
  const obok = (sasiedzi ?? []).filter(x => x?.aktor).map(x => ({ aktor: x.aktor, nazwa: x.nazwa ?? "" }));
  // Efekt z obszaru: tylko na postać z karty, bez „Nałóż na siebie” (pole `tylkoCele`, walka/efekty-czasowe.mjs).
  const wpis = (d, naKogo = cele) => ({ nazwa, img: "", aktor, zrodlo: nazwa, tury: 0, koniec: "turaCelu", liczy: aktor, coIle: 1, efekty: [], stany: [], obrazenia: [], ...d,
    cele: naKogo, tylkoCele: true });
  // Nosiciel: skutek z `sasiedzi` dla postaci obok; gdy nikt nie stoi obok, nie ma przycisku ani opisu tego skutku.
  // Pozostałe skutki tego samego źródła zostają.
  skutki.forEach((s, i) => {
    const naKogo = s?.sasiedzi ? obok : cele;
    if (s?.sasiedzi && !obok.length) return;
    switch (rodzajSkutku(s)) {
      case "efekt":
        for (const d of nakladanie ?? []) if (d) w.nakladanie.push({ ...d, cele, tylkoCele: true });
        break;
      case "stan": {
        if (!(s.stan in STANY)) break;
        const stan = { stan: s.stan, poziom: Math.max(1, n(s.poziom) || 1), tury: TURY_KRWAWIENIA,
          ...(s.stan === "unieruchomienie" && s.opis ? { silaUnieruchomienia: "opis" } : {}) };
        w.nakladanie.push(wpis({ klucz: `${klucz}:stan:${s.stan}`, tury: n(s.tury), stany: [stan] }, naKogo));
        if (s.opis) w.opisy.push(s.opis);
        break;
      }
      case "obrazenia":
        w.nakladanie.push(wpis({ klucz: `${klucz}:obrazenia:${i}`,
          obrazenia: [{ typ: TYPY_SKUTKU.includes(s.typ) ? s.typ : "fizyczne", wartosc: n(s.obrazenia), nieuniknione: !!s.nieuniknione, rosnie: false }] }, naKogo));
        break;
      case "test":
        if (rodzajTestu(s.test)) w.testy.push({ test: s.test, trudnosc: Math.max(0, n(s.trudnosc)), opis: s.opis ?? "", zrodlo: nazwa });
        break;
      case "zdejmij":
        if (s.zdejmij in STANY) w.zdejmij.push({ stan: s.zdejmij, klucze: (nakladanie ?? []).map(d => d?.klucz).filter(Boolean), zrodlo: nazwa });
        break;
      case "opis":
        w.opisy.push(s.opis);
        break;
    }
  });
  return w;
}

/** Klucz przycisku testu, zdjęcia albo Miny na karcie skutków (zapis „zrobione”). */
export const kluczPrzycisku = (rodzaj, nr) => `${rodzaj}:${nr}`;
