/**
 * Obrażenia: broń + Przebicie − Pancerz (Fizyczne) / − Odporność (Obuchowe). Bez globali Foundry.
 */
import { RODZAJE_BRONI, STANY } from "../config.mjs";

/** Typy obrażeń odejmowane od Zdrowia. Pozostałe (podpalenie, krwawienie, zatrucie) nakładają stan albo tor. */
export const TYPY_ZDROWIA = ["fizyczne", "obuchowe"];

/** Suma penetracji Pancerza z rodzajów broni (Kolna 1, Palna 2) plus dodatkowa (np. reakcja Precyzja). */
export function penetracjaBroni(rodzaje = [], dodatkowa = 0) {
  return rodzaje.reduce((s, r) => s + (RODZAJE_BRONI[r]?.penetracja ?? 0), 0) + (Number(dodatkowa) || 0);
}

/**
 * Policz obrażenia jednego typu.
 * @param {object} a
 * @param {string} a.typ                 fizyczne|obuchowe|podpalenie|krwawienie|zatrucie
 * @param {number} a.bazowe              obrażenia broni
 * @param {number} [a.przebicie=0]       dodawane tylko do głównego typu obrażeń
 * @param {number} [a.premia=0]          np. flanka, Zaskoczenie, Półtoraręczna
 * @param {number} [a.pancerz=0]
 * @param {number} [a.odpornosc=0]
 * @param {number} [a.minusOdpornosci=0] o tyle mniejsza Odporność celu przy Obuchowych, najwyżej do 0 (Mordercza Celność)
 * @param {number} [a.penetracja=0]     punkty Pancerza pomijane przy Fizycznych (Kolna, Palna, Precyzja…)
 * @param {number} [a.nadwyzka=0]       obrażenia za każdy punkt przebicia ponad Pancerz celu
 * @param {boolean} [a.oszolomiony=false]  Obuchowe zadane Oszołomionemu zamieniają się w Fizyczne
 * @param {boolean} [a.nieuniknione=false] bez redukcji
 * @param {Record<string, number>} [a.ochrona] dodatkowa redukcja wg typu z atutów (np. Mocna Głowa: {obuchowe: 1});
 *   wartość ujemna dodaje obrażenia, gdy coś przechodzi przez Pancerz/Odporność (Słaba głowa: {obuchowe: -1})
 */
export function policzObrazenia({ typ, bazowe = 0, przebicie = 0, premia = 0, pancerz = 0, odpornosc = 0,
  penetracja = 0, nadwyzka = 0, oszolomiony = false, nieuniknione = false, ochrona = {}, minusOdpornosci = 0 }) {
  let surowe = Math.max(0, (Number(bazowe) || 0) + (Number(przebicie) || 0) + (Number(premia) || 0));
  let zPancerza = 0, zAtutu = 0, penetracjaUzyta = 0, zNadwyzki = 0, dodatekAtutu = 0, odpornoscZmniejszona = 0;
  if (!nieuniknione) {
    if (typ === "fizyczne") {
      const p = Math.max(0, Number(penetracja) || 0), pz = Math.max(0, Number(pancerz) || 0);
      zPancerza = Math.max(0, pz - p);
      penetracjaUzyta = Math.min(p, pz);
      // Przebicie ponad Pancerz: `nadwyzka` obrażeń za każdy nadmiarowy punkt (pole broni albo efekt atutu).
      zNadwyzki = Math.max(0, p - pz) * Math.max(0, Number(nadwyzka) || 0);
      surowe += zNadwyzki;
    } else if (typ === "obuchowe") {
      const od = Math.max(0, Number(odpornosc) || 0);
      odpornoscZmniejszona = Math.min(od, Math.max(0, Number(minusOdpornosci) || 0));
      zPancerza = od - odpornoscZmniejszona;
    }
    zAtutu = Math.max(0, Number(ochrona?.[typ]) || 0);
  }
  const kara = -Math.min(0, Number(ochrona?.[typ]) || 0);
  if (kara && surowe > zPancerza) { dodatekAtutu = kara; surowe += kara; }
  const redukcja = zPancerza + zAtutu;
  // Założenie (do potwierdzenia z autorem): Obuchowe u Oszołomionego redukuje Odporność, a potem liczą się jako Fizyczne.
  const konwersja = typ === "obuchowe" && oszolomiony;
  return {
    typ,
    typDocelowy: konwersja ? "fizyczne" : typ,
    konwersja,
    surowe,
    penetracjaUzyta,
    // Do opisu na karcie: o ile mniejsza była Odporność celu (Mordercza Celność).
    odpornoscZmniejszona,
    zNadwyzki,
    dodatekAtutu,
    redukcja: Math.min(redukcja, surowe),
    // Do opisu na karcie: ile zdjął Pancerz/Odporność, a ile atut (np. Mocna Głowa).
    redukcjaPancerza: Math.min(zPancerza, surowe),
    redukcjaAtutu: Math.min(zAtutu, Math.max(0, surowe - zPancerza)),
    wynik: Math.max(0, surowe - redukcja)
  };
}

/**
 * Dopisz do efektów ataku, ile obrażeń dodała zaznaczona pozycja okna i jak się nazywa (lista „Skąd te obrażenia”).
 * `bron`: premia do obrażeń samej broni (Oburącz), która znika, gdy atak zeruje obrażenia broni.
 */
export function dopiszSkladniki(efekty, w) {
  const nazwa = w.nazwa ?? w.etykieta ?? "";
  if (w.premiaBroni && !w.zerujBron) (efekty.skladniki ??= []).push({ nazwa, wartosc: w.premiaBroni, bron: true });
  if (w.premiaObrazen) (efekty.skladniki ??= []).push({ nazwa, wartosc: w.premiaObrazen });
}

/**
 * Z czego są główne obrażenia trafienia: broń, Przebicia i każda premia osobno. Pozycja ma `nazwa` (z okna ataku) albo
 * `klucz` (EL.Karta.skladnik.<klucz>). Premie bez zapisanej nazwy (karty sprzed tej listy) są jedną pozycją „razem”.
 * @param {object} a
 * @param {number} a.bron          obrażenia samej broni
 * @param {boolean} [a.zerujBron]  atak zeruje obrażenia broni
 * @param {number} a.przebicie     obrażenia z Przebić
 * @param {object} a.efekty        efekty karty ataku (skladniki, premiaObrazen, premiaBroni)
 * @param {number} [a.pierwszy]    premia za pierwsze trafienie
 * @param {number} [a.drugiCel]    premia dla tego celu (Zamach z Rosnącą Siłą)
 * @param {boolean} [a.zaskoczony]
 * @returns {{klucz?: string, nazwa?: string, wartosc: number}[]}
 */
export function skladnikiObrazen({ bron = 0, zerujBron = false, przebicie = 0, efekty = {}, pierwszy = 0, drugiCel = 0, zaskoczony = false }) {
  const n = x => Number(x) || 0;
  const nazwane = (efekty.skladniki ?? []).filter(s => !(s.bron && zerujBron));
  const wszystkie = n(efekty.premiaObrazen) + (zerujBron ? 0 : n(efekty.premiaBroni));
  const reszta = wszystkie - nazwane.reduce((a, s) => a + n(s.wartosc), 0);
  const lista = [
    { klucz: "bron", wartosc: zerujBron ? 0 : n(bron) },
    { klucz: "przebicia", wartosc: n(przebicie) },
    ...nazwane.map(s => ({ nazwa: s.nazwa, wartosc: n(s.wartosc) })),
    ...(reszta ? [{ klucz: "razem", wartosc: reszta }] : []),
    ...(n(pierwszy) ? [{ klucz: "pierwszeTrafienie", wartosc: n(pierwszy) }] : []),
    ...(n(drugiCel) ? [{ klucz: "drugiCel", wartosc: n(drugiCel) }] : []),
    ...(zaskoczony ? [{ klucz: "zaskoczony", wartosc: 1 }] : [])
  ];
  // Obrażenia nie schodzą poniżej 0 (policzObrazenia), więc lista też kończy się na 0.
  const suma = lista.reduce((a, s) => a + s.wartosc, 0);
  return suma < 0 ? [...lista, { klucz: "najmniejZero", wartosc: -suma }] : lista;
}

/**
 * Przebicie Pancerza z efektów liczonych po rzucie (efekt `bron: penetracjaPrzebic`, Czyste Cięcia): każdy wpis daje
 * `wartosc` za każde pełne `coIle` Przebić ataku wobec tego celu.
 * @param {{wartosc: number, coIle: number}[]} lista
 * @param {number} przebicie  Przebicia ataku wobec celu
 */
export function penetracjaZPrzebic(lista = [], przebicie = 0) {
  const p = Math.max(0, Number(przebicie) || 0);
  return lista.reduce((s, x) => s + (Number(x.wartosc) || 0) * Math.floor(p / Math.max(1, Number(x.coIle) || 1)), 0);
}

/**
 * Obrażenia z Krwawienia albo Podpalenia na koniec tury po atutach postaci (`ochrona` z typem stanu): dodatnia
 * wartość odejmuje, ujemna dodaje (Utrata Nerki: o 1 większe z Krwawienia). Bez obrażeń zostaje 0.
 * @param {number} obrazenia  obrażenia ze stanu
 * @param {Record<string, number>} ochrona  ochronaZAtutow (rules/atuty.mjs)
 * @param {"krwawienie"|"podpalenie"} typ
 */
export function obrazeniaStanuPoAtutach(obrazenia, ochrona = {}, typ) {
  const o = Number(obrazenia) || 0;
  return o > 0 ? Math.max(0, o - (Number(ochrona?.[typ]) || 0)) : 0;
}

/**
 * Zatrucie ponad limit: licznik staje na limicie, a każdy kolejny punkt to 1 nieuniknione obrażenie Fizyczne.
 * Licznik, który już jest ponad limitem (np. limit spadł), zostaje bez zmian i sam niczego nie zadaje.
 * @param {{typDocelowy:string, wynik:number}[]} obrazenia
 * @param {{wartosc:number, max:number}} licznik  stan licznika przed obrażeniami i jego limit
 * @returns {object[]} nowa lista; nadmiar ma `nadmiarZatrucia: true`
 */
export function rozdzielZatrucie(obrazenia, { wartosc = 0, max = 0 }) {
  let teraz = Number(wartosc) || 0;
  const wynik = [];
  for (const o of obrazenia) {
    if (o.typDocelowy !== "zatrucie" || !(o.wynik > 0)) { wynik.push(o); continue; }
    const doLicznika = Math.min(o.wynik, Math.max(0, max - teraz));
    teraz += doLicznika;
    if (doLicznika) wynik.push({ ...o, wynik: doLicznika });
    const nadmiar = o.wynik - doLicznika;
    if (nadmiar) wynik.push({ typ: "fizyczne", typDocelowy: "fizyczne", wynik: nadmiar, nadmiarZatrucia: true });
  }
  return wynik;
}

/**
 * Zastosuj listę obrażeń do stanu postaci.
 * @param {{fizyczne:number, obuchowe:number, zatrucie:number}} stan
 * @param {{typDocelowy:string, wynik:number}[]} obrazenia
 * @returns {{fizyczne:number, obuchowe:number, zatrucie:number, stany:Record<string, number>}}
 */
export function zastosujObrazenia(stan, obrazenia) {
  const w = { fizyczne: stan.fizyczne || 0, obuchowe: stan.obuchowe || 0, zatrucie: stan.zatrucie || 0, stany: {} };
  for (const o of obrazenia) {
    if (!(o.wynik > 0)) continue;
    if (o.typDocelowy === "fizyczne" || o.typDocelowy === "obuchowe" || o.typDocelowy === "zatrucie") w[o.typDocelowy] += o.wynik;
    else w.stany[o.typDocelowy] = (w.stany[o.typDocelowy] ?? 0) + o.wynik;
  }
  return w;
}

/**
 * Stany wywołane przez rodzaje broni po trafieniu (Obuchowa → Oszołomienie, Sieczna → Krwawienie).
 * @param {string[]} rodzaje
 * @param {number} zadane      obrażenia zadane głównym typem (po redukcji)
 * @param {number} [prog=0]    próg z broni (0 = domyślny z rodzaju)
 * @param {Record<string, number>} [poziomy]  ile poziomów stanu nakłada trafienie: `wszystkie` (pole broni
 *   „poziomStanu”) albo klucz stanu (efekt atutu „bron”); liczy się największa wartość, domyślnie z rodzaju
 * @returns {{id: string, poziom: number}[]}
 */
export function stanyZBroni(rodzaje = [], zadane = 0, prog = 0, poziomy = {}) {
  const wynik = new Map();
  for (const r of rodzaje) {
    const def = RODZAJE_BRONI[r];
    if (!def?.stan || zadane < (prog || def.prog)) continue;
    const poziom = Math.max(def.poziom ?? 1, Number(poziomy.wszystkie) || 0, Number(poziomy[def.stan]) || 0);
    wynik.set(def.stan, Math.max(wynik.get(def.stan) ?? 0, poziom));
  }
  return [...wynik].map(([id, poziom]) => ({ id, poziom }));
}

/**
 * Stany po trafieniu z atutów (wiersze okna ataku z polem `stanAtutu`, rules/atuty.mjs → wierszeStanowZAtutow).
 * Stan wchodzi, gdy atak zadał co najmniej `prog` obrażeń (0 = każde trafienie), a przy `typ` tylko obrażeniami tego
 * typu. `coIlePrzebic` dodaje 1 poziom za każde tyle Przebić (Potężne Unieruchomienie). Poziom nie przekracza
 * maksimum stanu. `silaUnieruchomienia` (config.SILA_UNIERUCHOMIENIA) przechodzi do wyniku; przy „przebicia” wynik ma też
 * `przebicie` ataku (Siła Unieruchomienia na karcie ataku, czat/koniec-stanu.mjs).
 * @param {{id:string, poziom:number, prog?:number, typ?:string, coIlePrzebic?:number, silaUnieruchomienia?:string}[]} stany
 * @param {{zadane:number, typ:string, przebicie:number}} trafienie  obrażenia głównego typu po redukcji
 * @returns {{id: string, poziom: number, silaUnieruchomienia?: string, przebicie?: number}[]}
 */
export function stanyZAtutow(stany = [], { zadane = 0, typ = "", przebicie = 0 } = {}) {
  const wynik = new Map();
  for (const s of stany) {
    if (!STANY[s.id] || zadane < (Number(s.prog) || 0)) continue;
    if (s.typ && s.typ !== typ) continue;
    const coIle = Number(s.coIlePrzebic) || 0;
    const poziom = Math.min(STANY[s.id].max, (Number(s.poziom) || 1) + (coIle ? Math.floor(Math.max(0, przebicie) / coIle) : 0));
    const jest = wynik.get(s.id);
    wynik.set(s.id, { ...jest, ...silaZrodla(s, przebicie), id: s.id, poziom: Math.max(jest?.poziom ?? 0, poziom) });
  }
  return [...wynik.values()];
}

/** Skąd Siła Unieruchomienia z atutu: pole i (przy Przebiciach) ich liczba. */
const silaZrodla = (s, przebicie) => s.silaUnieruchomienia
  ? { silaUnieruchomienia: s.silaUnieruchomienia, ...(s.silaUnieruchomienia === "przebicia" ? { przebicie: Math.max(0, przebicie) } : {}) } : {};

/**
 * Stany z broni i z atutów razem: każdy stan raz, z najwyższym poziomem. Skąd Siła Unieruchomienia
 * (`silaUnieruchomienia`, `przebicie`) zostaje z tej pozycji, która ją podaje.
 */
export function polaczStany(...listy) {
  const wynik = new Map();
  for (const s of listy.flat()) {
    const jest = wynik.get(s.id);
    wynik.set(s.id, { ...jest, ...s, poziom: Math.max(jest?.poziom ?? 0, s.poziom) });
  }
  return [...wynik.values()];
}

/**
 * Leczenie: najpierw Fizyczne, potem Obuchowe (jak zmiana paska Zdrowia na karcie Roll20).
 */
export function wylecz(stan, ile) {
  let l = Math.max(0, Number(ile) || 0);
  const zF = Math.min(stan.fizyczne, l); l -= zF;
  const zO = Math.min(stan.obuchowe, l);
  return { fizyczne: stan.fizyczne - zF, obuchowe: stan.obuchowe - zO };
}
