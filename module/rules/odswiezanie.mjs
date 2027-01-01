/**
 * „Odśwież z kompendium”: porównanie rzeczy na karcie z jej wpisem w kompendium. Każde pole ma na karcie skrót (flaga
 * `skroty`) z chwili, gdy było takie samo jak w kompendium. Po nim widać, kto zmienił pole: gdy karta nadal pasuje do
 * skrótu, zmieniło się kompendium, a gdy nie pasuje, zmienił je gracz. Bez globali Foundry (używają tego testy w Node).
 */
import { SYSTEM_ID } from "../config.mjs";
import { czyPusty, czyWariant } from "./warianty.mjs";
import { znacznikPoczatku } from "./plemie.mjs";
import { niepuste, taSamaNazwa } from "./poczatek.mjs";

export const FLAGA_SKROTY = "skroty";

/**
 * Zapis we fladze przy polu, które różni się od kompendium. Bez niego każde takie pole wyglądałoby jak nowe w systemie.
 * RECZNE: zmienił je człowiek. NIEZNANE + skrót wartości z karty: nie wiadomo, a gdy wartość potem się zmieni, zrobił to człowiek.
 */
const RECZNE = "!", NIEZNANE = "?";

/** Pola, które należą do postaci (przełączniki, sztuki, wybory gracza): nie porównujemy ich ani nie zapisujemy. */
export const STAN_GRACZA = {
  bron: ["naladowanie", "zacieta", "miejsce", "zalozona", "ataki", "amunicja", "trucizna", "rzut"],
  pancerz: ["zalozony"], tarcza: ["miejsce", "uzywana"],
  // Pliki treści nie mają pola `pakiet`, więc odświeżenie wyrzuciłoby z przedmiotu wszystko, co ktoś do niego włożył.
  przedmiot: ["miejsce", "ilosc", "aktywna", "stale", "pociski", "pakiet"],
  cecha: ["aktywna", "sytuacja", "doNazwy"],
  receptura: ["ilosc", "wPlecaku", "wPasie", "wSchowku"], emanacja: ["przypisanyPoziom"], zaklecie: ["wzmocnienia", "mod"], okrzyk: ["zrodlo"],
  typ: ["poziom", "droga", "archetyp"],
  // Umiejętności startowe, premie i sakiewka są już rozliczone na karcie, a gracz mógł je wybrać albo zamienić.
  plemie: ["umiejetnosci", "premie"],
  stan: ["umiejetnosci", "wyborPoziom", "wyborUmiejetnosci", "gryfy", "grosze"]
};

/** Pole z tym, co rzecz daje na początku gry: ma na liście osobną pozycję, bo jego zmiana przelicza postać. */
export const POLE_POCZATKU = { cecha: "poczatek", stan: "atuty" };

/** Rzeczy, które nie mają własnego wpisu: efekty, testy ciągłe i zdolności (te odświeża ich archetyp albo typ). */
const BEZ_WPISU = ["efekt", "ciagly", "zdolnosc"];
export const maWpis = rzecz => !BEZ_WPISU.includes(rzecz.type);

/** Pola `system`, które można odświeżyć w tej rzeczy, bez pola początku gry i notatek MG. Koszt darmowego atutu zostaje. */
export function polaTresci(rzecz, schemat) {
  const pomin = [...(STAN_GRACZA[rzecz.type] ?? []), POLE_POCZATKU[rzecz.type], "notatkaMG"];
  if (rzecz.type === "cecha" && znacznikPoczatku(rzecz)) pomin.push("koszt");
  return Object.keys(schemat.fields).filter(k => !pomin.includes(k));
}

/* ---------- Porównanie wartości ---------- */

/** Zapis wartości niezależny od kolejności pól. */
const zapis = w => JSON.stringify(w, (_, x) => x && typeof x === "object" && !Array.isArray(x)
  ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a < b ? -1 : 1)) : x) ?? "";

const domyslna = pole => pole.getInitialValue?.({});

/**
 * Wartość pola bez części równych domyślnym, więc pole dodane w nowej wersji systemu nie wygląda jak zmiana.
 * @param {object} pole  pole schematu Foundry (`fields`: obiekt, `element`: lista)
 * @param {(pole: object, wartosc: *) => *} [ujednolic]  np. opis HTML bez różnic w odstępach
 */
export function uprosc(pole, wartosc, ujednolic = (p, w) => w) {
  if (wartosc === undefined) wartosc = domyslna(pole);
  if (pole.fields) {
    const wynik = {};
    for (const [k, p] of Object.entries(pole.fields)) {
      const w = uprosc(p, wartosc?.[k], ujednolic);
      if (zapis(w) !== zapis(uprosc(p, domyslna(p), ujednolic))) wynik[k] = w;
    }
    return wynik;
  }
  if (pole.element && Array.isArray(wartosc)) return wartosc.map(w => uprosc(pole.element, w, ujednolic));
  return ujednolic(pole, wartosc) ?? null;
}

/** Krótki skrót tekstu (cyrb53). */
function skrotTekstu(tekst) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < tekst.length; i++) {
    const z = tekst.charCodeAt(i);
    a = Math.imul(a ^ z, 2654435761);
    b = Math.imul(b ^ z, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

export const skrot = wartosc => skrotTekstu(zapis(wartosc));

/** Uproszczone wartości wszystkich porównywanych pól: { nazwa, ikona, <pole system>… }. */
function wartosci(rzecz, pola, schemat, ujednolic) {
  return { nazwa: rzecz.name, ikona: rzecz.img ?? "",
    ...Object.fromEntries(pola.map(k => [k, uprosc(schemat.fields[k], rzecz.system?.[k], ujednolic)])) };
}

/**
 * Czym rzecz na karcie różni się od wpisu w kompendium.
 * @param {object} karta   toObject() rzeczy z karty
 * @param {object} wzor    toObject() wpisu
 * @param {object} schemat schemat danych tego typu
 * @param {{ujednolic?: Function, pola?: string[], swieza?: boolean}} [o]  `swieza`: rzecz właśnie trafiła na kartę, więc
 *   różnice zrobił ktoś przed dodaniem (np. MG przerobił broń w przedmiotach świata)
 * @returns {{roznice: {pole: string, stan: "kompendium"|"reczne"|"nieznane"}[], skroty: Record<string, string>}}
 *   `stan`: kto zmienił pole; `skroty`: wartość flagi do zapisania na karcie
 */
export function porownaj(karta, wzor, schemat, { ujednolic, pola = polaTresci(karta, schemat), swieza = false } = {}) {
  const a = wartosci(karta, pola, schemat, ujednolic), b = wartosci(wzor, pola, schemat, ujednolic);
  const zapisane = karta.flags?.[SYSTEM_ID]?.[FLAGA_SKROTY] ?? null;
  const roznice = [], skroty = {};
  for (const pole of Object.keys(a)) {
    const jest = skrot(a[pole]);
    if (jest === skrot(b[pole])) { skroty[pole] = jest; continue; }
    const wlasne = pole === "nazwa" || pole === "ikona";
    const zapisany = zapisane?.[pole];
    let stan = "nieznane";
    if (zapisany?.startsWith(NIEZNANE)) stan = zapisany.slice(1) === jest ? "nieznane" : "reczne";
    else if (zapisany) stan = zapisany === jest ? "kompendium" : "reczne";
    // Pola nie było w systemie, gdy rzecz trafiła na kartę. Koszt był zawsze: brak skrótu zostaje po darmowym atucie.
    else if (zapisane && !wlasne && pole !== "koszt" && jest === skrot(uprosc(schemat.fields[pole], undefined, ujednolic))) stan = "kompendium";
    // Wydanie 0.16 kazało graczom samym wpisać koszt 0 przy atucie, który opłaca inny atut.
    if (stan === "nieznane" && pole === "koszt" && karta.system.koszt === 0) stan = "reczne";
    if (zapisany) skroty[pole] = zapisany;
    else if (swieza || stan === "reczne") skroty[pole] = RECZNE;
    else if (stan === "nieznane") skroty[pole] = NIEZNANE + jest;
    // Nazwę i ikonę gracze często zmieniają sami (dopisek, własny obrazek): tylko gdy wiadomo, że to nie gracz.
    if (wlasne && stan !== "kompendium") continue;
    roznice.push({ pole, stan });
  }
  return { roznice, skroty };
}

/** Numery poziomów archetypu albo typu, które się różnią. */
export function zmienionePoziomy(karta, wzor, pole, ujednolic) {
  const ile = Math.max(karta?.length ?? 0, wzor?.length ?? 0);
  const s = x => x === undefined ? "" : skrot(uprosc(pole.element, x, ujednolic));
  return Array.from({ length: ile }, (_, i) => i).filter(i => s(karta?.[i]) !== s(wzor?.[i])).map(i => i + 1);
}

/* ---------- Wpis, z którym porównujemy ---------- */

/**
 * Czy system wie, że ta rzecz powstała z tego wpisu: z kompendium, od stanu, plemienia, atutu albo poziomu. Inną gracz mógł
 * stworzyć sam. Własny wariant pamięta tylko pusty atut, więc wpis o jego nazwie, dodany później, to nie jego źródło.
 */
export const znanePochodzenie = (rzecz, wzor) => !!(rzecz._stats?.compendiumSource?.endsWith(`.${wzor._id}`) || znacznikPoczatku(rzecz)
  || rzecz.flags?.[SYSTEM_ID]?.przedmiotPoziomu || (rzecz.type === "okrzyk" && rzecz.system?.zrodlo) || rzecz.type === "archetyp");

/**
 * Wpis rzeczy: ten, z którego powstała, a gdy go nie ma, jedyny o tej samej nazwie. Własny wariant („Rzemiosło: Bednarz”)
 * pamięta tylko pusty atut, więc wpisu nie ma. Przy kilku wpisach o tej nazwie rozstrzyga grupa zaklęcia.
 */
export function wybierzWpis(rzecz, zrodlo, oTejNazwie = []) {
  if (zrodlo?.type === rzecz.type && !(czyPusty(zrodlo) && !czyPusty(rzecz))) return zrodlo;
  const lista = oTejNazwie.filter(w => w.type === rzecz.type && taSamaNazwa(w.name, rzecz.name));
  if (lista.length < 2) return lista[0] ?? null;
  const taSama = lista.filter(w => ["grupa", "emocja", "rodzajModlitwy", "rodzaj"].every(k => w.system[k] === rzecz.system[k]));
  return taSama.length === 1 ? taSama[0] : null;
}

/** Wpis cechy plemiennej z danych jej plemienia albo null. */
export function wpisCechyPlemiennej(rzecz, plemie) {
  const nazwa = znacznikPoczatku(rzecz)?.opcja || rzecz.name;
  const cecha = [...(plemie?.system.cechy ?? []), ...(plemie?.system.wybory ?? []).flatMap(w => w.opcje)].find(c => taSamaNazwa(c.nazwa, nazwa));
  return cecha ? { name: cecha.nazwa, type: "cecha", img: rzecz.img, system: { opis: cecha.opis, rodzaj: "plemienna", koszt: 0, efekty: cecha.efekty ?? [] } } : null;
}

/** Cecha bestii w jej wpisie z Bestiariusza: po identyfikatorze, a potem po nazwie. */
export const wpisZBestii = (rzecz, bestia) => bestia?.items.find(i => i._id === rzecz._id && i.type === rzecz.type)
  ?? bestia?.items.find(i => i.type === rzecz.type && taSamaNazwa(i.name, rzecz.name)) ?? null;

/* ---------- Początek gry ---------- */

const LISTY_NAZW = ["atuty", "slowa", "daje", "zabiera", "zabieraAtuty"];

/** Pozycje z `a`, których nie ma w `b` (powtórzone liczą się osobno). */
function bez(a, b, takieSame) {
  const reszta = [...b];
  return a.filter(x => {
    const i = reszta.findIndex(y => takieSame(x, y));
    if (i >= 0) reszta.splice(i, 1);
    return i < 0;
  });
}

/**
 * Co zmieni się w tym, co atut daje na początku gry. Pieniędzy tu nie ma: gotowa postać już je wydała.
 * @param {object|null} dawny  to, co atut już dał (null = nic)
 * @param {object} nowy        pole `poczatek` z kompendium
 * @returns {{dodaj: object, odpada: object}}  oba w układzie pola `poczatek`
 */
export function roznicaPoczatku(dawny, nowy) {
  const strona = (a, b) => ({
    sakiewka: "", gryfy: 0, grosze: 0, zakupy: "", limitGryfow: 0,
    ...Object.fromEntries(LISTY_NAZW.map(k => [k, bez(niepuste(a?.[k]), niepuste(b?.[k]), taSamaNazwa)])),
    umiejetnosci: bez(a?.umiejetnosci ?? [], b?.umiejetnosci ?? [], (x, y) => x.umiejetnosc === y.umiejetnosc && x.poziom === y.poziom),
    atrybuty: bez(a?.atrybuty ?? [], b?.atrybuty ?? [], (x, y) => x.atrybut === y.atrybut && x.poziom === y.poziom),
    bezEkwipunku: !!a?.bezEkwipunku && !b?.bezEkwipunku, bezUmiejetnosciStanu: !!a?.bezUmiejetnosciStanu && !b?.bezUmiejetnosciStanu,
    zaklecia: Math.max(0, (a?.zaklecia ?? 0) - (b?.zaklecia ?? 0)), rodzajeZaklec: a?.rodzajeZaklec ?? [],
    drugiWybor: a?.drugiWybor?.trim() && !b?.drugiWybor?.trim() ? a.drugiWybor : "", bezOpcji: a?.bezOpcji ?? []
  });
  return { dodaj: strona(nowy, dawny), odpada: strona(dawny, nowy) };
}

/** Pole `poczatek` bez tego, co właśnie odpada, ale z niezmienionymi pieniędzmi. */
export function bezCzesci(poczatek, odpada) {
  const { sakiewka, gryfy, grosze, zakupy, limitGryfow, ...reszta } = roznicaPoczatku(poczatek, odpada).odpada;
  return { ...poczatek, ...reszta };
}

/** Atuty na karcie, które wyglądają na dodane ręcznie zamiast darmowych: ta nazwa z wariantem albo dopiskiem. */
export const dodaneRecznie = (nazwy, przedmioty) => [...przedmioty]
  .filter(i => i.type === "cecha" && niepuste(nazwy).some(n => czyWariant(i.name, n))).map(i => i.name);
