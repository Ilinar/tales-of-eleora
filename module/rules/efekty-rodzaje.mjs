/**
 * Rodzaje efektu nakładanego (pole `czasowy`) ponad efekty, stany i obrażenia: wybór atrybutu przy „Nałóż”,
 * zdejmowanie stanów, leczenie wybranego rodzaju obrażeń i Zatrucia, trwanie do końca walki albo zaklęcia i efekt,
 * który znika razem ze swoim stanem. Każdy rodzaj ma listę w config.mjs (WYBORY_ATRYBUTU, ZDEJMOWANIE, LECZENIA,
 * TRWANIE_EFEKTU), więc kolejny wariant dopisuje się tam. Czyste funkcje bez Foundry (testy w Node).
 */
import { STANY, WYBORY_ATRYBUTU, RODZAJE_Z_WYBOREM, LECZENIA, ZDEJMOWANIE, STANY_POZYTYWNE, STANY_POZA_NEGATYWNYMI, SKRYPTY_ATUTOW } from "../config.mjs";

const n = v => Number(v) || 0;

/* ---------- Wybór atrybutu ---------- */

/** Klucz wyboru: wszystkie pozycje z tym samym rodzajem i celem (np. stała część i część z Wzmocnień) dostają ten sam wybór. */
export const kluczWyboru = e => `${e.rodzaj}:${e.cel}`;

/** Definicja wyboru pozycji efektu (WYBORY_ATRYBUTU) albo null, gdy cel to zwykły atrybut. */
const wyborPozycji = e => (RODZAJE_Z_WYBOREM.includes(e?.rodzaj) ? WYBORY_ATRYBUTU[e.cel] ?? null : null);

/**
 * Wybory, o które „Nałóż” pyta klikającego: jeden na klucz, z sumą wartości pozycji (podpowiedź w oknie).
 * @param {object[]} efekty  efekty po pomnożeniu (pomnozEfekt)
 * @returns {{klucz: string, rodzaj: string, cel: string, tryb: "jeden"|"liczby", atrybuty: string[], wartosc: number}[]}
 */
export function wyboryEfektu(efekty = []) {
  const wynik = [];
  for (const e of efekty ?? []) {
    const def = wyborPozycji(e);
    if (!def) continue;
    const klucz = kluczWyboru(e);
    const jest = wynik.find(w => w.klucz === klucz);
    if (jest) jest.wartosc += n(e.wartosc);
    else wynik.push({ klucz, rodzaj: e.rodzaj, cel: e.cel, tryb: def.tryb, atrybuty: [...def.atrybuty], wartosc: n(e.wartosc) });
  }
  return wynik;
}

/**
 * Efekty po wyborze klikającego. Tryb `jeden`: pozycja dostaje wybrany atrybut (bez wyboru odpada). Tryb `liczby`:
 * pierwsza pozycja klucza zamienia się w pozycję na każdy atrybut z wpisaną liczbą (znak z pozycji; 0 znaczy „bez
 * zmiany”, więc odpada), kolejne pozycje tego klucza odpadają, bo liczby już je obejmują.
 * @param {object[]} efekty
 * @param {Record<string, string|Record<string, number>>} [wybor]  klucz → atrybut albo { atrybut: liczba }
 */
export function zastosujWyborAtrybutow(efekty = [], wybor = {}) {
  const uzyte = new Set();
  return (efekty ?? []).flatMap(e => {
    const def = wyborPozycji(e);
    if (!def) return [e];
    const klucz = kluczWyboru(e);
    const w = wybor?.[klucz];
    if (def.tryb === "jeden") return def.atrybuty.includes(w) ? [{ ...e, cel: w }] : [];
    if (uzyte.has(klucz)) return [];
    uzyte.add(klucz);
    const znak = n(e.wartosc) < 0 ? -1 : 1;
    const { rosnie, ...reszta } = e;
    return def.atrybuty.filter(a => Number.isFinite(w?.[a]) && Math.trunc(w[a]) !== 0)
      .map(a => ({ ...reszta, cel: a, wartosc: znak * Math.abs(Math.trunc(w[a])) }));
  });
}

/* ---------- Zdejmowanie stanów ---------- */

/**
 * Ile Przypadłości klikający wybiera przy „Nałóż” (pozycje z `wybor` w ZDEJMOWANIE) i z których stanów celu.
 * Wybór „negatywnych” pomija stany z STANY_POZA_NEGATYWNYMI (Inspiracja, Szał, Flankowanie, Osaczenie); jedna pozycja „wybrany” pozwala wybrać każdą.
 * @param {{stan: string, poziom?: number}[]} zdejmij  pozycje po pomnożeniu
 * @param {Record<string, number>} stany  stany celu (id → poziom)
 * @returns {{ile: number, dostepne: string[]}}
 */
export function wyborStanow(zdejmij = [], stany = {}) {
  let ile = 0, tylkoNegatywne = true;
  for (const z of zdejmij ?? []) {
    const def = ZDEJMOWANIE[z?.stan];
    if (!def?.wybor) continue;
    ile += Math.max(1, n(z.poziom));
    if (def.wybor === "wszystkie") tylkoNegatywne = false;
  }
  const dostepne = Object.keys(stany ?? {}).filter(id => id in STANY && n(stany[id]) > 0 && (!tylkoNegatywne || !STANY_POZA_NEGATYWNYMI.includes(id)));
  return { ile, dostepne: ile ? dostepne : [] };
}

/**
 * Co zdjąć z celu: nowe poziomy stanów (0 = stan znika w całości, ze wszystkich źródeł) i rodzaje receptur, których
 * efekty znikają. `poziom: 0` w pozycji zdejmuje cały stan, liczba zdejmuje tyle poziomów (Krwawienie: od tych, które
 * skończą się najwcześniej, robi to actor.ustawStan). Stan, którego cel nie ma, nie trafia do planu.
 * @param {{stan: string, poziom?: number}[]} zdejmij  pozycje po pomnożeniu
 * @param {Record<string, number>} stany  stany celu (id → poziom)
 * @param {string[]} [wybrane]  Przypadłości wybrane przez klikającego (najwyżej tyle, ile mówi wyborStanow)
 * @returns {{stany: Record<string, number>, efekty: string[]}}
 */
export function planZdejmowania(zdejmij = [], stany = {}, wybrane = []) {
  const ile = {};
  const efekty = new Set();
  let doWyboru = 0;
  for (const z of zdejmij ?? []) {
    const def = ZDEJMOWANIE[z?.stan];
    if (def?.efekty) { efekty.add(def.efekty); continue; }
    if (def?.wybor) { doWyboru += Math.max(1, n(z.poziom)); continue; }
    if (!(z?.stan in STANY)) continue;
    ile[z.stan] = n(z.poziom) > 0 && ile[z.stan] !== Infinity ? (ile[z.stan] ?? 0) + n(z.poziom) : Infinity;
  }
  for (const id of [...new Set(wybrane ?? [])].slice(0, doWyboru)) if (id in STANY) ile[id] = Infinity;
  const wynik = {};
  for (const [id, p] of Object.entries(ile)) {
    const jest = n(stany?.[id]);
    if (jest > 0) wynik[id] = p === Infinity ? 0 : Math.max(0, jest - p);
  }
  return { stany: wynik, efekty: [...efekty] };
}

/* ---------- Leczenie ---------- */

/**
 * Leczenie jednego rodzaju z LECZENIA na liczbach postaci. Magiczne dolicza się do Magicznego Leczenia i nie leczy
 * ponad jego limit (Zdrowie maksymalne); `tylko: "obuchowe"` leczy same Obrażenia Ogłuszające, inne najpierw Fizyczne;
 * `zatrucie` zmniejsza Zatrucie. Nie leczy więcej, niż postać ma obrażeń albo Zatrucia.
 * @param {{max?: number, magia?: number, fizyczne?: number, obuchowe?: number, zatrucie?: number}} z
 * @param {string} typ  klucz LECZENIA
 * @param {number} ile
 * @returns {{fizyczne: number, obuchowe: number, magia: number, zatrucie: number, wyleczone: number}}
 */
export function zastosujLeczenie(z = {}, typ = "", ile = 0) {
  const def = LECZENIA[typ];
  const w = { fizyczne: n(z.fizyczne), obuchowe: n(z.obuchowe), magia: n(z.magia), zatrucie: n(z.zatrucie), wyleczone: 0 };
  const chce = Math.max(0, Math.floor(n(ile)));
  if (!def || !chce) return w;
  if (def.zatrucie) {
    const x = Math.min(chce, w.zatrucie);
    return { ...w, zatrucie: w.zatrucie - x, wyleczone: x };
  }
  const limit = def.magiczne ? Math.max(0, n(z.max) - w.magia) : Infinity;
  const rany = def.tylko === "obuchowe" ? w.obuchowe : w.fizyczne + w.obuchowe;
  const x = Math.min(chce, limit, rany);
  if (def.tylko === "obuchowe") w.obuchowe -= x;
  else {
    const zFizycznych = Math.min(x, w.fizyczne);
    w.fizyczne -= zFizycznych;
    w.obuchowe -= x - zFizycznych;
  }
  if (def.magiczne) w.magia += x;
  return { ...w, wyleczone: x };
}

/* ---------- Trwanie ---------- */

/**
 * Przedłużenia efektu zdolności o nazwie `nazwa` ze skryptów postaci (pole `przedluzenie` w SKRYPTY_ATUTOW), np.
 * Pomazaniec Boży: Łaska na sobie do końca walki.
 * @param {{skrypt: string}[]} skrypty  skrypty postaci (system.skrypty)
 * @returns {{gdy: string, trwaDo: string}[]}
 */
export function przedluzeniaZeSkryptow(skrypty = [], nazwa = "") {
  return (skrypty ?? []).map(s => SKRYPTY_ATUTOW[s?.skrypt]).filter(d => d?.przedluzenie && d.zdolnosc === nazwa)
    .map(d => ({ gdy: d.przedluzenie.gdy ?? "", trwaDo: d.przedluzenie.trwaDo }));
}

/**
 * Jak długo trwa efekt na celu w chwili „Nałóż”: pierwsze pasujące przedłużenie ze skryptu (`gdy: "naSiebie"`: tylko
 * na postaci, która użyła), potem `trwaDo` z pola „czasowy”. Trwanie działa tylko wtedy, gdy jest czego się trzymać
 * (zaklęcie używającego albo walka trwa); wtedy efekt nie liczy tur. Inaczej zwykłe tury.
 * @param {{tury?: number, trwaDo?: string, przedluzenia?: {gdy: string, trwaDo: string}[]}} d
 * @param {{naSiebie?: boolean, zaklecie?: boolean, walka?: boolean}} warunki
 * @returns {{tury: number, trwaDo: string}}
 */
export function trwanieEfektu(d = {}, { naSiebie = false, zaklecie = false, walka = false } = {}) {
  const trwa = { zaklecie, walka };
  const p = (d.przedluzenia ?? []).find(x => (x.gdy !== "naSiebie" || naSiebie) && trwa[x.trwaDo]);
  const trwaDo = p?.trwaDo ?? (d.trwaDo && trwa[d.trwaDo] ? d.trwaDo : "");
  return trwaDo ? { tury: 0, trwaDo } : { tury: n(d.tury), trwaDo: "" };
}

/**
 * Czy trwa zaklęcie, z którego pochodzi efekt (`trwaDo: zaklecie`): rzucający ma trwającą Inkantację, a wiadomość z „Nałóż”
 * jest jednym z jej kroków albo efekt pochodzi z przedmiotu tej Inkantacji (zaklęcie, Słowo, formuła, Inwokacja).
 * Inne trwające zaklęcie rzucającego się nie liczy.
 * @param {{forma?: string, zrodlo?: string, kroki?: {przedmiot?: string, wiadomosc?: string}[]}|null} inkantacja
 * @param {{wiadomosc?: string, klucz?: string}} skad  id wiadomości i uuid przedmiotu, który nakłada efekt
 */
export function trwaToZaklecie(inkantacja, { wiadomosc = "", klucz = "" } = {}) {
  if (!inkantacja?.forma) return false;
  const zPrzedmiotu = id => !!id && !!klucz && (klucz === id || klucz.endsWith(`.${id}`));
  return zPrzedmiotu(inkantacja.zrodlo)
    || (inkantacja.kroki ?? []).some(k => (!!wiadomosc && k?.wiadomosc === wiadomosc) || zPrzedmiotu(k?.przedmiot));
}

/**
 * Efekty postaci, które kończą się razem z zaklęciem albo walką: `trwaDo` się zgadza, a przy zaklęciu także ten, kto
 * użył (jego zaklęcie się skończyło).
 * @param {{id: string, system: {trwaDo?: string, uzywajacy?: string}}[]} efekty
 * @param {{trwaDo: string, uzywajacy?: string}} koniec
 * @returns {string[]} id efektów
 */
export function efektyKonczace(efekty = [], { trwaDo, uzywajacy = "" } = {}) {
  return (efekty ?? []).filter(i => i?.system?.trwaDo === trwaDo && (trwaDo !== "zaklecie" || i.system.uzywajacy === uzywajacy))
    .map(i => i.id);
}

/**
 * Czy efekt kończy się razem ze stanem (pole `trwaZeStanem`, Oliwy: „do momentu ugaszenia”): stan zszedł do 0.
 * @param {{trwaZeStanem?: string}} system  dane efektu
 * @param {string} stan  stan, który się zmienił
 * @param {number} poziom  jego nowy poziom w tym efekcie
 */
export const konczySieZeStanem = (system = {}, stan = "", poziom = 0) => !!system?.trwaZeStanem && system.trwaZeStanem === stan && !(n(poziom) > 0);

/* ---------- Odporność na stan ---------- */

/**
 * Czy postać jest odporna na stan (efekt `odpornoscNaStan`: stan z STANY albo `negatywne`, czyli każda Przypadłość
 * spoza STANY_POZYTYWNE).
 * @param {object[]} efekty  efekty postaci (system.atuty: atuty, zdolności, efekty czasowe)
 * @param {string} stan  id stanu
 * @returns {string[]|null}  nazwy źródeł odporności (pusta lista: źródło bez nazwy); null: postać nie jest odporna
 */
export function odpornoscNaStan(efekty = [], stan = "") {
  if (!(stan in STANY)) return null;
  const pasuje = e => e?.rodzaj === "odpornoscNaStan" && e.zawsze !== false
    && (e.cel === stan || (e.cel === "negatywne" && !STANY_POZYTYWNE.includes(stan)));
  const zrodla = (efekty ?? []).filter(pasuje);
  return zrodla.length ? [...new Set(zrodla.map(e => e.zrodlo || ""))].filter(Boolean) : null;
}

/* ---------- Siła Unieruchomienia ---------- */

/**
 * Siła Unieruchomienia z efektów czasowych postaci: najwyższa liczba `sila` przy stanie Unieruchomienie w aktywnych
 * efektach (0: żaden efekt jej nie zna, np. stan z HUD albo z ataku).
 * @param {{id?: string, system: {aktywna?: boolean, stany?: {stan: string, poziom: number, sila?: number}[]}}[]} efekty
 */
export function silaUnieruchomienia(efekty = []) {
  let sila = 0;
  for (const i of efekty ?? []) {
    if (i?.system?.aktywna === false) continue;
    for (const s of i?.system?.stany ?? []) if (s?.stan === "unieruchomienie" && n(s.poziom) > 0) sila = Math.max(sila, n(s.sila));
  }
  return sila;
}

/**
 * Zmiana Siły Unieruchomienia (Wyzwolenie: −sukcesy; Pętanie, Poprawa Chwytu: +Siła). Siła to najwyższa liczba ze
 * źródeł; po zmianie źródła powyżej nowej Siły dostają nową wartość, a przy wzroście rośnie najsilniejsze źródło.
 * @returns {{przed: number, po: number, zmiany: {id: string, stany: object[]}[]}|null}  null: żadne źródło nie zna Siły;
 *   `po` ≤ 0 znaczy, że postać się wyzwala (stan znika w całości)
 */
export function planZmianySily(efekty = [], zmiana = 0) {
  const przed = silaUnieruchomienia(efekty);
  if (!(przed > 0)) return null;
  const po = przed + Math.trunc(n(zmiana));
  const zmiany = [];
  let podniesione = false;
  for (const i of efekty ?? []) {
    if (i?.system?.aktywna === false) continue;
    const stany = i?.system?.stany ?? [];
    let zmienione = false;
    const nowe = stany.map(s => {
      if (s?.stan !== "unieruchomienie" || !(n(s.sila) > 0)) return s;
      if (po < przed && n(s.sila) > po) { zmienione = true; return { ...s, sila: Math.max(0, po) }; }
      if (po > przed && !podniesione && n(s.sila) === przed) { podniesione = zmienione = true; return { ...s, sila: po }; }
      return s;
    });
    if (zmienione) zmiany.push({ id: i.id, stany: nowe });
  }
  return { przed, po, zmiany };
}

/**
 * Siła dodana do istniejącego Unieruchomienia (stan z `silaDodaj`: Pętanie, Poprawa Chwytu, Nić Zwątpienia). Nowy wpis
 * dostaje całą Siłę, dotychczasową i dodaną: Siła to najwyższa liczba ze źródeł, więc gdy starsze źródło minie (Bazyleum
 * na 3 tury), dodana Siła zostaje z efektem, który ją dodał.
 * @param {object[]} stany  stany nakładanego efektu
 * @param {number} silaPrzed  Siła Unieruchomienia celu teraz (0: cel nie jest Unieruchomiony albo Siła nieznana)
 * @param {(s: object) => number} sila  Siła nakładanego stanu
 * @returns {{stan: object, przed: number, po: number}|null}  null: stan wchodzi zwykle, z własną Siłą
 */
export function dodanieSily(stany = [], silaPrzed = 0, sila = s => n(s?.sila)) {
  if (!(n(silaPrzed) > 0)) return null;
  const stan = (stany ?? []).find(s => s?.stan === "unieruchomienie" && s.silaDodaj && sila(s) > 0);
  return stan ? { stan, przed: n(silaPrzed), po: n(silaPrzed) + sila(stan) } : null;
}

/* ---------- Wyładowanie Emanacji: Dźwięk Emocji i Radosna Ofiara ---------- */

/**
 * Dodatkowe Wzmocnienie dla celu (Bard, Dźwięk Emocji: `wzmocnienieSasiadow` w danych nakładania Wyładowania):
 * 1, gdy cel sąsiaduje z rzucającym (sam rzucający się nie liczy), inaczej 0.
 * @param {{wzmocnienieSasiadow?: string}} d  dane nakładania
 * @param {boolean|null} sasiaduje  czy żeton celu stoi obok żetonu rzucającego (null: brak mapy)
 */
export const premiaSasiadow = (d = {}, sasiaduje = null) => (d?.wzmocnienieSasiadow && sasiaduje === true ? 1 : 0);

/**
 * Czy efekt Wyładowania trafia na cel (Mnich, Radosna Ofiara: `tylkoSojusznicy`): tylko sojusznik rzucającego albo on
 * sam. Bez nastawienia żetonów (relacja „”) efekt nie trafia, żeby nie objąć przeciwnika przez pomyłkę.
 * @param {{tylkoSojusznicy?: boolean}} d  dane nakładania
 * @param {"sojusznik"|"przeciwnik"|""} relacja  kim jest cel dla rzucającego (rules/znaczniki.mjs → relacjaZetonow)
 * @param {boolean} [naSiebie]
 */
export const trafiaCelWyladowania = (d = {}, relacja = "", naSiebie = false) => !d?.tylkoSojusznicy || naSiebie || relacja === "sojusznik";

/* ---------- Pancerz i Odporność z efektów ---------- */

/**
 * Najniższe wartości Pancerza i Odporności z efektów `statystykaCoNajmniej` (Lojalność): { pancerz?, odpornosc? }.
 * `naPoziom` (w atucie albo zdolności) mnoży wartość przez pulę atrybutu postaci; w efekcie nakładanym jest już
 * przeliczony z wartości rzucającego (rules/efekty-czasowe.mjs).
 * @param {Record<string, number>} [pule]  pule atrybutów postaci
 */
export function statystykiCoNajmniej(efekty = [], pule = {}) {
  const w = {};
  for (const e of efekty ?? []) {
    if (e?.rodzaj !== "statystykaCoNajmniej" || e.zawsze === false) continue;
    w[e.cel] = Math.max(w[e.cel] ?? -Infinity, n(e.wartosc) * (e.naPoziom ? n(pule?.[e.naPoziom]) : 1));
  }
  return w;
}

/** Co postać traci przez efekty `bezPremii` (Zemsta, Litania Pękniętej Ziemi): zbiór celów. */
export const bezPremii = (efekty = []) => new Set((efekty ?? []).filter(e => e?.rodzaj === "bezPremii" && e.zawsze !== false).map(e => e.cel));

/** Premia do obrażeń zaklęć z efektów `obrazeniaZaklec` (Animusz). */
export const premiaObrazenZaklec = (efekty = []) => (efekty ?? [])
  .filter(e => e?.rodzaj === "obrazeniaZaklec" && e.zawsze !== false).reduce((a, e) => a + n(e.wartosc), 0);

/**
 * Obrażenia zaklęcia z premią: pierwsza pozycja, która zadaje obrażenia (nie leczy), rośnie o `premia`.
 * @param {{typ: string, wartosc: number}[]} obrazenia
 * @param {number} premia
 * @param {string[]} leczenia  typy, które leczą (klucze config.LECZENIA)
 */
export function obrazeniaZPremia(obrazenia = [], premia = 0, leczenia = Object.keys(LECZENIA)) {
  if (!n(premia)) return obrazenia;
  const i = (obrazenia ?? []).findIndex(o => o.typ !== "leczenie" && !leczenia.includes(o.typ) && (n(o.wartosc) > 0 || o.rosnie));
  if (i < 0) return obrazenia;
  // Obrażenia razy poziom stanu celu (Litania Świętego Ognia): premia dochodzi raz, osobno (rules/efekty-czasowe.mjs → obrazeniaDlaCelu).
  return obrazenia.map((o, k) => (k !== i ? o : o.zaStanCelu ? { ...o, dodatek: n(o.dodatek) + n(premia) } : { ...o, wartosc: n(o.wartosc) + n(premia) }));
}

/**
 * Czy efekt nakładany z przedmiotu o tej nazwie oddaje premię używającego (Analiza Bitewna): używający ma efekt
 * z `gdy: premiaNieOddana` z tego przedmiotu, więc po nałożeniu na kogoś innego jego pozycja się odznacza.
 * @param {{gdy?: string, zrodlo?: string}[]} atuty  efekty używającego (system.atuty)
 * @param {string} nazwa  nazwa przedmiotu, który nakłada efekt
 */
export const oddajePremie = (atuty = [], nazwa = "") => !!nazwa && (atuty ?? []).some(e => e?.gdy === "premiaNieOddana" && e.zrodlo === nazwa);

/** Nazwa efektu Świetlistego Znaku (Biali Magowie 6), którego szuka Zaczepienie w Znaku. */
export const SWIETLISTY_ZNAK = "Świetlisty Znak";

/**
 * Zaczepienie w Znaku: czy ostrzec, że zaklęcie z Alokacją Na Siebie trafia na kogoś bez Świetlistego Znaku
 * rzucającego. Alokację zna trwająca Inkantacja (słowo „Na Siebie” wśród jej kroków).
 * @param {{nazwa?: string}[]} kroki  kroki trwającej Inkantacji rzucającego
 * @param {boolean} zeZnakiem  cel ma Świetlisty Znak tego rzucającego
 */
export const zaczepienieBezZnaku = (kroki = [], zeZnakiem = false) => !zeZnakiem
  && (kroki ?? []).some(k => String(k?.nazwa ?? "").trim().toLowerCase() === "na siebie");

/* ---------- Podnoszenie stanów ---------- */

/**
 * Nowe poziomy stanów z pola `podnies` (Przeklinający Wrogów): `stan` z STANY albo `posiadane` (każda Przypadłość
 * z poziomami, którą cel ma, poza STANY_POZA_NEGATYWNYMI), o `poziom`. Krwawienie podaje się zmianą (nowe Krwawienie).
 * @param {{stan: string, poziom?: number}[]} podnies  pozycje po pomnożeniu
 * @param {Record<string, number>} stany  stany celu (id → poziom)
 * @returns {Record<string, number>}  id → o ile podnieść
 */
export function planPodnoszenia(podnies = [], stany = {}) {
  const w = {};
  for (const p of podnies ?? []) {
    const ile = Math.max(0, n(p?.poziom));
    if (!ile) continue;
    const ids = p.stan === "posiadane"
      ? Object.keys(stany ?? {}).filter(id => STANY[id]?.max > 1 && n(stany[id]) > 0 && !STANY_POZA_NEGATYWNYMI.includes(id))
      : p.stan in STANY ? [p.stan] : [];
    for (const id of ids) w[id] = (w[id] ?? 0) + ile;
  }
  return w;
}

/* ---------- Utrata Koncentracji ---------- */

/**
 * Ile punktów Koncentracji traci postać (Niepojęty Majestacie): najwyżej tyle, ile ma, bo Koncentracja nie spada
 * poniżej 0.
 * @param {number} koncentracja  obecna Koncentracja postaci
 * @param {number} ile  utrata z efektu
 */
export const utrataKoncentracji = (koncentracja = 0, ile = 0) => Math.max(0, Math.min(Math.floor(n(ile)), Math.floor(n(koncentracja))));

/* ---------- Wyzwolenie z Unieruchomienia ---------- */

/**
 * Ramki „Nałóż” pod testem Wyzwolenia z Unieruchomienia (walka/testy.mjs): po udanym teście stan znika, po nieudanym
 * Siła Unieruchomienia spada o sukcesy (`zmianaSily: "sukcesy"`, liczy walka/efekty-czasowe.mjs → przeliczDlaCelu).
 * Obie działają tylko na samą postać.
 * @param {{uuid: string, nazwa: string, img?: string, tytul: string, tytulPorazki: string}} o
 */
export function ramkiWyzwolenia({ uuid, nazwa, img = "", tytul, tytulPorazki }) {
  const wspolne = { img, aktor: uuid, zrodlo: nazwa, tury: 0, koniec: "turaCelu", liczy: uuid, coIle: 1, efekty: [], stany: [],
    obrazenia: [], cele: [{ aktor: uuid, nazwa }], tylkoCele: true };
  return [
    { ...wspolne, nazwa: tytul, klucz: `wyzwolenie:${uuid}`, zdejmij: [{ stan: "unieruchomienie", poziom: 0 }] },
    { ...wspolne, nazwa: tytulPorazki, klucz: `wyzwolenie-porazka:${uuid}`, poPorazce: true, zmianaSily: "sukcesy" }
  ];
}
