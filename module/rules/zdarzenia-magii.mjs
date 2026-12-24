/**
 * Zdarzenia magii w pamięci walki (docs/LICZENIE-STAN.md, partia 1.1): jakie zdarzenia zapisuje Inkantacja, kto nie
 * prowokuje nią Ataku Okazyjnego, podpowiedzi w oknie Inkantacji za Reakcję, warunki okna zaklęcia (`gdy` z `zaklecie`)
 * i drobne liczenia ze zdolności Magów, Kapłanów, Guślarzy i Czarowników. Czyste funkcje bez globali Foundry (testy
 * w Node); zapis i karty w czacie robi walka/zdarzenia-magii.mjs.
 *
 * Zdarzenia jednej Inkantacji (zdarzeniaInkantacji):
 * - „inkantacja” i „inkantacja:<forma>” (arkana, wiara, emocje, proste) przy każdej Inkantacji, udanej i nieudanej;
 * - Arkana: „slowo:<rodzaj>” (intencja, projekcja, alokacja, wolne) i „slowo:<grupa>” (np. slowo:slowa-kontroli);
 * - Wiara: „wezwanie” i „wezwanie:<rodzaj>” (blogoslawienstwo, przeklenstwo) przy Wezwaniu, „wiara:<rodzaj>” przy
 *   Inwokacji, Doksologii i Wywołaniu;
 * - Dzika Magia: „emocje:<rodzaj>” (skupienie, piesn, wyladowanie);
 * - „zaklecie:<rodzaj zaklęcia>” (np. zaklecie:wzrostu), gdy zaklęcie ma rodzaj;
 * - „inkantacjaObokPrzeciwnika”, gdy na mapie obok inkantującego stoi przeciwnik (Szkolenie Bojowe).
 * Poza tym: „wyzwolenieFormuly” (karta efektów formuły), „koniecFormuly” (koniec albo Zerwanie formuły Arkanów),
 * „wyzwolenieSpodZaklecia” (ktoś wyzwolił się spod Zaklęcia Umysłu maga: Ostatni Rozkaz).
 */
import { SKRYPTY_ATUTOW, INTENCJE_POWALENIA, FORMULA_ILUZJI, SLOWO_PODTRZYMANIA } from "../config.mjs";
import { czyWezwanie } from "./wiara.mjs";

const n = v => Number(v) || 0;
const norm = t => String(t ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pl");

/**
 * Zdarzenia pamięci walki po jednej Inkantacji.
 * @param {{forma: string, rodzaj?: string, grupa?: string, rodzajZaklecia?: string, obokPrzeciwnika?: boolean}} o
 *   `rodzaj`: rodzaj słowa (Arkana), modlitwy albo „doksologia”, „wywolanie” (Wiara), „skupienie”, „piesn”,
 *   „wyladowanie” (Dzika Magia); `grupa`: grupa słowa (GRUPY_SLOW)
 * @returns {string[]}
 */
export function zdarzeniaInkantacji({ forma = "", rodzaj = "", grupa = "", rodzajZaklecia = "", obokPrzeciwnika = false } = {}) {
  const z = ["inkantacja"];
  if (forma) z.push(`inkantacja:${forma}`);
  if (forma === "arkana") {
    if (rodzaj) z.push(`slowo:${rodzaj}`);
    if (grupa) z.push(`slowo:${grupa}`);
  } else if (forma === "wiara" && rodzaj) {
    if (czyWezwanie(rodzaj)) z.push("wezwanie", `wezwanie:${rodzaj}`);
    else z.push(`wiara:${rodzaj}`);
  } else if (forma === "emocje" && rodzaj) z.push(`emocje:${rodzaj}`);
  if (rodzajZaklecia) z.push(`zaklecie:${rodzajZaklecia}`);
  if (obokPrzeciwnika) z.push("inkantacjaObokPrzeciwnika");
  return z;
}

/** Warunek pamięci Ukrytej Inkantacji: akcja Ukrycie w tej turze, a po niej jeszcze żadnej Inkantacji. */
export const WARUNEK_UKRYCIA = { po: "uzycie:ukrycie", okres: "tura", przed: ["inkantacja"] };

const skryptPostaci = (skrypty, nazwa) => (skrypty ?? []).find(s => s.skrypt === nazwa && SKRYPTY_ATUTOW[s.skrypt]);

/**
 * Czy ta Inkantacja prowokuje Atak Okazyjny („Prowokują go Inkantacja, Przeładowanie…”). Nie prowokuje, gdy postać ma
 * Świadomą Inkantację albo Szkolenie Bojowe, przy Skupieniu i Wyładowaniu Pierwszej Emocji Dzikiego Maga, po akcji
 * Ukrycie Róży Cieni w tej turze (bez Inkantacji pomiędzy) i przy Wezwaniu w Litanii Inwokacji, której Wezwania nie
 * prowokują (pole `wezwaniaBezOkazji`, Inwokacja Bojowa). Szybkie Czarowanie: prowokuje, ale Inkantacja jest
 * rozpatrywana przed Atakiem Okazyjnym.
 * @param {object[]} skrypty  skrypty postaci (system.skrypty)
 * @param {object} o
 * @param {string} [o.rodzaj]  jak w zdarzeniaInkantacji
 * @param {string[]} [o.grupy]  grupy zaklęcia (emocja Skupienia, emocja i składniki Emanacji)
 * @param {string} [o.pierwszaEmocja]  emocja wybrana jako Pierwsza Emocja
 * @param {boolean} [o.ukrycie]  spełniony WARUNEK_UKRYCIA
 * @param {string} [o.litaniaBezOkazji]  nazwa trwającej Inwokacji, której Wezwania nie prowokują
 * @returns {{prowokuje: boolean, zrodla: string[], przedOkazja: string}}  `zrodla`: zdolności, które wykluczają Atak
 *   Okazyjny; `przedOkazja`: zdolność, przez którą Inkantacja jest rozpatrywana przed nim
 */
export function prowokacjaInkantacji(skrypty = [], { rodzaj = "", grupy = [], pierwszaEmocja = "", ukrycie = false, litaniaBezOkazji = "" } = {}) {
  const zrodla = [];
  for (const nazwa of ["swiadomaInkantacja", "szkolenieBojowe"]) {
    const s = skryptPostaci(skrypty, nazwa);
    if (s) zrodla.push(s.zrodlo);
  }
  const pierwsza = skryptPostaci(skrypty, "pierwszaEmocja");
  if (pierwsza && pierwszaEmocja && ["skupienie", "wyladowanie"].includes(rodzaj) && grupy.map(norm).includes(norm(pierwszaEmocja))) {
    zrodla.push(pierwsza.zrodlo);
  }
  const ukryta = skryptPostaci(skrypty, "ukrytaInkantacja");
  if (ukryta && ukrycie) zrodla.push(ukryta.zrodlo);
  if (litaniaBezOkazji && czyWezwanie(rodzaj)) zrodla.push(litaniaBezOkazji);
  return { prowokuje: !zrodla.length, zrodla: [...new Set(zrodla.filter(Boolean))], przedOkazja: skryptPostaci(skrypty, "szybkieCzarowanie")?.zrodlo ?? "" };
}

/**
 * Warunki okna zaklęcia dla efektów z `gdy` (WARUNKI_GDY z `zaklecie`): `pierwszaEmocja`, gdy grupy zaklęcia
 * (emocja Skupienia, emocja i składniki Emanacji) obejmują emocję wybraną jako Pierwsza Emocja.
 * @param {{grupy?: string[]}} kontekst  inkantowane zaklęcie (walka/magia.mjs → efektyDlaZaklecia)
 * @param {{pierwszaEmocja?: string}} postac
 * @returns {Record<string, boolean>}
 */
export function warunkiZaklecia(kontekst = {}, { pierwszaEmocja = "" } = {}) {
  return { pierwszaEmocja: !!pierwszaEmocja && (kontekst.grupy ?? []).map(norm).includes(norm(pierwszaEmocja)) };
}

/** Słowa Arkanów, które w reakcji wolno inkantować tylko ze zdolnością o tym skrypcie (uwagiReakcjiInkantacji). */
export const REAKCJE_SLOW = [
  { nazwa: "Na Siebie", skrypt: "zaczepienieWSobie", zdolnosc: "Zaczepienie w sobie" },
  { grupa: "projekcje-transformacji", skrypt: "nieustajacaPrzemiana", zdolnosc: "Nieustająca Przemiana" },
  { rodzaj: "wolne", skrypt: "szybkiPrefiks", zdolnosc: "Szybki Prefiks" }
];

/**
 * Podpowiedzi w oknie Inkantacji za Reakcję ze zdolności, które na to pozwalają pod warunkiem (śledzi, nie blokuje):
 * Błyskawiczne Inkantacje (po dwóch Inkantacjach w turze), Namacalne Iluzje (Słowo Żywiołu w Pustej Formule), Ostatni
 * Rozkaz (Słowo Rozkazu po Wyzwoleniu spod twojego Zaklęcia Umysłu w tej turze) i Podtrzymanie Złudzeń (Podtrzymanie,
 * gdy trwają Iluzje z Pustej Formuły).
 * @param {object[]} skrypty
 * @param {object} o
 * @param {string} o.koszt  „akcja” albo „reakcja”
 * @param {string} [o.grupa]  grupa słowa
 * @param {string} [o.nazwa]  nazwa słowa
 * @param {string} [o.formula]  nazwa trwającej formuły
 * @param {number} [o.inkantacjeTura]  Inkantacje w tej turze przed tą
 * @param {number} [o.wyzwoleniaTura]  Wyzwolenia spod twojego Zaklęcia Umysłu w tej turze
 * @param {string[]} [o.iluzje]  Iluzje do podtrzymania
 * @returns {{klucz: string, dane: object}[]}  klucze tłumaczeń z danymi
 */
export function uwagiReakcjiInkantacji(skrypty = [], { koszt = "akcja", grupa = "", nazwa = "", formula = "", inkantacjeTura = 0, wyzwoleniaTura = 0, iluzje = [], rodzaj = "" } = {}) {
  if (koszt !== "reakcja") return [];
  const w = [];
  const jest = k => skryptPostaci(skrypty, k);
  const dodaj = (s, tak, klucz, dane = {}) => w.push({ klucz: `EL.ZdarzeniaMagii.${klucz}${tak ? "Tak" : "Nie"}`, dane: { zrodlo: s.zrodlo, ...dane } });
  const b = jest("blyskawiczneInkantacje");
  if (b) dodaj(b, n(inkantacjeTura) >= 2, "blyskawiczne", { ile: n(inkantacjeTura) });
  const ni = jest("namacalneIluzje");
  if (ni && grupa === "slowa-zywiolow") dodaj(ni, norm(formula) === norm(FORMULA_ILUZJI), "namacalne", { formula: FORMULA_ILUZJI });
  const r = jest("ostatniRozkaz");
  if (r && grupa === "slowa-rozkazu") dodaj(r, n(wyzwoleniaTura) > 0, "rozkaz");
  const p = jest("podtrzymanieZludzen");
  if (p && norm(nazwa) === norm(SLOWO_PODTRZYMANIA)) dodaj(p, iluzje.length > 0, "podtrzymanie", { iluzje: iluzje.join(", ") });
  // Słowa, które w reakcji wolno inkantować tylko ze zdolnością (Zaczepienie w sobie, Nieustająca Przemiana, Szybki
  // Prefiks): bez niej ostrzeżenie (śledzi, nie blokuje).
  for (const r of REAKCJE_SLOW) {
    const pasuje = (r.nazwa && norm(nazwa) === norm(r.nazwa)) || (r.grupa && grupa === r.grupa) || (r.rodzaj && rodzaj === r.rodzaj);
    if (pasuje && !jest(r.skrypt)) w.push({ klucz: "EL.ZdarzeniaMagii.reakcjaBezZdolnosci", dane: { nazwa, zdolnosc: r.zdolnosc } });
  }
  return w;
}

/**
 * Słowo, które może paść tylko zaraz po jednym z podanych (pole `poSlowach`, Wodne Oko po Spojrzeniu albo Wizji).
 * Bez listy zawsze pasuje. `ostatnie`: nazwa słowa inkantowanego tuż przed tym w tej turze ("" = żadnego).
 */
export const pasujePoSlowie = (poSlowach = [], ostatnie = "") => !poSlowach.length || poSlowach.map(norm).includes(norm(ostatnie));

/**
 * Cele Alokacji tej samej formuły, które w tej turze już trafiła (Formuła Bryzara: zaklęcie działa na obszarze tylko
 * raz w turze). `trafieni`: zapamiętane uuid celów poprzednich Alokacji formuły w tej turze.
 * @param {{aktor: string, nazwa: string}[]} cele  cele tej Alokacji
 * @returns {string[]}  nazwy celów trafionych drugi raz
 */
export const powtorzeniCele = (cele = [], trafieni = []) => cele.filter(c => trafieni.includes(c.aktor)).map(c => c.nazwa);

/**
 * Zapamiętane cele Alokacji formuły w tej turze (pamięć `alokacje`): {tura, formula, cele}. Nowa tura albo inna formuła
 * zaczyna listę od nowa.
 */
export function dopiszAlokacje(stare, { tura, formula, cele = [] }) {
  const ta = stare?.tura === tura && stare?.formula === formula ? stare.cele ?? [] : [];
  return { tura, formula, cele: [...new Set([...ta, ...cele.map(c => c.aktor)])] };
}

/** Cele Alokacji, które ta formuła trafiła już w tej turze (dopiszAlokacje). */
export const trafieniAlokacja = (stare, { tura, formula }) => stare?.tura === tura && stare?.formula === formula ? stare.cele ?? [] : [];

/**
 * Echo (Lirnik): czy od początku poprzedniej tury padły dwa różne rodzaje Guseł. `gusla`: nazwy użytych reakcji Guseł.
 * Zwraca ostatnie Wezwanie do wywołania albo null.
 */
export function echoWezwania(gusla = [], wezwanie = null) {
  return new Set(gusla.map(norm)).size >= 2 && wezwanie?.przedmiot ? wezwanie : null;
}

/** Czy pozycja z listy akcji to Gusła: reakcja „Gusła” albo ramka z kosztem „(reakcja Guseł)”, „(akcja Guseł)”. */
export const jestGuslem = z => norm(z?.nazwa) === "gusła" || /^gus/i.test(String(z?.koszt?.nazwa ?? "").trim());

/**
 * Cele Projekcji w tej turze (Siła Pływu): zapis {tura, ile: {uuid: n}} w pamięci `projekcje`. Zwraca nowy zapis i cele,
 * które właśnie dostały drugą Projekcję w tej turze.
 * @param {{tura: string, ile?: object}|undefined} stare
 * @param {{aktor: string, nazwa: string}[]} cele
 */
export function trafieniaProjekcja(stare, { tura, cele = [] }) {
  const ile = { ...(stare?.tura === tura ? stare.ile ?? {} : {}) };
  const drugie = [];
  for (const c of cele) {
    ile[c.aktor] = n(ile[c.aktor]) + 1;
    if (ile[c.aktor] === 2) drugie.push(c);
  }
  return { zapis: { tura, ile }, drugie };
}

/** Czy Intencja pozwala na reakcję Powalenie (INTENCJE_POWALENIA). */
export const intencjaPowalenia = nazwa => INTENCJE_POWALENIA.map(norm).includes(norm(nazwa));

/**
 * Darmowe Wzmocnienia Wezwania z Inwokacji, która je wzmacnia (pole `wzmacniaWezwania`, Inwokacja Bojowa): tyle, ile
 * Wzmocnień ma Inwokacja w trwającej Litanii (pierwszy krok Litanii). 0, gdy Litania nie trwa albo Inwokacja nie wzmacnia.
 * @param {{kroki?: object[]}|null} litania  stan Inkantacji formy „wiara”
 * @param {boolean} wzmacnia
 */
export function wzmocnieniaZInwokacji(litania, wzmacnia) {
  if (!wzmacnia) return 0;
  const inwokacja = (litania?.kroki ?? []).find(k => k.rodzaj === "inwokacja");
  return Math.max(0, n(inwokacja?.wzmocnienia));
}

/** Obrażenia Zaciskających się więzów: 1 nieuniknione Obuchowe za każdy poziom Unieruchomienia. */
export const obrazeniaWiezow = poziom => Math.max(0, Math.floor(n(poziom)));
