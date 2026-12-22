/**
 * Skrypty atutów (pole `skrypt`, config.SKRYPTY_ATUTOW): działania jednorazowe albo zbyt rozbudowane na efekty.
 * Tu tylko obliczenia, bez globali Foundry; wywołania są w walka/atak.mjs.
 */
import { PREPARATY_ATUTOW } from "../config.mjs";

/**
 * Skrypty z aktywnych atutów postaci.
 * @param {{id?: string, name: string, system: {aktywna?: boolean, skrypt?: string}}[]} cechy
 * @returns {{skrypt: string, zrodlo: string, id: string}[]}  `zrodlo`: nazwa atutu, `id`: jego id na postaci
 */
export function skryptyAtutow(cechy = []) {
  return cechy.filter(c => c.system?.skrypt && c.system.aktywna !== false)
    .map(c => ({ skrypt: c.system.skrypt, zrodlo: c.name, id: c.id ?? "" }));
}

/** Kara w kościach dla atakującego z Specjalizacji w Broni: Krótka. */
export const KARA_BRONI_KROTKIEJ = -1;

/**
 * Wiersze okna ataku z atutów celu (`karaBroniKrotkiej`): cel trzyma założoną broń Krótką, a atakujący nie atakuje
 * bronią Krótką (także bez broni). Jeden wiersz na cel z takim atutem.
 * @param {{nazwa: string, skrypty: object[], bronieCelu: string[][]}[]} cele  rodzaje założonych broni celu
 * @param {string[]} rodzajeAtakujacego  rodzaje broni, którą idzie atak
 */
export function wierszeKarBroniKrotkiej(cele, rodzajeAtakujacego = []) {
  if (rodzajeAtakujacego.includes("krotka")) return [];
  return cele.flatMap(c => {
    const s = (c.skrypty ?? []).find(x => x.skrypt === "karaBroniKrotkiej");
    if (!s || !(c.bronieCelu ?? []).some(r => r.includes("krotka"))) return [];
    // Przy kilku celach pula jest jedna: kara do zaznaczenia, bo dotyczy tylko ataku na ten cel.
    return [{ etykieta: `${s.zrodlo} (${c.nazwa})`, wartosc: KARA_BRONI_KROTKIEJ, atut: true, aktywne: cele.length <= 1 }];
  });
}

/**
 * Atuty obrońcy do nałożenia na atakującego po udanym Parowaniu (`poUdanymParowaniu`, Wybicie): tylko gdy obrońca
 * parował, a atak go nie trafił.
 * @param {object[]} skrypty  skrypty obrońcy (skryptyAtutow)
 * @param {{reakcja: string, trafienie: boolean}} wynik
 * @returns {object[]}  wpisy skryptów (z `id` atutu)
 */
export const poUdanymParowaniu = (skrypty = [], { reakcja, trafienie }) =>
  reakcja === "parowanie" && !trafienie ? skrypty.filter(s => s.skrypt === "poUdanymParowaniu") : [];

/** Obrażenia Obuchowe przy pudle z Przytłaczającej Siły: połowa Siły, w górę. */
export const obrazeniaPrzytlaczajacejSily = sila => Math.ceil(Math.max(0, Number(sila) || 0) / 2);

/**
 * Wiersze okna ataku ze skryptów atutów, które zmieniają wynik ataku.
 * - Przytłaczająca Siła (atut postaci, każdy atak): `pudlo` = obrażenia Obuchowe przy chybieniu;
 * - Dwa Sztychy (atak z akcji atutu albo cechy bestii, `skrypt` zdolności; wiersz nosi nazwę akcji): obrażenia broni 0,
 *   zostają Przebicia (`zerujBron`: karta
 *   pomija też drugi typ obrażeń broni i premie do obrażeń broni, np. Oburącz);
 * - Rozpoznanie Gruntu (atak z akcji atutu): trafienie bez obrażeń, za to Celowanie +1.
 * @param {object[]} skrypty  skrypty postaci (skryptyAtutow)
 * @param {{skrypt?: string, nazwa?: string}|null} zdolnosc  zdolność, z której idzie atak
 * @param {{sila: number, obrazeniaBroni: number}} d
 */
export function wierszeWynikuAtaku(skrypty = [], zdolnosc = null, { sila = 0, obrazeniaBroni = 0, miotana = false } = {}) {
  const w = [];
  // Odrzucenie (Strzelec Wyborowy): gracz decyduje przed Atakiem, więc pozycja do zaznaczenia.
  const odrzucenie = skrypty.find(s => s.skrypt === "odrzucenie");
  if (odrzucenie) w.push({ etykieta: odrzucenie.zrodlo, wartosc: 0, atut: true, aktywne: false, odrzucenie: true });
  // Skrzydła (Droga Sokół): przy broni miotanej liczba dodatkowych broni, 2 kości kary za każdą.
  const skrzydla = miotana && skrypty.find(s => s.skrypt === "skrzydla");
  if (skrzydla) w.push({ etykieta: skrzydla.zrodlo, wartosc: 0, atut: true, skrzydla: true,
    liczba: { co: "EL.Atut.skrypty.skrzydlaLiczba", coIle: 1, ile: 0, baza: { wartosc: KARA_SKRZYDEL } } });
  const ps = skrypty.find(s => s.skrypt === "przytlaczajacaSila");
  if (ps && obrazeniaPrzytlaczajacejSily(sila)) w.push({ etykieta: ps.zrodlo, wartosc: 0, atut: true, pudlo: obrazeniaPrzytlaczajacejSily(sila) });
  // Jedno Kłucie (Droga Czapla): bez obrażeń broni, a Przebicia podwójnie, gdy atak omija cały Pancerz (karty.mjs).
  if (zdolnosc?.skrypt === "jednoKlucie") w.push({ etykieta: zdolnosc.nazwa || "EL.Atut.skrypty.jednoKlucie", wartosc: 0, atut: true,
    premiaBroni: -(Number(obrazeniaBroni) || 0), zerujBron: true, podwojnePrzebicia: true });
  if (zdolnosc?.skrypt === "dwaSztychy") {
    // Podpis: nazwa akcji (Dwa Sztychy, Wczepienie bestii); bez niej ogólny „Obrażenia z Przebić”.
    w.push({ etykieta: zdolnosc.nazwa || "EL.Atut.skrypty.obrazeniaZPrzebic", wartosc: 0, atut: true, premiaBroni: -(Number(obrazeniaBroni) || 0), zerujBron: true });
  }
  // Zamaszysty Atak (Niedźwiedzia Łapa): 2 obrażenia mniej; Macki: kara 2 kości. Zamaszysty Atak bestii
  // (`zamaszystyAtakBestii`) zmienia tylko liczbę celów (rules/atuty.mjs → limitCelowAtaku), więc wiersza nie ma.
  if (zdolnosc?.skrypt === "zamaszystyAtak") w.push({ etykieta: "EL.Atut.skrypty.zamaszystyAtakWiersz", wartosc: 0, atut: true, premiaObrazen: -2 });
  if (zdolnosc?.skrypt === "macki") w.push({ etykieta: "EL.Atut.skrypty.mackiWiersz", wartosc: -2, atut: true });
  // Rozpoznanie Gruntu: bez obrażeń broni (jak Pochodnia), Przebicia zadają obrażenia; trafienie daje też Celowanie +1.
  if (zdolnosc?.skrypt === "rozpoznanieGruntu") w.push({ etykieta: "EL.Atut.skrypty.rozpoznanieGruntuWiersz", wartosc: 0, atut: true,
    premiaBroni: -(Number(obrazeniaBroni) || 0), zerujBron: true, celowaniePoTrafieniu: true });
  return w;
}

/** Kara w kościach za każdą dodatkową broń miotaną w jednym Ataku (Skrzydła). */
export const KARA_SKRZYDEL = -2;

/**
 * Obrażenia, które obrońca zadaje atakującemu po obronie (zapisywane w migawce obrony na karcie ataku):
 * Walnięcie Tarczą (Parowanie obrońcy, z Potężnym Walnięciem +1 za każde 2 Przebicia w teście Parowania) i Żółwia
 * Przewaga (Przebicia w teście Obrony).
 * @param {object[]} skrypty  skrypty obrońcy (skryptyAtutow)
 * @param {{parowanie?: number}} d  Parowanie obrońcy w chwili obrony
 * @returns {{skrypt: string, zrodlo: string, bazowe?: number, zaPrzebicia?: number, zrodloPrzebic?: string}[]}
 */
export function kontraObroncy(skrypty = [], { parowanie = 0 } = {}) {
  const k = [];
  const walniecie = skrypty.find(s => s.skrypt === "walniecieTarcza");
  const potezne = skrypty.find(s => s.skrypt === "potezneWalniecie");
  if (walniecie) k.push({ skrypt: walniecie.skrypt, zrodlo: walniecie.zrodlo, bazowe: Math.max(0, Number(parowanie) || 0),
    ...(potezne ? { zaPrzebicia: 2, zrodloPrzebic: potezne.zrodlo } : {}) });
  const zolw = skrypty.find(s => s.skrypt === "zolwiaPrzewaga");
  if (zolw) k.push({ skrypt: zolw.skrypt, zrodlo: zolw.zrodlo });
  return k;
}

/**
 * Obrażenia dla atakującego z obrony, po której atak chybił (kontraObroncy). Przebicia obrońcy: sukcesy obrony ponad
 * sukcesy ataku. Bez Pancerza i Odporności atakującego (odejmuje je przycisk na karcie).
 * @param {object[]} kontra  kontraObroncy z migawki obrony
 * @param {{reakcja: string, sukcesyAtaku: number, sukcesyObrony: number, trafienie: boolean}} d
 * @returns {{zrodlo: string, typ: string, bazowe: number}[]}
 */
export function obrazeniaKontry(kontra = [], { reakcja, sukcesyAtaku = 0, sukcesyObrony = 0, trafienie = false }) {
  if (trafienie || !reakcja || reakcja === "brak") return [];
  const przebicia = Math.max(0, (Number(sukcesyObrony) || 0) - (Number(sukcesyAtaku) || 0));
  return kontra.flatMap(k => {
    if (k.skrypt === "walniecieTarcza") {
      if (reakcja !== "parowanie") return [];
      const dodatek = k.zaPrzebicia ? Math.floor(przebicia / k.zaPrzebicia) : 0;
      const bazowe = (Number(k.bazowe) || 0) + dodatek;
      return bazowe > 0 ? [{ zrodlo: dodatek ? `${k.zrodlo}, ${k.zrodloPrzebic}` : k.zrodlo, typ: "obuchowe", bazowe }] : [];
    }
    if (k.skrypt === "zolwiaPrzewaga") return przebicia > 0 ? [{ zrodlo: k.zrodlo, typ: "fizyczne", bazowe: przebicia }] : [];
    return [];
  });
}

/** Przekierowanie (Awanturnik): nazwa zdolności obrońcy, gdy po jego Uniku atak chybił; inaczej "". */
export const przekierowanieObroncy = (skrypty = []) => skrypty.find(s => s.skrypt === "przekierowanie")?.zrodlo ?? "";

/** Atak bez Celowania (Rozpoznanie Gruntu): nie dostaje premii z Celowania i go nie zużywa. */
export const atakBezCelowania = zdolnosc => zdolnosc?.skrypt === "rozpoznanieGruntu";

/**
 * Wiersze okna ataku z Tysiąca Cięć (`tysiacCiec`, atak z ramki atutu): Intuicja do puli, podstawowe obrażenia broni
 * spadają do 0, a każde wcześniejsze trafienie tego celu Tysiącem Cięć w tej walce daje +1 obrażeń.
 * @param {{zrodlo: string, intuicja: number, obrazeniaBroni: number, trafienia: number}} d
 */
export function wierszeTysiacaCiec({ zrodlo, intuicja, obrazeniaBroni, trafienia }) {
  return [
    { etykieta: "EL.Atrybut.intuicja", wartosc: Number(intuicja) || 0, atut: true, opis: zrodlo },
    { etykieta: "EL.Atut.skrypty.tysiacCiecObrazenia", wartosc: 0, atut: true, tysiacCiec: true,
      premiaBroni: -(Number(obrazeniaBroni) || 0), premiaObrazen: Number(trafienia) || 0, zerujBron: true }
  ];
}

/**
 * Preparaty nałożone atutem: aktywne efekty czasowe postaci z polem `preparat` znanego skryptu (PREPARATY_ATUTOW).
 * @param {{id?: string, type: string, system: {aktywna?: boolean, preparat?: object}}[]} items  przedmioty postaci
 * @returns {{skrypt: string, zrodlo: string, nazwa: string, opis: string, receptura: string, efekt: string}[]}
 */
export function preparatyPostaci(items = []) {
  return items.filter(i => i.type === "efekt" && i.system?.aktywna !== false && PREPARATY_ATUTOW[i.system?.preparat?.skrypt])
    .map(i => ({ ...i.system.preparat, efekt: i.id ?? "" }));
}

/**
 * Wiersze okna ataku z preparatów postaci, które działają przy jej ataku (`przyAtaku`: każdy albo tylko wręcz).
 * Wiersz jest zaznaczony: preparat już trwa, gracz odznacza go np. przy ataku inną bronią.
 * @param {object[]} preparaty  preparatyPostaci
 * @param {{wrecz?: boolean}} atak
 */
export function wierszePreparatow(preparaty = [], { wrecz = false } = {}) {
  return preparaty.filter(p => {
    const k = PREPARATY_ATUTOW[p.skrypt]?.przyAtaku;
    return k === "kazdy" || (k === "wrecz" && wrecz);
  }).map(p => ({
    etykieta: p.nazwa, wartosc: 0, atut: true,
    preparat: { nazwa: p.nazwa, opis: p.opis, zrodlo: p.zrodlo, receptura: p.receptura, zawsze: !!PREPARATY_ATUTOW[p.skrypt].zawsze }
  }));
}

/**
 * Preparaty z ataku, które działają na ten cel: po obronie, na trafionym, a z `zawsze` na każdym celu ataku.
 * @param {{preparaty?: object[]}} efekty  efekty ataku z karty
 * @param {{trafienie?: boolean}|null} wynik  wynik celu (wynikCelu); null = cel jeszcze się nie bronił
 */
export const preparatyCelu = (efekty = {}, wynik = null) =>
  wynik ? (efekty?.preparaty ?? []).filter(p => p.zawsze || wynik.trafienie) : [];

/**
 * Preparaty obrońcy, które działają na atakującego (`gdyAtakowany`): przy każdym ataku albo tylko przy trafieniu.
 * `warunek`: klucz tekstu z dodatkowym warunkiem (Ropucha: tylko ugryzienie).
 * @param {object[]} preparaty  preparatyPostaci obrońcy
 * @param {{trafienie?: boolean, tylkoZalezne?: boolean}} wynik  `tylkoZalezne`: bez preparatów działających przy każdym ataku
 */
export function preparatyObroncy(preparaty = [], { trafienie = false, tylkoZalezne = false } = {}) {
  return preparaty.filter(p => {
    const k = PREPARATY_ATUTOW[p.skrypt]?.gdyAtakowany;
    return (k === "kazdy" && !tylkoZalezne) || (k === "trafienie" && trafienie);
  }).map(p => ({ ...p, warunek: PREPARATY_ATUTOW[p.skrypt].warunek ?? "" }));
}

/** Czy któryś preparat chroni przed obrażeniami z Podpalenia (Salamandra). */
export const bezObrazenPodpalenia = (preparaty = []) => preparaty.some(p => PREPARATY_ATUTOW[p.skrypt]?.bezPodpalenia);
