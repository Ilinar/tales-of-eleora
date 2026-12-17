/**
 * Atuty: punkty zaczepienia. Atut to Item „cecha” z listą efektów; tu są czyste funkcje, które zamieniają efekty
 * wszystkich aktywnych atutów postaci na premie do puli, statystyk, limitów akcji i obrażeń. Bez globali Foundry.
 * Te same efekty mogą mieć archetyp, typ i plemię (efektyZPoziomow), więc reszta funkcji nie rozróżnia źródeł.
 *
 * Efekt: { rodzaj, cel, wartosc, naPoziom, typ, zawsze, nazwa, opis, atrybut, atak, odPoziomu }
 * (rodzaje w config.EFEKTY_ATUTOW, sprawdzanie plików treści w tools/build-packs.mjs → sprawdzEfekty).
 */
const n = v => Number(v) || 0;

/**
 * Efekty ze wszystkich aktywnych atutów.
 * @param {{name:string, system:{aktywna?:boolean, efekty?:object[]}}[]} cechy
 * @returns {object[]} efekty z polem `zrodlo` (nazwa atutu)
 */
export function efektyAtutow(cechy = []) {
  return cechy.filter(c => c.system?.aktywna !== false)
    .flatMap(c => (c.system?.efekty ?? []).map(e => ({ ...e, zrodlo: c.name })));
}

/**
 * Efekty archetypów, typów i plemienia. Efekt z `odPoziomu: N` działa od osiągniętego poziomu N; bez niego (0) działa
 * od początku. Poziom typu jest w typie, a archetyp ma poziom swojego typu (typ wskazuje archetyp nazwą, tak jak na
 * zakładce Archetyp: postac/rozwoj.mjs → archetypyPostaci). Archetyp bez typu ma poziom 0. Plemię nie ma poziomu.
 * @param {{name:string, type:string, system:object}[]} items  przedmioty aktora (inne typy są pomijane)
 * @param {(nazwa:string, poziom:number) => string} [etykieta]  źródło w oknie rzutu, np. „Wojownik, poziom 4”
 * @returns {object[]} efekty z polem `zrodlo`
 */
export function efektyZPoziomow(items = [], etykieta = (nazwa, poziom) => `${nazwa}, poziom ${poziom}`) {
  const poziomArchetypu = {};
  for (const i of items) {
    if (i.type !== "typ") continue;
    const a = i.system?.archetyp;
    poziomArchetypu[a] = Math.max(poziomArchetypu[a] ?? 0, n(i.system?.poziom));
  }
  const wynik = [];
  for (const i of items) {
    let poziom;
    if (i.type === "typ") poziom = n(i.system?.poziom);
    else if (i.type === "archetyp") poziom = poziomArchetypu[i.name] ?? 0;
    else if (i.type === "plemie") poziom = Infinity;
    else continue;
    for (const e of i.system?.efekty ?? []) {
      const od = n(e.odPoziomu);
      if (od > poziom) continue;
      wynik.push({ ...e, zrodlo: od ? etykieta(i.name, od) : i.name });
    }
  }
  return wynik;
}

/** Pule atrybutów postaci (wartość + poprawka) z `system` aktora: { sila: 3, … }. */
export function puleAtrybutow(system) {
  return Object.fromEntries(Object.entries(system?.atrybuty ?? {}).map(([k, a]) => [k, n(a?.pula ?? n(a?.wartosc) + n(a?.mod))]));
}

/**
 * Wiersze puli z efektów `pula` pasujących do któregoś z celów (np. ["test", "sila", "atletyka"]).
 * `zawsze: false` daje wiersz odznaczony, do zaznaczenia w oknie testu. `naPoziom: sila` mnoży wartość przez pulę
 * atrybutu (Argument Siły: „dodaj Siłę do testów Zastraszania”).
 * @param {object[]} efekty
 * @param {string[]} cele
 * @param {Record<string, number>} [pule]  pule atrybutów (puleAtrybutow), potrzebne tylko przy `naPoziom`
 * Wiersze o wartości 0 (np. Siła 0 przy `naPoziom`) są pomijane.
 */
export function wierszePuliZAtutow(efekty, cele, pule = {}) {
  return efekty.filter(e => e.rodzaj === "pula" && cele.includes(e.cel))
    .map(e => ({ etykieta: e.zrodlo, wartosc: n(e.wartosc) * (e.naPoziom ? n(pule[e.naPoziom]) : 1), aktywne: e.zawsze !== false, atut: true }))
    .filter(w => w.wartosc);
}

/**
 * Zamiana atrybutu testu (efekt `zamiana`, np. Zręczny Pięściarz: Walka Wręcz Zręcznością zamiast Siłą).
 * Okno rzutu ma jedną listę kości, więc zamianę pokazujemy jako wiersz z różnicą pul (nowy − stary atrybut), tak jak
 * Uniwersalną i Krótką broń (rules/bron.mjs → zamianyUmiejetnosci). `zawsze: false` = do zaznaczenia w oknie.
 * @param {object[]} efekty
 * @param {{umiejetnosc:string, atrybut:string, pule:Record<string, number>}} test  umiejętność, jej atrybut w tym teście
 * @returns {{etykieta:string, wartosc:number, aktywne:boolean, atut:true, atrybut:string, zamiast:string}[]}
 */
export function zamianyAtrybutu(efekty, { umiejetnosc, atrybut, pule = {} }) {
  return efekty.filter(e => e.rodzaj === "zamiana" && e.cel === umiejetnosc && e.atrybut && e.atrybut !== atrybut)
    .map(e => ({
      etykieta: e.zrodlo, wartosc: n(pule[e.atrybut]) - n(pule[atrybut]), aktywne: e.zawsze !== false, atut: true,
      atrybut: e.atrybut, zamiast: atrybut
    }));
}

/**
 * Premie do statystyk. `naPoziom` mnoży wartość przez pulę atrybutu (np. 2 Zdrowia za poziom Krzepy).
 * @param {object[]} efekty
 * @param {Record<string, number>} pule   pule atrybutów
 * @returns {Record<string, number>}
 */
export function premieStatystyk(efekty, pule = {}) {
  const w = {};
  for (const e of efekty) {
    if (e.rodzaj !== "statystyka") continue;
    const mnoznik = e.naPoziom ? n(pule[e.naPoziom]) : 1;
    w[e.cel] = (w[e.cel] ?? 0) + n(e.wartosc) * mnoznik;
  }
  return w;
}

/** Dodatkowe Akcje i Reakcje na turę. */
export function premieLimitow(efekty) {
  const w = { akcje: 0, reakcje: 0 };
  for (const e of efekty) if (e.rodzaj === "limit" && e.cel in w) w[e.cel] += n(e.wartosc);
  return w;
}

/** Zmniejszenie otrzymywanych obrażeń wg typu (np. Mocna Głowa: obuchowe 1). */
export function ochronaZAtutow(efekty) {
  const w = {};
  for (const e of efekty) if (e.rodzaj === "ochrona") w[e.cel] = (w[e.cel] ?? 0) + n(e.wartosc);
  return w;
}

/**
 * Zmiany typu obrażeń dla danego ataku, jako wiersze okna ataku (wartość 0 kości, `efekt: "typObrazen"`).
 * @param {object[]} efekty
 * @param {{bezBroni:boolean, wrecz:boolean}} atak
 */
export function zmianyObrazen(efekty, { bezBroni = false, wrecz = false } = {}) {
  const pasuje = { bezBroni, wrecz: wrecz || bezBroni, wszystkie: true };
  return efekty.filter(e => e.rodzaj === "obrazenia" && pasuje[e.cel] && e.typ)
    .map(e => ({ etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, efekt: "typObrazen", typ: e.typ, atut: true }));
}

/** Nowe reakcje z atutów: [{nazwa, opis, zrodlo}]. */
export function reakcjeAtutow(efekty) {
  return efekty.filter(e => e.rodzaj === "reakcja").map(e => ({ nazwa: e.nazwa || e.zrodlo, opis: e.opis ?? "", zrodlo: e.zrodlo }));
}

/**
 * Czy efekt z polem `atak` (config.WARUNKI_ATAKU) pasuje do ataku. Pusty `atak` pasuje do każdego.
 * Atak bez broni liczy się też jako wręcz.
 * @param {string} warunek  „”, „bezBroni”, „wrecz” albo „dystans”
 * @param {{bezBroni?:boolean, wrecz?:boolean}} atak
 */
export function pasujeDoAtaku(warunek, { bezBroni = false, wrecz = false } = {}) {
  if (!warunek) return true;
  if (warunek === "bezBroni") return bezBroni;
  if (warunek === "wrecz") return wrecz || bezBroni;
  if (warunek === "dystans") return !wrecz && !bezBroni;
  return false;
}

/**
 * Działanie broni z atutów (efekt `bron`) jako wiersze okna ataku (0 kości): dodatkowe przebicie Pancerza, poziomy
 * Krwawienia/Oszołomienia z broni, obrażenia za przebicie ponad Pancerz, dodatkowe obrażenia (`premiaObrazen`).
 * `zawsze: false` = do zaznaczenia w oknie. Efekt z polem `atak` pojawia się tylko przy pasującym ataku.
 * @param {object[]} efekty
 * @param {{bezBroni?:boolean, wrecz?:boolean}} [atak]  rodzaj ataku; bez niego pomija tylko efekty z warunkiem
 */
export function wierszeBroniZAtutow(efekty, atak = null) {
  return efekty.filter(e => e.rodzaj === "bron" && n(e.wartosc))
    .filter(e => !e.atak || (atak && pasujeDoAtaku(e.atak, atak)))
    .map(e => {
      const w = { etykieta: e.zrodlo, wartosc: 0, aktywne: e.zawsze !== false, atut: true };
      if (e.cel === "penetracja") w.premiaPenetracji = n(e.wartosc);
      else if (e.cel === "nadwyzka") w.nadwyzka = n(e.wartosc);
      else if (e.cel === "obrazenia") w.premiaObrazen = n(e.wartosc);
      else w.poziomStanu = { [e.cel]: n(e.wartosc) };
      return w;
    });
}
