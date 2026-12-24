/**
 * Inicjatywa (talesofeleora.com, „Statystyki” i „Walka / Rozpoczęcie Walki”): rzut tyloma k6, ile wynosi Intuicja,
 * wyniki się sumuje. Remis: wyższa Intuicja, potem Zręczność, potem los. Bez globali Foundry (testy w Node).
 *
 * Bonus (np. Mikstura z Szałwii Bojowej) dodajemy do wyniku, jak w karcie Roll20 (decyzja użytkownika).
 * Podręcznik mówi o „liczbie kości z uwzględnieniem modyfikatorów”: do potwierdzenia z autorem.
 */

/**
 * Formuły dla ustawienia „trybInicjatywy”.
 * Bonus z karty (`walka.inicjatywaBonus`) i premia z atutów (`inicjatywa.premia`, statystyka „inicjatywa”).
 * - podrecznik: czysta suma kości + bonus, remisy rozstrzyga sortowanie w trackerze ({@link porownajInicjatywe});
 * - roll20: jak w karcie Roll20, remisy przez części dziesiętne (Intuicja/10, Zręczność/100).
 */
export const FORMULY_INICJATYWY = {
  podrecznik: "(@inicjatywa.kosci)d6 + @walka.inicjatywaBonus + @inicjatywa.premia",
  roll20: "(@inicjatywa.kosci)d6 + @walka.inicjatywaBonus + @inicjatywa.premia + @atrybuty.intuicja.pula / 10 + @atrybuty.zrecznosc.pula / 100"
};

/** Miejsca po przecinku wyniku w trackerze dla danego trybu. */
export const MIEJSCA_INICJATYWY = { podrecznik: 0, roll20: 2 };

/** Liczba kości inicjatywy: pula Intuicji, nigdy poniżej 0 (ujemna liczba kości psuje rzut). */
export function kosciInicjatywy(pulaIntuicji) {
  return Math.max(0, Math.floor(Number(pulaIntuicji) || 0));
}

/**
 * Stabilna pseudolosowa liczba z id uczestnika (FNV-1a). Id w Foundry są losowe, więc ostatni remis rozstrzyga
 * się losowo, ale kolejność nie skacze przy każdym odświeżeniu trackera.
 */
export function losRemisu(id) {
  let h = 0x811c9dc5;
  for (const znak of String(id ?? "")) {
    h ^= znak.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h;
}

/**
 * Czy uczestnik jest Zaskoczony, dopóki nie zacznie swojej pierwszej Tury. Dwa niezależne powody: zasada domowa
 * (ustawienie „zaskoczenieNaStart”: każdy) albo Tura Zaskoczenia (runda 1: tylko nieprzygotowani).
 * @param {{domowa?:boolean, turaZaskoczenia?:boolean, nieprzygotowany?:boolean, runda?:number}} a
 */
export function czyZaskoczony({ domowa = false, turaZaskoczenia = false, nieprzygotowany = false, runda = 0 }) {
  return !!domowa || (!!turaZaskoczenia && !!nieprzygotowany && runda <= 1);
}

/**
 * Czy to pierwsza runda walki dla postaci (warunek `pierwszaRunda`: Gniew Morza, Zawsze przygotowany): runda 1, a postać
 * nieprzygotowana na Turę Zaskoczenia ma pierwszą turę dopiero w rundzie 2, więc dla niej także runda 2.
 * @param {{runda?: number, turaZaskoczenia?: boolean, nieprzygotowany?: boolean}} a
 */
export const pierwszaRundaPostaci = ({ runda = 0, turaZaskoczenia = false, nieprzygotowany = false } = {}) =>
  runda === 1 || (!!turaZaskoczenia && !!nieprzygotowany && runda === 2);

const liczba = v => (v === null || v === undefined || v === "" || !Number.isFinite(Number(v)) ? null : Number(v));

/**
 * Komparator kolejności (do Array.sort): najpierw wyższa inicjatywa, potem Intuicja, Zręczność, los.
 * Uczestnicy bez rzutu idą na koniec.
 * @param {{inicjatywa:?number, intuicja:number, zrecznosc:number, los:number}} a
 * @param {{inicjatywa:?number, intuicja:number, zrecznosc:number, los:number}} b
 */
export function porownajInicjatywe(a, b) {
  const ia = liczba(a.inicjatywa), ib = liczba(b.inicjatywa);
  if (ia === null || ib === null) {
    if (ia !== ib) return ia === null ? 1 : -1;
  } else if (ib !== ia) return ib - ia;
  return (Number(b.intuicja) || 0) - (Number(a.intuicja) || 0)
    || (Number(b.zrecznosc) || 0) - (Number(a.zrecznosc) || 0)
    || (Number(a.los) || 0) - (Number(b.los) || 0);
}

/*
 * Dwie tury w rundzie (Księga Bestii, „Statystyki Bestii”, tabela Intuicji): bestia z Intuicją 6 ma „2 tury i 2 reakcje”,
 * a „Druga tura zaczyna się z o 10 mniejszą inicjatywą niż 1.” W walce Foundry druga tura to drugi uczestnik tego
 * samego żetonu (walka/druga-tura.mjs) z flagą `drugaTura` (id pierwszego uczestnika).
 */

/** Najniższa Intuicja bestii, od której ma dwie tury w rundzie (tabela kończy się na 6). */
export const INTUICJA_DWOCH_TUR = 6;
/** O tyle niższą inicjatywę ma druga tura. */
export const ODSTEP_DRUGIEJ_TURY = 10;

/** Liczba tur bestii w rundzie z jej Intuicji: 2 od Intuicji 6, inaczej 1. */
export function turyBestii(intuicja) {
  return (Number(intuicja) || 0) >= INTUICJA_DWOCH_TUR ? 2 : 1;
}

/** Inicjatywa drugiej tury: o 10 mniejsza niż pierwszej; bez rzutu pierwszej (null) też bez wartości. */
export function inicjatywaDrugiejTury(inicjatywa) {
  const v = liczba(inicjatywa);
  return v === null ? null : v - ODSTEP_DRUGIEJ_TURY;
}

/**
 * Których uczestników naprawdę rzucać, gdy Foundry prosi o inicjatywę dla `ids` (przycisk przy uczestniku, „rzuć dla
 * wszystkich”). Druga tura nie ma własnego rzutu: zamiast niej rzuca pierwsza tura, jeśli jeszcze nie ma wyniku,
 * a inaczej nic (wynik drugiej tury ustawia walka/druga-tura.mjs). Druga tura bez pierwszej rzuca sama.
 * @param {string[]} ids
 * @param {{id: string, drugaTura?: string|null, inicjatywa?: number|null}[]} uczestnicy
 * @returns {string[]}
 */
export function idsDoRzutuInicjatywy(ids, uczestnicy) {
  const wgId = new Map(uczestnicy.map(u => [u.id, u]));
  const wynik = [];
  const dodaj = id => { if (!wynik.includes(id)) wynik.push(id); };
  for (const id of ids) {
    const pierwsza = wgId.get(wgId.get(id)?.drugaTura);
    if (!pierwsza) dodaj(id);
    else if (liczba(pierwsza.inicjatywa) === null) dodaj(pierwsza.id);
  }
  return wynik;
}

/*
 * Oddanie inicjatywy (reakcja z listy akcji, content/akcje/oddanie-inicjatywy.md): postać w swojej turze przesuwa
 * resztę Tury zaraz za wybraną postać, do końca Rundy. W walce Foundry to flaga uczestnika `oddanie`:
 * { za: id wybranego uczestnika, przed: id uczestników od następnego po oddającym do wybranego włącznie, runda,
 * etap: "oddane" | "wrocil" }. Liczba inicjatywy się nie zmienia; kolejność liczy kolejnoscZOddaniem. Flaga z innej
 * rundy nic nie znaczy (postać wraca na miejsce według rzutu). Gdy wybranego usunięto z walki, oddający staje za
 * ostatnim z `przed`, który jest jeszcze w walce (celOddania), więc nie wraca przed bieżącą turę.
 * Etap „oddane”: tura czeka (koniec tury przy oddaniu i początek przy powrocie się nie liczą); „wrocil”: postać
 * dokańcza turę, a jej koniec liczy się zwyczajnie (walka/walka.mjs).
 */

/** Flaga oddania, jeśli działa w tej rundzie; inaczej null. */
export function aktywneOddanie(flaga, runda) {
  return flaga?.za && Number(flaga.runda) === Number(runda) ? flaga : null;
}

/** Czy pominąć koniec albo początek tury tego uczestnika: tura czeka po oddaniu (etap „oddane” w tej rundzie). */
export const turaCzeka = (flaga, runda) => aktywneOddanie(flaga, runda)?.etap === "oddane";

/**
 * Za kim naprawdę stoi oddający: wybrany, a gdy go już nie ma w walce, ostatni z `przed`, który jest; null, gdy nikt
 * z nich (oddający stoi wtedy na swoim zwykłym miejscu, czyli tuż przed tymi, którzy byli po wybranym).
 * @param {{za: string, przed?: string[]}|null} oddanie
 * @param {Set<string>} ids  uczestnicy w walce
 * @param {string} [ja]      id oddającego (nie może stać za sobą)
 */
export function celOddania(oddanie, ids, ja = "") {
  if (!oddanie?.za) return null;
  const lista = [...(Array.isArray(oddanie.przed) ? oddanie.przed : []), oddanie.za];
  for (let i = lista.length - 1; i >= 0; i--) if (lista[i] !== ja && ids.has(lista[i])) return lista[i];
  return null;
}

/**
 * Oddania, które naprawdę przesuwają kolejność (celOddania), bez pętli (uczestnicy pętli zostają na swoich miejscach).
 * @param {{id: string, oddanie?: {za: string, przed?: string[]}|null}[]} uczestnicy  `oddanie` tylko aktywne
 * @returns {Map<string, string>}  id oddającego → id uczestnika, za którym stoi
 */
function mapaOddan(uczestnicy) {
  const ids = new Set(uczestnicy.map(u => u.id));
  const za = new Map();
  for (const u of uczestnicy) {
    const cel = celOddania(u.oddanie, ids, u.id);
    if (cel) za.set(u.id, cel);
  }
  for (const start of [...za.keys()]) {
    const droga = [];
    let x = start;
    while (za.has(x) && !droga.includes(x)) { droga.push(x); x = za.get(x); }
    if (droga.includes(x)) for (const y of droga.slice(droga.indexOf(x))) za.delete(y);
  }
  return za;
}

/**
 * Kolejność tur z oddaniami: najpierw zwykła kolejność (`porownaj`, w obu trybach inicjatywy), potem każdy oddający
 * staje zaraz za swoim celem. Łańcuch (A za B, B za C) daje C, B, A. Kilku oddających za tym samym celem zachowuje
 * między sobą zwykłą kolejność.
 * @param {{id: string, oddanie?: {za: string, przed?: string[]}|null}[]} uczestnicy  `oddanie` tylko aktywne
 * @param {(a: object, b: object) => number} [porownaj]  zwykły komparator kolejności
 * @returns {string[]}  id uczestników w kolejności tur
 */
export function kolejnoscZOddaniem(uczestnicy, porownaj = () => 0) {
  const baza = [...uczestnicy].sort(porownaj);
  const za = mapaOddan(baza);
  const wynik = [];
  const dodaj = u => {
    wynik.push(u.id);
    for (const f of baza) if (za.get(f.id) === u.id) dodaj(f);
  };
  for (const u of baza) if (!za.has(u.id)) dodaj(u);
  return wynik;
}

/**
 * Za kogo bieżący uczestnik może oddać inicjatywę: za tych, którzy w tej rundzie działają jeszcze po nim, bez
 * pokonanych. Razem z nim przesuwają się ci, którzy wcześniej oddali inicjatywę za niego (łańcuch), więc lista kończy
 * się przed następną turą któregokolwiek z ich aktorów (druga tura bestii) i nie ma na niej nikogo z łańcucha (pętla).
 * @param {{id: string, aktor?: string, pokonany?: boolean, oddanie?: {za: string}|null}[]} kolejka  w kolejności tur
 * @param {number} biezacy  numer bieżącej tury w kolejce
 * @returns {string[]}  id uczestników
 */
export function celeOddania(kolejka, biezacy) {
  const ja = kolejka[biezacy];
  if (!ja) return [];
  const za = mapaOddan(kolejka);
  // Łańcuch: ja i każdy, czyje oddania prowadzą do mnie.
  const prowadziDo = (id, cel) => { const droga = new Set(); let x = id; while (za.has(x) && !droga.has(x)) { droga.add(x); x = za.get(x); if (x === cel) return true; } return false; };
  const lancuch = new Set([ja.id, ...kolejka.filter(u => prowadziDo(u.id, ja.id)).map(u => u.id)]);
  const aktorzy = new Set(kolejka.filter(u => lancuch.has(u.id) && u.aktor).map(u => u.aktor));
  const wynik = [];
  for (const u of kolejka.slice(biezacy + 1)) {
    if (lancuch.has(u.id)) continue;
    if (u.aktor && aktorzy.has(u.aktor)) break;
    if (!u.pokonany) wynik.push(u.id);
  }
  return wynik;
}

/** Czy bieżący uczestnik może oddać inicjatywę za `cel` (celeOddania). */
export const mozeOddacZa = (kolejka, biezacy, cel) => celeOddania(kolejka, biezacy).includes(cel);

/** Zapis `przed` do flagi: id uczestników od następnego po bieżącym do wybranego włącznie (kolejka: id w kolejności tur). */
export function przedOddaniem(kolejka, biezacy, cel) {
  const i = kolejka.indexOf(cel);
  return i > biezacy ? kolejka.slice(biezacy + 1, i + 1) : [cel];
}

/**
 * Obniżenie Inicjatywy efektem (skrypt efektu `obnizenieInicjatywy`, Pierwszy i Ostatni): o `podstawa` (1) i o 1 więcej
 * za każde Wzmocnienie. Wynik w trackerze może zejść poniżej zera.
 * @param {number} inicjatywa  wynik w trackerze
 * @param {number} wzmocnienia  liczba Wzmocnień z karty (null = 0)
 * @returns {{po: number, ile: number}}
 */
export function inicjatywaPoObnizeniu(inicjatywa, wzmocnienia = 0, podstawa = 1) {
  const ile = Math.max(0, Math.floor(Number(podstawa) || 0)) + Math.max(0, Math.floor(Number(wzmocnienia) || 0));
  return { po: (Number(inicjatywa) || 0) - ile, ile };
}
