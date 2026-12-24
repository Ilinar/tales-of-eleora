/**
 * Zwierzęcy Towarzysze (Władca Bestii): powiązanie postaci z bestią, Więź Empatyczna, Komendy.
 * Postać trzyma listę uuid aktorów świata (`system.towarzysze`); bestia nie wie, czyja jest, więc właściciela szuka się
 * wśród aktorów. Bez globali Foundry (testy w Node).
 */
import { puleIPoziomy } from "./atuty.mjs";
import { efektyRzucajacego } from "./efekty-czasowe.mjs";
import { sasiedniePola } from "./starcie.mjs";

/** Obrażenie z więzi: 1 nieuniknione Ogłuszające (podręcznik, Więź Empatyczna). */
export const OBRAZENIA_WIEZI = 1;
/**
 * Śmierć Zwierzęcego Towarzysza (podręcznik, Władca Bestii, poziom 1): właściciel dostaje cechę o tej nazwie
 * (Intuicja −1 poziom, atut `content/atuty/osowialy.md`) i przez tyle tygodni nie łączy się z nowym towarzyszem
 * (system tylko przypomina).
 */
export const CECHA_SMIERCI = "Osowiały";
export const TYGODNIE_BEZ_TOWARZYSZA = 2;
/** Klucz zrobionego przycisku więzi w wiadomości: jeden na drugą stronę i rodzaj (obrażenie z więzi albo śmierć towarzysza). */
export const kluczWiezi = (uuid, smierc) => `${uuid}:${smierc ? "smierc" : "wiez"}`;

/**
 * Czy śmierć ogłoszona na aktorze (flaga) może zostać zapomniana: aktor żyje i ma Zdrowie powyżej 0. Samo zdjęcie
 * stanu „martwy” (przełączanie wiersza karty rany) nie wystarcza, żeby nie ogłaszać tej samej śmierci drugi raz.
 * @param {{ogloszona: boolean, martwy: boolean, zdrowie: number}} o
 */
export const odnowicSmierc = ({ ogloszona, martwy, zdrowie }) => !!ogloszona && !martwy && (Number(zdrowie) || 0) > 0;

/** Koszt więzi: Trudność zwierzęcia × tyle PD. */
export const PD_ZA_TRUDNOSC = 5;

/**
 * Uuid, pod którym aktor jest na liście towarzyszy: aktor świata albo żeton powiązany (ten sam aktor) to `Actor.<id>`.
 * Żeton niepowiązany (`isToken`) to osobna bestia z własnym Zdrowiem i stanami (np. wrogi Wilk z tego samego wzoru),
 * więc zostaje przy uuid żetonu i nigdy nie jest towarzyszem. Aktor z kompendium zostaje przy swoim uuid.
 * @param {{id: string, uuid?: string, pack?: string|null, isToken?: boolean}} aktor
 */
export const uuidSwiata = aktor => aktor?.pack || aktor?.isToken ? aktor.uuid : `Actor.${aktor?.id}`;

/**
 * Aktor świata dla aktora z rzutu albo żetonu: żeton powiązany ma tego samego aktora, żeton niepowiązany jest sobą.
 * @param {{id: string, isToken?: boolean}} aktor
 * @param {{get: (id: string) => object|undefined}} aktorzy  game.actors
 */
export const aktorSwiata = (aktor, aktorzy) => aktor?.isToken ? aktor : (aktorzy?.get?.(aktor?.id) ?? aktor);

/** Lista towarzyszy z nowym (bez powtórzeń). */
export const dodajTowarzysza = (lista = [], uuid) => uuid && !lista.includes(uuid) ? [...lista, uuid] : [...lista];

/** Lista towarzyszy bez tego jednego. */
export const usunTowarzysza = (lista = [], uuid) => lista.filter(u => u !== uuid);

/**
 * Postacie, których towarzyszem jest bestia o tym uuid.
 * @param {string} uuid  uuid aktora świata bestii
 * @param {{uuid: string, system?: {towarzysze?: string[]}}[]} aktorzy
 */
export const wlascicieleTowarzysza = (uuid, aktorzy = []) => [...aktorzy].filter(a => (a.system?.towarzysze ?? []).includes(uuid));

/**
 * Druga strona więzi: dla postaci jej towarzysze, dla bestii jej właściciele (bez niej samej).
 * Towarzysze tego samego właściciela nie są ze sobą połączeni. Stado Mistrza Stada: obrażenie towarzysza boli tylko
 * właściciela, a obrażenie właściciela każdego towarzysza; ból z więzi nie wraca na pierwszą stronę (odpowiedzi graczy,
 * gracze 15, 16, 20 i 23, docs/ODPOWIEDZI-GRACZY.md).
 * @param {{uuid: string, system?: {towarzysze?: string[]}}} aktor  aktor świata
 * @param {object[]} aktorzy  aktorzy świata
 * @returns {string[]} uuid drugich stron
 */
export function stronyWiezi(aktor, aktorzy = []) {
  const towarzysze = aktor?.system?.towarzysze ?? [];
  const wlasciciele = wlascicieleTowarzysza(aktor?.uuid, aktorzy).map(a => a.uuid);
  return [...new Set([...towarzysze, ...wlasciciele])].filter(u => u && u !== aktor?.uuid);
}

/**
 * Gracze, którzy są właścicielami postaci, a nie są właścicielami jej towarzysza (nie mogą nim rzucać ani przesuwać).
 * MG pomija się: ma prawa do wszystkiego.
 * @param {Record<string, number>} wlasnoscPostaci  `ownership` postaci (id użytkownika → poziom)
 * @param {Record<string, number>} wlasnoscBestii   `ownership` bestii
 * @param {{id: string, isGM: boolean}[]} uzytkownicy
 * @param {number} wlasciciel  poziom „właściciel” (CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER)
 * @returns {string[]} id użytkowników
 */
export function bezWlasnosci(wlasnoscPostaci = {}, wlasnoscBestii = {}, uzytkownicy = [], wlasciciel = 3) {
  const poziom = (w, id) => w[id] ?? w.default ?? 0;
  return uzytkownicy.filter(u => !u.isGM && poziom(wlasnoscPostaci, u.id) >= wlasciciel && poziom(wlasnoscBestii, u.id) < wlasciciel)
    .map(u => u.id);
}

/**
 * Podpowiedź do kosztu więzi: PD do wpisania w rozchody i czy umiejętność Zwierzęta wystarcza (ostrzeżenie, nie blokada).
 * @param {number} trudnosc  Trudność zwierzęcia
 * @param {number} zwierzeta poziom umiejętności Zwierzęta właściciela
 */
export function kosztWiezi(trudnosc, zwierzeta) {
  const t = Math.max(0, Number(trudnosc) || 0);
  return { pd: t * PD_ZA_TRUDNOSC, zaMaloZwierzat: (Number(zwierzeta) || 0) < t };
}

/**
 * Limit Zwierzęcych Towarzyszy z Intuicji (Więź Stada: skrypt `wiezStada`; Sfora: skrypt `sfora`, do tego Trudność
 * najwyżej TRUDNOSC_SFORY): ostrzeżenia do ramki, nie blokada. Bez tych zdolności limitu nie liczymy.
 * @param {{skrypty?: {skrypt: string}[], intuicja?: number, trudnosci?: number[]}} o  trudności towarzyszy na liście
 * @returns {{limit: number|null, ponadLimit: boolean, zaTrudne: number}}  zaTrudne: ilu ma Trudność ponad limit Sfory
 */
export function limitTowarzyszy({ skrypty = [], intuicja = 0, trudnosci = [] } = {}) {
  const ma = k => skrypty.some(x => x?.skrypt === k);
  if (!ma("wiezStada") && !ma("sfora")) return { limit: null, ponadLimit: false, zaTrudne: 0 };
  const limit = Math.max(0, Math.floor(Number(intuicja) || 0));
  return { limit, ponadLimit: trudnosci.length > limit,
    zaTrudne: ma("sfora") ? trudnosci.filter(t => (Number(t) || 0) > TRUDNOSC_SFORY).length : 0 };
}
export const TRUDNOSC_SFORY = 3;

/**
 * Ataki towarzysza z Komend w jednej turze (Atakuj: jeden na turę). `chwila`: tura walki („walka:runda:tura”);
 * zapis z innej chwili się zeruje. Poza walką (`chwila` pusta) nic nie liczy.
 * @param {{chwila?: string, ataki?: Record<string, number>}|null} zapis  flaga towarzysza
 * @param {string} chwila
 * @param {string} nazwa  nazwa Komendy
 * @returns {{ile: number, zapis: object|null}}  który to atak tej Komendy w tej turze (0 poza walką) i nowy zapis
 */
export function policzAtakKomendy(zapis, chwila, nazwa) {
  if (!chwila) return { ile: 0, zapis: null };
  const ataki = zapis?.chwila === chwila ? { ...(zapis.ataki ?? {}) } : {};
  const ile = (ataki[nazwa] ?? 0) + 1;
  return { ile, zapis: { chwila, ataki: { ...ataki, [nazwa]: ile } } };
}

/**
 * Pozycje Przeczucia w oknie obrony towarzysza: jedna na właściciela, który zna tę Szybką Komendę (efekt „komenda”
 * z celem `przeczucie`). Wartość to pula Intuicji właściciela; gracz zaznacza ją po wydaniu Reakcji.
 * @param {{name: string, system: {atuty?: object[], atrybuty: {intuicja: {pula: number}}}}[]} wlasciciele
 * @returns {{nazwa: string, wlasciciel: string, wartosc: number}[]}
 */
export function pozycjePrzeczucia(wlasciciele = []) {
  return wlasciciele.flatMap(w => (w.system?.atuty ?? []).filter(e => e.rodzaj === "komenda" && e.cel === "przeczucie")
    .slice(0, 1).map(e => ({ nazwa: e.nazwa || e.zrodlo || "", wlasciciel: w.name, wartosc: Number(w.system?.atrybuty?.intuicja?.pula) || 0 })))
    .filter(p => p.wartosc);
}

/**
 * Kto po śmierci aktora dostaje cechę Osowiały: właściciele, gdy zmarł Zwierzęcy Towarzysz, jako [{uuid, nazwa}].
 * Śmierć właściciela nie daje niczego towarzyszom (podręcznik mówi tylko o śmierci towarzysza). Żeton niepowiązany nie
 * jest niczyim towarzyszem (uuidSwiata).
 * @param {{id: string, uuid?: string, pack?: string|null, isToken?: boolean}} aktor  zmarły
 * @param {{get: (id: string) => object|undefined, contents: object[]}} aktorzy  game.actors
 */
export function osieroceniWlasciciele(aktor, aktorzy) {
  if (!aktor || !aktorzy) return [];
  const swiat = aktorSwiata(aktor, aktorzy);
  return wlascicieleTowarzysza(uuidSwiata(swiat), aktorzy.contents ?? [])
    .filter(a => uuidSwiata(a) !== uuidSwiata(swiat))
    .map(a => ({ uuid: uuidSwiata(a), nazwa: a.name }));
}

/**
 * Czy postać ma już cechę o tej nazwie (drugi przycisk „Osowiały” nie dodaje drugiej cechy; kara do Intuicji się nie
 * sumuje).
 * @param {{type: string, name: string}[]} przedmioty
 * @param {string} nazwa
 */
export const maCeche = (przedmioty = [], nazwa = CECHA_SMIERCI) => [...przedmioty].some(i => i.type === "cecha" && i.name === nazwa);

/**
 * Druga strona więzi aktora jako [{uuid, nazwa}]. Żeton niepowiązany nie ma więzi (uuidSwiata). Usunięci aktorzy
 * odpadają.
 * @param {{id: string, uuid?: string, pack?: string|null, system?: object}} aktor
 * @param {{get: (id: string) => object|undefined, contents: object[]}} aktorzy  game.actors
 */
export function partnerzyWiezi(aktor, aktorzy) {
  if (!aktor || !aktorzy) return [];
  const swiat = aktorSwiata(aktor, aktorzy);
  const wszyscy = aktorzy.contents ?? [];
  return stronyWiezi({ uuid: uuidSwiata(swiat), system: swiat.system }, wszyscy)
    .map(u => wszyscy.find(a => uuidSwiata(a) === u)).filter(Boolean)
    .map(a => ({ uuid: uuidSwiata(a), nazwa: a.name }));
}

/**
 * Efekty właścicieli, które działają u towarzysza (pole efektu `towarzysz`, config.TOWARZYSZ_EFEKTU): `rzut` w oknach
 * ataku, obrony i testu towarzysza, `bronSie` w efekcie Komendy Broń się. „× poziom” liczy się z puli właściciela
 * (Wyczucie Sterowania: Sterowanie Asana do Biegania Wierzchowca). Źródło dostaje imię właściciela.
 * @param {{name: string, system: {atutyTowarzysza?: object[]}}[]} wlasciciele
 * @param {"rzut"|"bronSie"} tryb
 */
export function efektyOdWlascicieli(wlasciciele = [], tryb) {
  return wlasciciele.flatMap(w => efektyRzucajacego((w.system?.atutyTowarzysza ?? []).filter(e => e.towarzysz === tryb), puleIPoziomy(w.system))
    .map(({ towarzysz, ...e }) => ({ ...e, zrodlo: e.zrodlo ? `${e.zrodlo} (${w.name})` : w.name })));
}

/**
 * Efekty do okna rzutu: własne efekty aktora, a u bestii także efekty jej właścicieli z `towarzysz: rzut`.
 * @param {{id: string, type: string, system: {atuty?: object[]}}} aktor
 * @param {{get: Function, contents: object[]}|null} aktorzy  game.actors
 */
export function efektyRzutu(aktor, aktorzy) {
  const wlasne = aktor?.system?.atuty ?? [];
  if (aktor?.type !== "bestia" || !aktorzy) return wlasne;
  const swiat = aktorSwiata(aktor, aktorzy);
  const obce = efektyOdWlascicieli(wlascicieleTowarzysza(uuidSwiata(swiat), aktorzy.contents ?? []), "rzut");
  return obce.length ? [...wlasne, ...obce] : wlasne;
}

/**
 * Taktyka Obronna (Mistrz Stada): towarzysze, których któryś żeton stoi na polu sąsiednim z żetonem wybranego.
 * Prostokąty w polach siatki jak w rules/starcie.mjs (sasiedniePola).
 * @param {{x: number, y: number, w: number, h: number}[]} pola  żetony wybranego towarzysza
 * @param {{uuid: string, pola: object[]}[]} inni  pozostali towarzysze z prostokątami swoich żetonów
 * @returns {string[]}  uuid sąsiadujących
 */
export function sasiedniCzlonkowie(pola = [], inni = []) {
  return inni.filter(x => (x.pola ?? []).some(p => pola.some(q => sasiedniePola(p, q)))).map(x => x.uuid);
}
