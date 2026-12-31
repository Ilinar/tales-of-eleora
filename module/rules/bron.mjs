/**
 * Zasady broni z okna ataku (talesofeleora.com, „Rodzaje broni” i „Walka”). Bez globali Foundry.
 */

import { MODYFIKATORY_DOMYSLNE, RODZAJE_BRONI, UMIEJETNOSCI } from "../config.mjs";
import { zasiegBroni } from "./polozenie.mjs";

/**
 * Atak bez broni z zasad: Walka Wręcz, obrażenia Obuchowe równe Przebiciu. Używa go wbudowany wiersz na karcie,
 * a „Pięści” stworzone do edycji zaczynają od tych samych wartości (pola jak w BronData).
 */
export const PIESCI = {
  img: "icons/skills/melee/unarmed-punch-fist-yellow-red.webp",
  system: { bezBroni: true, atrybut: "sila", umiejetnosc: "walkaWrecz", obrazenia: 0, typ: "obuchowe", zasieg: "1" }
};

/**
 * Klucznik (broń ze skryptem `klucznik`) w ręku: tylko wtedy Potężny Atak daje razem darmową Precyzję
 * („Gdy korzystasz z Klucznika”). Broń w ręku ma pole `zalozona`.
 * @param {{type: string, system?: {skrypt?: string, zalozona?: boolean}}[]} przedmioty  przedmioty postaci
 */
export const klucznikWRece = przedmioty => przedmioty.some(i => i.type === "bron" && i.system?.skrypt === "klucznik" && i.system?.zalozona !== false);

/**
 * Bronie do ataku z listy akcji: zwykła broń w ręku, potem ataki bez broni (zawsze pod ręką).
 * @template {{system: {zalozona?: boolean, bezBroni?: boolean}}} T
 * @param {T[]} bronie  broń postaci
 * @returns {{bronie: T[], pytaj: boolean, wbudowane: boolean}}  `pytaj`: jest z czego wybierać (jedna zwykła broń
 *   atakuje bez pytania); `wbudowane`: postać nie ma własnych Pięści, więc zostaje atak bez broni z zasad
 */
export function bronieDoAtaku(bronie) {
  const bezBroni = bronie.filter(b => b.system.bezBroni);
  const zwykle = bronie.filter(b => !b.system.bezBroni && b.system.zalozona);
  return {
    bronie: [...zwykle, ...bezBroni],
    pytaj: (zwykle.length || bezBroni.length) > 1,
    wbudowane: !bezBroni.length
  };
}

/**
 * Szermiercza („Gdy nie używasz żadnej innej broni ani tarczy (również zawieszonego kałkana)”): nazwy innych rzeczy
 * w ręku postaci. Liczy się założona broń poza tą, którą postać atakuje, poza atakami bez broni i bronią naturalną
 * (Kły, Szczypce), oraz używana tarcza.
 * Pusta lista: premia Szermierczej jest zaznaczona w oknie ataku.
 * @param {{id?:string, name:string, type:string, system:{zalozona?:boolean, bezBroni?:boolean, uzywana?:boolean}}[]} przedmioty
 * @param {string} [atakId]  id broni ataku
 * @returns {string[]}
 */
export function inneWRekach(przedmioty, atakId = "") {
  return przedmioty.filter(i => i.id !== atakId
    && ((i.type === "bron" && i.system.zalozona && !i.system.bezBroni && !i.system.naturalna) || (i.type === "tarcza" && i.system.uzywana)))
    .map(i => i.name);
}

/** Broń dystansowa: kategoria albo rodzaj „dystansowa”, także miotana (atak bez broni nigdy). */
const dystansowa = s => !s.bezBroni && (s.kategoria === "dystansowa" || (s.rodzaje ?? []).some(r => r === "dystansowa" || r === "miotana"));
/** Broń do Ataku Wręcz: bez broni albo każda poza dystansową z kategorii lub rodzaju (miotany nóż też tnie wręcz). */
const doWalkiWrecz = s => !!s.bezBroni || (s.kategoria !== "dystansowa" && !(s.rodzaje ?? []).includes("dystansowa"));

/** Zasięg rzutu bronią Miotaną z zasad („Rodzaje broni”), gdy pole `zasieg` broni go nie podaje. */
export const ZASIEG_MIOTANEJ = 10;

/**
 * Zasięg rzutu bronią w metrach z pola `zasieg`: liczba po słowie „rzut” („1 (rzut 10 m)” → 10). Bez tego słowa liczba
 * w polu to zasięg ciosu, więc rzut sięga 10 m z zasad (albo dalej, gdy liczba jest większa). `tylkoRzut`: broni nie da
 * się użyć wręcz, więc liczba w polu to zasięg rzutu.
 * @param {string|number} tekst
 * @param {{tylkoRzut?: boolean}} [o]
 */
export function zasiegRzutu(tekst, { tylkoRzut = false } = {}) {
  const m = String(tekst ?? "").replace(/(\d),(\d)/g, "$1.$2").match(/rzut\D*(\d+(?:\.\d+)?)/i);
  if (m) return Number(m[1]);
  const liczba = zasiegBroni(tekst) ?? 0;
  return tylkoRzut && liczba > 1 ? liczba : Math.max(ZASIEG_MIOTANEJ, liczba);
}

/**
 * Czy atak tą bronią może być rzutem (`system.rzut.rodzaj` ma tylko rzut preparatem). „wybor”: broń Miotana, którą można też
 * zadać cios; „zawsze”: Miotana z kategorią albo rodzajem „dystansowa”; „”: nie da się nią rzucić.
 * @param {{bezBroni?: boolean, kategoria?: string, rodzaje?: string[], rzut?: object}|null} s  pola broni (system)
 * @returns {""|"wybor"|"zawsze"}
 */
export function mozliwyRzut(s) {
  if (!s || s.bezBroni || s.rzut?.rodzaj || !(s.rodzaje ?? []).includes("miotana")) return "";
  return doWalkiWrecz(s) ? "wybor" : "zawsze";
}

/**
 * Czy pozycja „Rzut” w oknie ataku zaznacza się sama: gdy atak musi być dystansowy (`wymagany`) albo według mapy cel stoi
 * poza zasięgiem ciosu. Atak, który musi być wręcz, i atak bez mapy (`wZasiegu` null) to cios.
 * @param {{wymagany?: ""|"wrecz"|"dystans", wZasiegu?: boolean|null}} o
 */
export const domyslnyRzut = ({ wymagany = "", wZasiegu = null } = {}) =>
  wymagany === "dystans" || (wymagany !== "wrecz" && wZasiegu === false);

/**
 * Czy trafienie z karty ataku jest dystansowe (zdarzenie „trafienie:dystans”). Broń Miotana: tylko rzut (`rzutBronia`);
 * stara karta bez tego pola liczy każde trafienie taką bronią jako dystansowe.
 * @param {{rzutBronia?: boolean, bron?: {rodzaje?: string[]}}} atak  dane ataku z karty
 */
export function trafienieDystansowe(atak) {
  const rodzaje = atak?.bron?.rodzaje ?? [];
  return rodzaje.includes("dystansowa") || rodzaje.includes("palna") || (rodzaje.includes("miotana") && atak.rzutBronia !== false);
}

/**
 * Bronie do ataku za Reakcję, który ma rodzaj (efekt „reakcja” z `atak: wrecz|dystans`, Pikujący Sokół).
 * „wrecz”: tylko broń do Ataku Wręcz (bez niej zostaje atak bez broni z zasad); „dystans”: tylko dystansowa, a gdy
 * postać takiej nie ma, wszystkie (śledzi, nie blokuje). Pusty rodzaj: bez zmian.
 * @template {{system: {bezBroni?: boolean, kategoria?: string, rodzaje?: string[]}}} T
 * @param {T[]} bronie
 * @param {""|"wrecz"|"dystans"} [zasieg]
 * @returns {T[]}
 */
export function bronieZasiegu(bronie, zasieg = "") {
  if (zasieg === "wrecz") return bronie.filter(b => doWalkiWrecz(b.system));
  if (zasieg === "dystans") {
    const d = bronie.filter(b => dystansowa(b.system));
    return d.length ? d : bronie;
  }
  return bronie;
}

/**
 * Walka dwiema broniami: kara do ataku drugą bronią (z zasad: 3 ciężka, 2 lekka, 1 z cechą Krótka).
 * @param {Record<string, number>} [mody]  wartości postaci (system.modDomyslne); brak = z zasad
 */
export function karaDrugiejBroni(kategoria = "lekka", rodzaje = [], mody = {}) {
  const klucz = rodzaje.includes("krotka") ? "drugaBronKrotka" : kategoria === "ciezka" ? "drugaBronCiezka" : "drugaBronLekka";
  return mody[klucz] ?? MODYFIKATORY_DOMYSLNE[klucz].wartosc;
}

/**
 * Dystans: `za20m` kości (z zasad −1) za każde pełne 20 m między postacią a celem. `zasieg`: metry, o które atut
 * zwiększa zasięg broni dystansowej (Dystans Strzelca); kara liczy się dopiero od odległości pomniejszonej o nie.
 */
export const karaDystansu = (metry, za20m = MODYFIKATORY_DOMYSLNE.dystans.wartosc, zasieg = 0) =>
  Math.floor(Math.max(0, (Number(metry) || 0) - Math.max(0, Number(zasieg) || 0)) / 20) * za20m;

/**
 * Cechy broni do pokazania z opisem w dymku: klucze tekstów i liczby tej broni (0 = wartość z rodzaju).
 * @param {{rodzaje?: string[], progStanu?: number, zaciecie?: number}} bron
 * @returns {{etykieta: string, opis: string, dane: {prog: number, zaciecie: number}}[]}
 */
export function cechyBroni({ rodzaje = [], progStanu = 0, zaciecie = 0 } = {}) {
  return rodzaje.filter(r => Object.hasOwn(RODZAJE_BRONI, r)).map(r => {
    const def = RODZAJE_BRONI[r];
    return {
      etykieta: def.etykieta, opis: `EL.RodzajOpis.${r}`,
      dane: { prog: progStanu || def.prog || 0, zaciecie: zaciecie || def.zaciecie || 0 }
    };
  });
}

/** Ile poziomów Siły brakuje do wymaganej przez broń (pole `wymaganaSila`, 0 = bez wymagania). */
export const brakujacaSila = (wymagana = 0, sila = 0) => Math.max(0, (Number(wymagana) || 0) - (Number(sila) || 0));

/** Szable dla warunku `zSzabla` (Potężne Cięcie): broń o nazwie z tej listy (Wąsata i Karabela liczą się jak Szabla). */
export const SZABLE = ["Szabla", "Wąsata", "Karabela"];

/** Zdarzenie ataku Szablą albo Puklerzem (po nazwie broni) do pamięci walki: Kołowrót (WARUNKI_GDY.kolowrot, `rozne`). */
export function zdarzeniaMlyna(nazwa = "") {
  const t = String(nazwa ?? "");
  if (/puklerz/i.test(t)) return ["atak:mlyn:puklerz"];
  return SZABLE.some(n => t.includes(n)) ? ["atak:mlyn:szabla"] : [];
}

/**
 * Warunki pozycji listy akcji z założonej broni (WARUNKI_GDY z `postac`; walka/zdarzenia-akcji.mjs → warunekPozycjiListy):
 * `zSzabla` (Potężne Cięcie), `walkaWrecz` (założona broń biała albo żadna; Pazury Mazari), `dwurecznaBezPoteznego`
 * (założona broń dwuręczna i żadna założona broń nie daje sama reakcji Potężny Atak; Specjalizacja w Broni: Dwuręczna).
 * @param {Iterable<{type: string, name: string, system: object}>} przedmioty
 */
export function warunkiBroni(przedmioty = []) {
  const w = [...przedmioty].filter(i => i.type === "bron" && i.system?.zalozona !== false && !i.system?.bezBroni);
  const potezny = w.some(i => /potężny atak/i.test(i.system?.reakcje ?? ""));
  return {
    zSzabla: w.some(i => SZABLE.some(n => String(i.name ?? "").includes(n))),
    walkaWrecz: !w.length || w.some(i => i.system?.kategoria !== "dystansowa"),
    dwurecznaBezPoteznego: !potezny && w.some(i => (i.system?.rodzaje ?? []).includes("dwureczna"))
  };
}

/** Broń improwizowana rozpada się po 3 atakach. */
export const ATAKI_IMPROWIZOWANEJ = 3;

/**
 * Podstawowe obrażenia założonej broni improwizowanej (licznik `obrazeniaImprowizowanej`, W drzazgi!): przy kilku
 * najwyższe, bez takiej broni 0.
 * @param {{type: string, system: {improwizowana?: boolean, zalozona?: boolean, obrazenia?: number}}[]} przedmioty
 */
export const obrazeniaImprowizowanej = (przedmioty = []) => Math.max(0, ...[...przedmioty]
  .filter(i => i.type === "bron" && i.system?.improwizowana && i.system.zalozona !== false).map(i => Number(i.system.obrazenia) || 0));

/**
 * Specjalizacja w Broni Uniwersalnej: efekt puli tej umiejętności, który przy broni Uniwersalnej dodaje Siłę albo Zręczność.
 * @param {object[]} efekty  efekty postaci (system.atuty)
 * @param {string} um  umiejętność broni ataku
 */
export const maObaAtrybuty = (efekty = [], um = "") => efekty.some(e => e.rodzaj === "pula" && e.cel === um && e.rodzajBroni === "uniwersalna"
  && ["sila", "zrecznosc"].includes(e.naPoziom) && e.zawsze !== false);

/**
 * Wiersze zamiany umiejętności (do zaznaczenia w oknie ataku): Uniwersalna = jako broń Lekka albo Ciężka,
 * Krótka = test Walki Wręcz. Wartość to różnica poziomów umiejętności (nowa − obecna), a z `atrybut` i `pule`
 * także różnica atrybutów: test idzie atrybutem nowej umiejętności (Uniwersalna jako Ciężka: Siła + Broń Ciężka).
 * @param {string} um                 umiejętność broni
 * @param {string[]} rodzaje
 * @param {Record<string, number>} poziomy  poziom (z bonusem) umiejętności postaci
 * Przedłużenie Pięści (`improwizowana`: atak bronią improwizowaną postaci z tym skryptem): Walka Wręcz przy każdej
 * innej umiejętności broni, zaznaczona (`aktywne`), gdy daje co najmniej tyle kości.
 * `obaAtrybuty`: Specjalizacja w Broni Uniwersalnej (maObaAtrybuty). Siła i Zręczność są w puli przed zamianą i po niej,
 * więc różnica to same umiejętności.
 * @param {{atrybut?: string, pule?: Record<string, number>, improwizowana?: boolean, obaAtrybuty?: boolean}} [test]  atrybut ataku i pule atrybutów postaci
 * @returns {{zamiana: string, etykieta: string, wartosc: number, atrybut?: string, aktywne?: boolean}[]}
 */
export function zamianyUmiejetnosci(um, rodzaje = [], poziomy = {}, { atrybut = "", pule = null, improwizowana = false, obaAtrybuty = false } = {}) {
  const w = [];
  const zAtrybutem = nowa => {
    const nowy = UMIEJETNOSCI[nowa]?.atrybut;
    return pule && atrybut && nowy && nowy !== atrybut ? { roznicaAtrybutu: (pule[nowy] ?? 0) - (pule[atrybut] ?? 0), atrybut: nowy } : null;
  };
  const roznica = nowa => (poziomy[nowa] ?? 0) - (poziomy[um] ?? 0) + (zAtrybutem(nowa)?.roznicaAtrybutu ?? 0);
  const atr = nowa => zAtrybutem(nowa) ? { atrybut: zAtrybutem(nowa).atrybut } : {};
  if (rodzaje.includes("uniwersalna") && (um === "bronLekka" || um === "bronCiezka")) {
    const nowa = um === "bronLekka" ? "bronCiezka" : "bronLekka";
    w.push({ zamiana: nowa, etykieta: `EL.Walka.uniwersalna.${nowa}`, wartosc: obaAtrybuty ? (poziomy[nowa] ?? 0) - (poziomy[um] ?? 0) : roznica(nowa), ...atr(nowa) });
  }
  if (rodzaje.includes("krotka") && um && um !== "walkaWrecz") {
    w.push({ zamiana: "walkaWrecz", etykieta: "EL.Walka.krotkaWrecz", wartosc: roznica("walkaWrecz"), ...atr("walkaWrecz") });
  } else if (improwizowana && um !== "walkaWrecz") {
    // Przedłużenie Pięści: broń improwizowana dowolnego rodzaju testem Walki Wręcz; zaznaczone, gdy test nie jest gorszy.
    const wartosc = roznica("walkaWrecz");
    w.push({ zamiana: "walkaWrecz", etykieta: "EL.Walka.improwizowanaWrecz", wartosc, aktywne: wartosc >= 0, ...atr("walkaWrecz") });
  }
  return w;
}

/**
 * Ładowanie broni dystansowej (Przeładowanie: N akcji). Zacięta broń palna potrzebuje dodatkowego, pełnego
 * Przeładowania (zasady: „potrzebne dodatkowe przeładowanie”), czyli 2×N akcji.
 * @param {{przeladowanie?: number, naladowanie?: number, zacieta?: boolean}} s  pola broni
 * @returns {{laduje: boolean, potrzeba: number, ile: number, naladowana: boolean, zacieta: boolean}}
 *   `laduje` = broń w ogóle wymaga ładowania; `ile`/`potrzeba` = wykonane/potrzebne akcje ładowania
 */
export function stanLadowania({ przeladowanie = 0, naladowanie = 0, zacieta = false } = {}) {
  const laduje = przeladowanie > 0;
  const zablokowana = laduje && !!zacieta;
  const potrzeba = laduje ? przeladowanie * (zablokowana ? 2 : 1) : 0;
  const ile = Math.max(0, Math.min(naladowanie, potrzeba));
  return { laduje, potrzeba, ile, naladowana: ile >= potrzeba, zacieta: zablokowana };
}

/**
 * Pola broni po strzale: broń ładowana się rozładowuje, palna zacina się przy mniej niż `progZaciecia` sukcesach.
 * Strzał z zaciętej broni (karta nie blokuje) zacięcia nie zdejmuje.
 * @returns {{naladowanie: number, zacieta: boolean}|null}  null = broń bez ładowania (nic się nie zmienia)
 */
export function poStrzale(s, sukcesy, progZaciecia = 0) {
  if (!stanLadowania(s).laduje) return null;
  return { naladowanie: 0, zacieta: !!s.zacieta || (progZaciecia > 0 && sukcesy < progZaciecia) };
}

/**
 * Pola broni po akcji ładowania (`zmiana` = +1) albo ręcznej poprawce na karcie (−1). Pełne naładowanie
 * zaciętej broni ją oczyszcza (zostaje naładowana, bez zacięcia).
 * @returns {{naladowanie: number, zacieta: boolean}}
 */
export function poPrzeladowaniu(s, zmiana = 1) {
  const st = stanLadowania(s);
  const ile = Math.max(0, Math.min(st.potrzeba, st.ile + zmiana));
  if (st.zacieta && ile >= st.potrzeba) return { naladowanie: s.przeladowanie, zacieta: false };
  return { naladowanie: ile, zacieta: st.zacieta };
}

/** Założona broń ze skryptem `strozyciel` (Stróżyciel) albo null. */
export const bronStrozyciela = (items = []) =>
  items.find(i => i.type === "bron" && i.system?.zalozona && i.system?.skrypt === "strozyciel") ?? null;

/** Klucz efektu, który trzyma premię z Parowania Stróżycielem do początku następnej tury postaci. */
export const KLUCZ_PAROWANIA_STROZYCIELA = "strozyciel:parowanie";

/**
 * Efekt po Parowaniu ze Stróżycielem w ręku: sam znacznik (bez efektów, więc Obrona się nie zmienia) z premią
 * Parowania we fladze, do początku następnej tury postaci (`nastepnaTuraUzywajacego`, liczy ona sama).
 * @param {{nazwa: string, zrodlo: string, wartosc: number, uzywajacy: string, flaga: string}} o  `flaga`: SYSTEM_ID
 */
export function efektParowaniaStrozyciela({ nazwa, zrodlo, wartosc, uzywajacy, flaga }) {
  return { name: nazwa, type: "efekt", img: "icons/svg/shield.svg", flags: { [flaga]: { parowanie: Math.max(0, Number(wartosc) || 0) } },
    system: { efekty: [], stany: [], tury: 1, koniec: "nastepnaTuraUzywajacego", uzywajacy, zrodlo, klucz: KLUCZ_PAROWANIA_STROZYCIELA, aktywna: true } };
}

/**
 * Premia z wcześniejszego Parowania Stróżycielem w oknie obrony: tylko przy obronie innej niż nowe Parowanie (ono daje
 * swoją premię jeszcze raz). null bez trwającego efektu albo z premią 0.
 * @param {{system: {klucz?: string, aktywna?: boolean, zrodlo?: string}, flags?: object, type: string}[]} efekty
 * @param {string} reakcja  obrona | unik | parowanie
 * @param {string} flaga  SYSTEM_ID
 */
export function premiaParowaniaStrozyciela(efekty = [], reakcja = "obrona", flaga = "") {
  if (reakcja === "parowanie") return null;
  const e = efekty.find(i => i.type === "efekt" && i.system?.klucz === KLUCZ_PAROWANIA_STROZYCIELA && i.system?.aktywna !== false);
  const wartosc = Number(e?.flags?.[flaga]?.parowanie) || 0;
  return wartosc > 0 ? { zrodlo: e.system.zrodlo || e.name || "", wartosc } : null;
}
