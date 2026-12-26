/**
 * Wymagania atutów: odczyt tekstu z pola „Wymagania” (tak, jak pisze go strona zasad) i sprawdzenie postaci.
 * Autor nie wypełnia osobnych pól: system rozpoznaje zapis „Rodzaj – Nazwa”, np. „Plemię – Khar”,
 * „Umiejętność – Alchemia na 3 poziomie”, „Szkoła Żmii”, „Stan – Kmieć lub Mieszczanin; Cecha – Bez grosza przy duszy”.
 * Średnik to „i”, „lub” / „albo” / „bądź” to „albo”. Tekst, którego system nie rozumie, nie daje ostrzeżenia.
 * Wynik tylko ostrzega, niczego nie blokuje. Bez globali Foundry (używają tego testy w Node).
 */
import { poziomyTypu } from "./rozwoj.mjs";

/** Słowo na początku wymagania → rodzaj. `atuty` (liczba mnoga) pozwala wymienić kilka atutów po przecinku. */
const RODZAJE = [
  [/^plemi[eę]$/, "plemie"], [/^stan$/, "stan"], [/^archetyp$/, "archetyp"], [/^typ$/, "typ"],
  [/^(cecha|zdolno[sś][cć]|atut)$/, "atut"], [/^(cechy|zdolno[sś]ci|atuty)$/, "atuty"],
  [/^umiej[eę]tno[sś][cć]$/, "umiejetnosc"], [/^atrybut$/, "atrybut"]
];

const rodzajSlowa = slowo => RODZAJE.find(([r]) => r.test(slowo.toLocaleLowerCase("pl")))?.[1] ?? null;

/** Nazwa do porównań: małe litery bez polskich znaków, bez dopisku w nawiasie, myślniki i dwukropki jako spacje. */
export function normalizuj(tekst) {
  const t = String(tekst ?? "");
  let n = ZNORMALIZOWANE.get(t);
  if (n === undefined) {
    if (ZNORMALIZOWANE.size > 20000) ZNORMALIZOWANE.clear();
    ZNORMALIZOWANE.set(t, n = normalizujBezPamieci(t));
  }
  return n;
}

/** Karta i kreator porównują setki nazw przy każdym rysowaniu, więc wyniki normalizacji zapamiętujemy. */
const ZNORMALIZOWANE = new Map();

function normalizujBezPamieci(tekst) {
  return tekst.toLocaleLowerCase("pl").replace(/\([^)]*\)/g, " ").replace(/ł/g, "l")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[–—:,"„”'-]/g, " ").replace(/\s+/g, " ").trim();
}

function wspolnyPoczatek(a, b) {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

/** Słowa podobne mimo odmiany: „Mag” i „Magowie”, „Brązowy” i „Brązowi”, „Mazar” i „Mazowie”. */
function podobneSlowa(a, b) {
  if (a === b) return true;
  const krotsze = Math.min(a.length, b.length), wspolne = wspolnyPoczatek(a, b);
  if (krotsze >= 3 && wspolne === krotsze) return true;
  return krotsze > 3 && wspolne >= Math.max(3, krotsze - 2);
}

/**
 * Czy dwie nazwy znaczą to samo mimo odmiany: „Khar” i „Kharowie”, „Brązowy Mag” i „Brązowi Magowie”,
 * „Specjalizacja w broni Miotanej” i „Specjalizacja w Broni: Miotana”. Ta sama liczba słów, każde podobne.
 */
export function podobneNazwy(a, b) {
  const x = normalizuj(a).split(" "), y = normalizuj(b).split(" ");
  return x.length === y.length && x[0] !== "" && x.every((s, i) => podobneSlowa(s, y[i]));
}

/** Nazwa umiejętności albo atrybutu → klucz („Walka Wręcz” → walkaWrecz). */
const kluczNazwy = (nazwa, klucze) => klucze.find(k => k.toLowerCase() === normalizuj(nazwa).replace(/ /g, "")) ?? null;

const POZIOM = /^(.+?),?\s+(?:na\s+(\d+)\.?\s+poziomie|na\s+poziomie\s+(\d+)|poziom\s+(\d+))$/i;

/** Jeden warunek: „Typ – Paladyn”, „Plemię Mazar”, „Alchemia na 3 poziomie” (rodzaj z poprzedniego), „Szkoła Żmii”. */
function warunek(tekst, poprzedni) {
  const t = tekst.trim();
  let rodzaj = poprzedni ?? "atut", reszta = t;
  const m = /^(\S+?)(?:\s*[–—:-]\s*|\s+)(.+)$/u.exec(t);
  const jawny = !!(m && rodzajSlowa(m[1]));
  if (jawny) { rodzaj = rodzajSlowa(m[1]); reszta = m[2]; }
  const p = POZIOM.exec(reszta);
  const nazwa = (p ? p[1] : reszta).trim();
  if (!nazwa) return null;
  return { jawny, rodzaj: rodzaj === "atuty" ? "atut" : rodzaj, nazwa, ...(p ? { poziom: Number(p[2] ?? p[3] ?? p[4]) } : {}) };
}

/**
 * Odczyt tekstu wymagań.
 * @param {string} tekst
 * @returns {{tekst: string, warunki: {rodzaj: string, nazwa: string, poziom?: number}[]}[]|null}
 *   lista grup, z których każda musi być spełniona; w grupie wystarczy jeden warunek. Pusty tekst → [];
 *   null, gdy system nie rozumie zapisu (np. przecinek przy rodzaju w liczbie pojedynczej: „Archetyp – Mag, Czarownik”).
 */
export function odczytajWymagania(tekst) {
  const calosc = String(tekst ?? "").trim();
  if (!calosc) return [];
  const grupy = [];
  for (const czesc of calosc.split(";").map(s => s.trim()).filter(Boolean)) {
    const bezPoziomu = czesc.replace(/,\s*poziom\s+\d+\s*$/i, "");
    if (bezPoziomu.includes(",")) {
      // Przecinek wolno tylko po rodzaju w liczbie mnogiej („Zdolności – Półmiecz, Specjalizacja w Broni Dwuręcznej”):
      // każda nazwa to osobna grupa. Przy liczbie pojedynczej nie wiadomo, czy to „i”, czy „albo”.
      const m = /^(\S+?)(?:\s*[–—:-]\s*|\s+)(.+)$/u.exec(czesc);
      if (!m || rodzajSlowa(m[1]) !== "atuty") return null;
      for (const nazwa of m[2].split(",").map(s => s.trim()).filter(Boolean)) grupy.push({ tekst: nazwa, warunki: [{ rodzaj: "atut", nazwa }] });
      continue;
    }
    // „Stan – Kmieć lub Mieszczanin”: nazwa bez rodzaju bierze rodzaj z poprzedniej, jeśli ten był napisany.
    const warunki = [];
    let rodzajWczesniej = null;
    for (const alt of czesc.split(/\s+(?:lub|albo|bądź)\s+/i)) {
      const { jawny, ...w } = warunek(alt, rodzajWczesniej) ?? {};
      if (!w.nazwa) return null;
      if (jawny) rodzajWczesniej = w.rodzaj;
      warunki.push(w);
    }
    grupy.push({ tekst: czesc, warunki });
  }
  return grupy;
}

/**
 * Postać w postaci potrzebnej do sprawdzenia wymagań.
 * Atuty to atuty na karcie i zdolności z osiągniętych poziomów archetypów i typów.
 * @param {Iterable<{type: string, name: string, system: object}>} przedmioty
 * @param {{atrybuty?: Record<string, {wartosc: number}>, umiejetnosci?: Record<string, {poziom: number}>}} system
 */
export function postacDoWymagan(przedmioty, { atrybuty = {}, umiejetnosci = {} } = {}) {
  const lista = [...przedmioty];
  const nazwy = typ => lista.filter(i => i.type === typ).map(i => ({ nazwa: i.name }));
  const typy = lista.filter(i => i.type === "typ");
  const poziomArchetypu = nazwa => Math.max(0, ...typy.filter(t => t.system?.archetyp === nazwa).map(t => t.system.poziom ?? 1));
  const archetypy = [
    ...lista.filter(i => i.type === "archetyp").map(i => ({ nazwa: i.name, poziom: poziomArchetypu(i.name) })),
    ...typy.filter(t => t.system?.archetyp && !lista.some(i => i.type === "archetyp" && i.name === t.system.archetyp))
      .map(t => ({ nazwa: t.system.archetyp, poziom: t.system.poziom ?? 1 }))
  ];
  const zdolnosci = [
    ...typy.flatMap(t => poziomyTypu(t.system ?? {}).filter(p => p.numer <= (t.system.poziom ?? 1) && p.nazwa).map(p => ({ nazwa: p.nazwa }))),
    ...lista.filter(i => i.type === "archetyp").flatMap(a => (a.system?.poziomy ?? [])
      .filter((p, n) => n < poziomArchetypu(a.name) && p.nazwa).map(p => ({ nazwa: p.nazwa })))
  ];
  return {
    plemie: nazwy("plemie"), stan: nazwy("stan"), archetyp: archetypy,
    typ: typy.map(t => ({ nazwa: t.name, poziom: t.system?.poziom ?? 1 })),
    atut: [...nazwy("cecha"), ...nazwy("zdolnosc"), ...zdolnosci],
    umiejetnosci: Object.fromEntries(Object.entries(umiejetnosci).map(([k, v]) => [k, v?.poziom ?? 0])),
    atrybuty: Object.fromEntries(Object.entries(atrybuty).map(([k, v]) => [k, v?.wartosc ?? 0]))
  };
}

/**
 * Nazwy, które system zna (z kompendiów i świata). Warunek z nazwą spoza tej listy daje „nie umiem sprawdzić”,
 * żeby literówka albo nietypowy zapis („Akcja – Wypad”, „5 poziomów Mutacji”) nie dawał fałszywego ostrzeżenia.
 * @param {{atuty?: object[], typy?: object[], archetypy?: object[], plemiona?: object[], stany?: object[],
 *   umiejetnosci?: string[], atrybuty?: string[]}} listy  wpisy {nazwa, system}; umiejętności i atrybuty to klucze
 */
export function znaneNazwy({ atuty = [], typy = [], archetypy = [], plemiona = [], stany = [], umiejetnosci = [], atrybuty = [] } = {}) {
  const n = l => l.map(x => x.nazwa);
  const zdolnosci = [
    ...typy.flatMap(t => [...(t.system?.poziomy ?? []), ...(t.system?.drogi ?? []).flatMap(d => d.poziomy ?? [])].map(p => p.nazwa)),
    ...archetypy.flatMap(a => (a.system?.poziomy ?? []).map(p => p.nazwa))
  ].filter(Boolean);
  return {
    plemie: n(plemiona), stan: n(stany), typ: n(typy),
    archetyp: [...n(archetypy), ...n(typy)], atut: [...n(atuty), ...zdolnosci], umiejetnosci, atrybuty
  };
}

/**
 * Wpisy, do których prowadzą nazwy w wymaganiach. Zdolność z poziomu prowadzi do wpisu swojego typu albo archetypu.
 * @param {object} listy  te same listy co w znaneNazwy; wpisy mają też `uuid`
 * @returns {Record<string, {nazwa: string, uuid: string}[]>}
 */
export function adresyNazw({ atuty = [], typy = [], archetypy = [], plemiona = [], stany = [] } = {}) {
  const a = l => l.map(x => ({ nazwa: x.nazwa, uuid: x.uuid }));
  const zPoziomow = l => l.flatMap(x => [...(x.system?.poziomy ?? []), ...(x.system?.drogi ?? []).flatMap(d => d.poziomy ?? [])]
    .filter(p => p.nazwa).map(p => ({ nazwa: p.nazwa, uuid: x.uuid })));
  return { plemie: a(plemiona), stan: a(stany), typ: a(typy), archetyp: [...a(archetypy), ...a(typy)],
    atut: [...a(atuty), ...zPoziomow(typy), ...zPoziomow(archetypy)] };
}

/** Wpis o tej nazwie: najpierw dokładnie taka, potem (`odmiana`) inna forma tej samej nazwy („Brązowy Mag”: „Brązowi Magowie”). */
function wpisNazwy(lista, nazwa, odmiana) {
  const n = normalizuj(nazwa);
  if (!n) return null;
  return lista.find(x => normalizuj(x.nazwa) === n) ?? (odmiana ? lista.find(x => podobneNazwy(x.nazwa, nazwa)) : null) ?? null;
}

const ODSTEPY_WYMAGAN = /(\s*[;,]\s*|\s+(?:lub|albo|bądź)\s+)/i;

/**
 * Tekst wymagań pocięty na części: nazwy znane systemowi mają `uuid` wpisu, reszta to zwykły tekst. Części złożone razem
 * dają dokładnie ten sam tekst. Działa też przy zapisie, którego system nie umie sprawdzić („Archetyp – Mag, Czarownik”).
 * @param {string} tekst
 * @param {ReturnType<typeof adresyNazw>} adresy
 * @returns {{tekst: string, uuid?: string}[]}
 */
export function czesciWymagan(tekst, adresy) {
  const czesci = [];
  let rodzajWczesniej = null;
  for (const [nr, kawalek] of String(tekst ?? "").split(ODSTEPY_WYMAGAN).entries()) {
    if (!kawalek) continue;
    // Nieparzyste części podziału to same łączniki („; ”, „ lub ”).
    if (nr % 2) {
      if (kawalek.includes(";")) rodzajWczesniej = null;
      czesci.push({ tekst: kawalek });
      continue;
    }
    const m = /^((\S+?)(?:\s*[–—:-]\s*|\s+))(.+)$/u.exec(kawalek);
    const jawny = m ? rodzajSlowa(m[2]) : null;
    const rodzaj = (jawny ?? rodzajWczesniej ?? "atut").replace("atuty", "atut");
    if (jawny) rodzajWczesniej = jawny;
    const poczatek = jawny ? m[1] : "", nazwa = jawny ? m[3] : kawalek;
    const lista = adresy?.[rodzaj] ?? [];
    // Cała nazwa, a gdy takiej nie ma, jej początek („Mazari Drogi Skorpiona”, „Specjalizacja w broni Obuchowej i Tarczy”).
    const konce = [...nazwa.matchAll(/\S+/g)].map(x => x.index + x[0].length).reverse();
    let wpis = null, dlugosc = 0;
    for (const [i, koniec] of konce.entries()) {
      wpis = wpisNazwy(lista, nazwa.slice(0, koniec), i === 0);
      if (wpis) { dlugosc = nazwa.slice(0, koniec).replace(/[\s–—:-]+$/u, "").length; break; }
    }
    if (!wpis) { czesci.push({ tekst: kawalek }); continue; }
    if (poczatek) czesci.push({ tekst: poczatek });
    czesci.push({ tekst: nazwa.slice(0, dlugosc), uuid: wpis.uuid });
    if (dlugosc < nazwa.length) czesci.push({ tekst: nazwa.slice(dlugosc) });
  }
  return czesci;
}

/** Czy system zna nazwę z warunku (bez listy znanych nazw: zawsze tak). */
function znany(w, znane) {
  if (w.rodzaj === "umiejetnosc") return !!kluczNazwy(w.nazwa, znane?.umiejetnosci ?? []);
  if (w.rodzaj === "atrybut") return !!kluczNazwy(w.nazwa, znane?.atrybuty ?? []);
  if (!znane) return true;
  const lista = znane[w.rodzaj] ?? [];
  return dokladne(lista).has(normalizuj(w.nazwa)) || lista.some(x => podobneNazwy(x, w.nazwa));
}

/** Zbiór znormalizowanych nazw listy, liczony raz na listę (najczęściej nazwa jest dokładnie taka jak w kompendium). */
const ZBIORY = new WeakMap();
function dokladne(lista) {
  let zbior = ZBIORY.get(lista);
  if (!zbior) ZBIORY.set(lista, zbior = new Set(lista.map(normalizuj)));
  return zbior;
}

/** Czy postać spełnia jeden warunek. Archetyp spełnia też typ o tej nazwie (strona pisze „Archetyp – Wolny Mag”). */
function spelnia(w, postac, znane) {
  if (w.rodzaj === "umiejetnosc") return (postac.umiejetnosci[kluczNazwy(w.nazwa, znane.umiejetnosci)] ?? 0) >= (w.poziom ?? 1);
  if (w.rodzaj === "atrybut") return (postac.atrybuty[kluczNazwy(w.nazwa, znane.atrybuty)] ?? 0) >= (w.poziom ?? 1);
  const lista = w.rodzaj === "archetyp" ? [...postac.archetyp, ...postac.typ] : postac[w.rodzaj] ?? [];
  // Nazwa, którą system zna (kompendia i świat) dokładnie w tym brzmieniu, nie jest odmianą innej: „Szpon” to nie „Szpieg” ani „Szpetny”.
  // Odmianę („Khar” i „Kharowie”) porównujemy dopiero wtedy, gdy takiej nazwy nie ma.
  const nazwa = normalizuj(w.nazwa), dokladna = dokladne(znane?.[w.rodzaj] ?? []).has(nazwa);
  // Atut z wariantami („Specjalizacja w Broni”) spełnia każdy jego wariant („Specjalizacja w Broni: Sieczna”).
  const pasuje = x => dokladna ? normalizuj(x.nazwa) === nazwa || (w.rodzaj === "atut" && normalizuj(x.nazwa).startsWith(`${nazwa} `))
    : podobneNazwy(x.nazwa, w.nazwa)
    || (w.rodzaj === "atut" && podobneNazwy(normalizuj(x.nazwa).split(" ").slice(0, normalizuj(w.nazwa).split(" ").length).join(" "), w.nazwa));
  return lista.some(x => pasuje(x) && (w.poziom === undefined || (x.poziom ?? 0) >= w.poziom));
}

/**
 * Sprawdzenie wymagań atutu.
 * @param {string} tekst                      pole „Wymagania”
 * @param {ReturnType<typeof postacDoWymagan>} postac
 * @param {ReturnType<typeof znaneNazwy>} znane  musi mieć klucze umiejętności i atrybutów
 * @returns {{wynik: "brak"|"nieznane"|"spelnione"|"niespelnione", braki: string[]}}
 *   „brak”: atut nie ma wymagań; „nieznane”: system nie umie sprawdzić; braki: teksty niespełnionych części
 */
export function sprawdzWymagania(tekst, postac, znane) {
  const odczytane = odczytajWymagania(tekst);
  if (odczytane === null) return { wynik: "nieznane", braki: [] };
  if (!odczytane.length) return { wynik: "brak", braki: [] };
  // „Siła na 4 poziomie” bez słowa „Atrybut”: nazwa atrybutu albo umiejętności z poziomem.
  const grupy = odczytane.map(g => ({ ...g, warunki: g.warunki.map(w => w.rodzaj !== "atut" || w.poziom === undefined ? w
    : kluczNazwy(w.nazwa, znane?.atrybuty ?? []) ? { ...w, rodzaj: "atrybut" }
      : kluczNazwy(w.nazwa, znane?.umiejetnosci ?? []) ? { ...w, rodzaj: "umiejetnosc" } : w) }));
  if (!grupy.every(g => g.warunki.every(w => znany(w, znane)))) return { wynik: "nieznane", braki: [] };
  const braki = grupy.filter(g => !g.warunki.some(w => spelnia(w, postac, znane))).map(g => g.tekst);
  return { wynik: braki.length ? "niespelnione" : "spelnione", braki };
}
