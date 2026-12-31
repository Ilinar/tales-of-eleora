/**
 * Skrypty atutów (pole `skrypt`, config.SKRYPTY_ATUTOW): działania jednorazowe albo zbyt rozbudowane na efekty.
 * Tu tylko obliczenia, bez globali Foundry; wywołania są w walka/atak.mjs.
 */
import { PREPARATY_ATUTOW, SKRYPTY_ATUTOW } from "../config.mjs";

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
 * Atuty obrońcy do nałożenia na atakującego po obronie: `poUdanymParowaniu` (Wybicie) tylko gdy obrońca parował, a atak
 * go nie trafił; `poChybieniu` (Wyczucie Momentu) przy każdym ataku, który obrońcę chybił.
 * @param {object[]} skrypty  skrypty obrońcy (skryptyAtutow)
 * @param {{reakcja: string, trafienie: boolean}} wynik
 * @returns {object[]}  wpisy skryptów (z `id` atutu)
 */
export const poUdanymParowaniu = (skrypty = [], { reakcja, trafienie }) => trafienie ? []
  : skrypty.filter(s => (s.skrypt === "poUdanymParowaniu" && reakcja === "parowanie") || s.skrypt === "poChybieniu");

/**
 * Skrypty atakującego, których efekt nakładany (pole `czasowy` cechy albo zdolności) trafia na kartę każdego jego
 * ataku jako przycisk „Nałóż” na trafionego: `nalozPoZranieniu` (trafienie zadało co najmniej 1 Obrażenie Fizyczne,
 * `fizyczne`), `nalozPoTrafieniuPreparatem` (tylko rzut preparatem), `nalozNaOznaczonym` (trafiony jest Oznaczony
 * przez atakującego, `oznaczony`; Wybicie z rytmu).
 * @param {object[]} skrypty
 * @param {{rzut?: boolean}} [o]  atak to rzut preparatem
 * @returns {{skrypt: string, zrodlo: string, id: string, fizyczne?: boolean, oznaczony?: boolean}[]}
 */
export const nakladaniePoTrafieniu = (skrypty = [], { rzut = false } = {}) => skrypty
  .filter(s => s.skrypt === "nalozPoZranieniu" || s.skrypt === "nalozNaOznaczonym" || (s.skrypt === "nalozPoTrafieniuPreparatem" && rzut))
  .map(s => (s.skrypt === "nalozPoZranieniu" ? { ...s, fizyczne: true } : s.skrypt === "nalozNaOznaczonym" ? { ...s, oznaczony: true } : s));

/** Obrażenia Obuchowe przy pudle z Przytłaczającej Siły: połowa Siły, w górę. */
export const obrazeniaPrzytlaczajacejSily = sila => Math.ceil(Math.max(0, Number(sila) || 0) / 2);

/**
 * Broń rzucana razem z inną (Skrzydła), w kształcie dla karty ataku: jej podstawowe obrażenia i Przebicie Pancerza.
 * `sztuki`: ile sztuk ma wpis (pole Amunicja), 0: jedna broń.
 * @param {object} b  dane broni (walka/atak.mjs → daneBroni)
 */
export const daneKolejnejBroni = (b, sztuki = 0) => ({ id: b.id ?? "", nazwa: b.nazwa, obrazenia: b.obrazenia, typ: b.typ, drugiTyp: b.drugiTyp ?? "",
  drugieObrazenia: b.drugieObrazenia ?? 0, penetracja: b.penetracja ?? 0, nadwyzka: b.nadwyzka ?? 0, sztuki: Math.max(0, Number(sztuki) || 0) });

/** Zaznaczone pozycje Skrzydeł: bronie rzucone razem z główną i liczba sztuk każdej (`ile`). */
export const kolejneBronie = (wiersze = []) => wiersze.filter(w => w.kolejna && w.aktywne !== false)
  .map(w => { const { sztuki, ...b } = w.kolejna; return { ...b, ile: w.liczba ? w.liczba.ile : 1 }; }).filter(b => b.ile > 0);

/**
 * Wiersze okna ataku ze skryptów atutów, które zmieniają wynik ataku.
 * - Przytłaczająca Siła (atut postaci, każdy atak): `pudlo` = obrażenia Obuchowe przy chybieniu;
 * - Dwa Sztychy (atak z akcji atutu albo cechy bestii, `skrypt` zdolności; wiersz nosi nazwę akcji): obrażenia broni 0,
 *   zostają Przebicia (`zerujBron`: karta
 *   pomija też drugi typ obrażeń broni i premie do obrażeń broni, np. Oburącz);
 * - Rozpoznanie Gruntu (atak z akcji atutu): trafienie bez obrażeń, za to Celowanie +1;
 * - Żabi Skok (atak z akcji zdolności): Odrzucenie zaznaczone, a metry z Przebić są dla atakującego (`odrzucenieWlasne`).
 * @param {object[]} skrypty  skrypty postaci (skryptyAtutow)
 * @param {{skrypt?: string, nazwa?: string}|null} zdolnosc  zdolność, z której idzie atak
 * - Rogi (Droga Baran): w ataku bez broni pozycja do zaznaczenia, która zastępuje obrażenia broni podwojoną Siłą
 *   (`premiaBroni`: różnica; tylko z Szarży: zaznaczona sama, gdy `poSzarzy`, rules/polozenie.mjs).
 * @param {{sila: number, obrazeniaBroni: number, rzucane?: {atakujaca: object, kolejne: object[]}|null, bezBroni?: boolean, poSzarzy?: boolean}} d
 *   `rzucane`: tylko przy rzucie bronią miotaną, dane broni z daneKolejnejBroni
 */
export function wierszeWynikuAtaku(skrypty = [], zdolnosc = null, { sila = 0, obrazeniaBroni = 0, rzucane = null, bezBroni = false, poSzarzy = false } = {}) {
  const w = [];
  const rogi = bezBroni && skrypty.find(s => s.skrypt === "rogi");
  if (rogi) w.push({ etykieta: rogi.zrodlo, wartosc: 0, atut: true, aktywne: !!poSzarzy, rogi: true,
    premiaBroni: obrazeniaRogow(sila) - (Number(obrazeniaBroni) || 0) });
  // Odrzucenie (Strzelec Wyborowy): gracz decyduje przed Atakiem, więc pozycja do zaznaczenia.
  const odrzucenie = skrypty.find(s => s.skrypt === "odrzucenie");
  if (odrzucenie) w.push({ etykieta: odrzucenie.zrodlo, wartosc: 0, atut: true, aktywne: false, odrzucenie: true });
  // Żabi Skok (Droga Żaba): atak z akcji zdolności, Odrzucenie zaznaczone od razu; Przebicia przesuwają atakującego.
  if (zdolnosc?.skrypt === "zabiSkok") w.push({ etykieta: zdolnosc.nazwa || "EL.Atut.skrypty.zabiSkok", wartosc: 0, atut: true,
    aktywne: true, odrzucenie: true, odrzucenieWlasne: true });
  // Skrzydła (Droga Sokół), tylko przy rzucie: pozycja na każdą inną broń miotaną w ręku, 2 kości kary za każdą rzuconą.
  // Broń z kilkoma sztukami w jednym wpisie (Amunicja), także ta, którą idzie atak, ma liczbę rzuconych sztuk.
  const skrzydla = rzucane && skrypty.find(s => s.skrypt === "skrzydla");
  if (skrzydla) {
    const liczba = (ile, maks) => ({ liczba: { co: "EL.Atut.skrypty.skrzydlaLiczba", coIle: 1, ile, maks, baza: { wartosc: KARA_SKRZYDEL } } });
    const { atakujaca, kolejne = [] } = rzucane;
    if (atakujaca?.sztuki > 1) w.push({ etykieta: skrzydla.zrodlo, wartosc: 0, atut: true, skrzydla: true, kolejna: atakujaca, ...liczba(0, atakujaca.sztuki - 1) });
    for (const b of kolejne) w.push({ etykieta: b.nazwa, wartosc: KARA_SKRZYDEL, atut: true, aktywne: false, skrzydla: true, kolejna: b, zrodlo: skrzydla.zrodlo,
      ...(b.sztuki > 0 ? liczba(1, b.sztuki) : {}) });
  }
  const ps = skrypty.find(s => s.skrypt === "przytlaczajacaSila");
  if (ps && obrazeniaPrzytlaczajacejSily(sila)) w.push({ etykieta: ps.zrodlo, wartosc: 0, atut: true, pudlo: obrazeniaPrzytlaczajacejSily(sila) });
  // Jedno Kłucie (Droga Czapla): bez obrażeń broni, a Przebicia podwójnie, gdy atak omija cały Pancerz (karty.mjs).
  if (zdolnosc?.skrypt === "jednoKlucie") w.push({ etykieta: zdolnosc.nazwa || "EL.Atut.skrypty.jednoKlucie", wartosc: 0, atut: true,
    premiaBroni: -(Number(obrazeniaBroni) || 0), zerujBron: true, podwojnePrzebicia: true });
  if (zdolnosc?.skrypt === "dwaSztychy") {
    // Podpis: nazwa akcji (Dwa Sztychy, Wczepienie bestii); bez niej ogólny „Obrażenia z Przebić”.
    // Walnięcie Kolbą: obrażenia Ogłuszające (w systemie typ Obuchowe), dopóki pozycja jest zaznaczona.
    const kolba = String(zdolnosc.nazwa ?? "").trim().toLocaleLowerCase("pl") === "walnięcie kolbą";
    w.push({ etykieta: zdolnosc.nazwa || "EL.Atut.skrypty.obrazeniaZPrzebic", wartosc: 0, atut: true, premiaBroni: -(Number(obrazeniaBroni) || 0), zerujBron: true,
      ...(kolba ? { efekt: "typObrazen", typ: "obuchowe" } : {}) });
  }
  // Zamaszysty Atak (Niedźwiedzia Łapa): 2 obrażenia mniej; Macki: kara 2 kości. Zamaszysty Atak bestii
  // (`zamaszystyAtakBestii`) zmienia tylko liczbę celów (rules/atuty.mjs → limitCelowAtaku), więc wiersza nie ma.
  if (zdolnosc?.skrypt === "zamaszystyAtak") w.push({ etykieta: "EL.Atut.skrypty.zamaszystyAtakWiersz", wartosc: 0, atut: true, premiaObrazen: -2 });
  if (zdolnosc?.skrypt === "macki") w.push({ etykieta: "EL.Atut.skrypty.mackiWiersz", wartosc: -2, atut: true });
  // Rozpoznanie Gruntu: bez obrażeń broni (jak Pochodnia), Przebicia zadają obrażenia; trafienie daje też Celowanie +1.
  if (zdolnosc?.skrypt === "rozpoznanieGruntu") w.push({ etykieta: "EL.Atut.skrypty.rozpoznanieGruntuWiersz", wartosc: 0, atut: true,
    premiaBroni: -(Number(obrazeniaBroni) || 0), zerujBron: true, celowaniePoTrafieniu: true });
  // Z Bara! (Zbir): atak jako Brudna Sztuczka – Odepchnięcie: Przebicia to metry, a obrażenia broni zostają. Zaznaczone
  // od razu; odznaczone dają zwykłe obrażenia. Pozostałe Brudne Sztuczki: rules/reakcje-bojowe.mjs → wierszeBrudnychSztuczek.
  if (zdolnosc?.skrypt === "zBara") w.push({ etykieta: zdolnosc.nazwa || "EL.Atut.skrypty.zBara", wartosc: 0, atut: true, aktywne: true,
    odrzucenie: true });
  return w;
}

/** Obrażenia Rogów (Droga Baran): podwojona Siła. */
export const obrazeniaRogow = sila => 2 * Math.max(0, Number(sila) || 0);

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
    preparat: { nazwa: p.nazwa, opis: p.opis, zrodlo: p.zrodlo, receptura: p.receptura, zawsze: !!PREPARATY_ATUTOW[p.skrypt].zawsze,
      // `uzycia`: limit ataków z tym preparatem (Podpalona Broń), liczony w efekcie `efekt` (walka/atak.mjs).
      efekt: p.efekt ?? "", uzycia: PREPARATY_ATUTOW[p.skrypt].uzycia ?? 0 }
  }));
}

/**
 * Preparat po ataku z jego pozycją: ile ataków już było i czy to ostatni (`limit` z PREPARATY_ATUTOW[].uzycia; 0 = bez limitu).
 * @param {number} bylo  ataki zapisane w efekcie przed tym
 * @param {number} limit
 * @returns {{uzycia: number, koniec: boolean}}
 */
export function poUzyciuPreparatu(bylo, limit) {
  const uzycia = Math.max(0, Math.floor(Number(bylo) || 0)) + 1;
  return { uzycia, koniec: limit > 0 && uzycia >= limit };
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

/* ---------- Premie dla sojuszników i kary dla przeciwnika ---------- */

/**
 * Nowy koniec efektu nakładanego zdolności o nazwie `nazwa` ze skryptu postaci (pole `koniec` w SKRYPTY_ATUTOW),
 * np. Mistrzowska Obrona: efekt „Obrony” trwa do początku następnej tury używającego. null: bez zmiany.
 * @param {object[]} skrypty  skrypty postaci (skryptyAtutow)
 */
export function koniecZeSkryptow(skrypty = [], nazwa = "") {
  const s = skrypty.find(x => SKRYPTY_ATUTOW[x.skrypt]?.koniec && SKRYPTY_ATUTOW[x.skrypt].zdolnosc === nazwa);
  return s ? SKRYPTY_ATUTOW[s.skrypt].koniec : null;
}

/** Bezpieczne Rozbicie: wpis skryptu, gdy zdolność o tej nazwie dodaje też Zasłonę do Obrony; inaczej null. */
export const zaslonaPrzyZdolnosci = (skrypty = [], nazwa = "") =>
  skrypty.find(s => s.skrypt === "bezpieczneRozbicie" && SKRYPTY_ATUTOW.bezpieczneRozbicie.zdolnosc === nazwa) ?? null;

/** Zdolności z efektem nakładanym po Zasłonie (Bezpieczeństwo, Osłanianie): wpisy skryptów z `id` zdolności. */
export const poZaslonie = (skrypty = []) => skrypty.filter(s => s.skrypt === "poZaslonie");

/** Wpis skryptu o tej nazwie (pierwszy) albo null. */
const znajdz = (skrypty, skrypt) => (skrypty ?? []).find(s => s.skrypt === skrypt) ?? null;

/**
 * Celowanie od innych postaci na pierwszym celu ataku:
 * - Wspólny Cel Zwiadowcy (`wspolneOznaczenie`): ktoś inny Oznaczył ten cel, a atakujący nie ma na nim Celowania,
 *   więc liczy się 1 Celowanie (jedna pozycja, choćby Oznaczyło go kilku);
 * - Wspólny Cel Sokolnika (`celowanieTowarzysza`, u właściciela towarzysza): Celowanie właściciela na celu, którego atak
 *   towarzysza nie zużywa.
 * @param {{nazwa: string, skrypty: object[], wpis: {poziom?: number, oznaczenie?: boolean}|null, wlasciciel?: boolean}[]} inni
 *   postacie z wpisem Celowania na tym celu; `wlasciciel`: to właściciel atakującego towarzysza
 * @param {{wlasne?: number, limit?: number}} o  `wlasne`: Celowanie atakującego na celu, `limit`: jego limit Celowania
 * @returns {{zrodlo: string, kto: string, poziom: number}[]}
 */
export function celowanieOdInnych(inni = [], { wlasne = 0, limit = 3 } = {}) {
  const wynik = [];
  const wolne = Math.max(0, limit - Math.max(0, wlasne));
  for (const p of inni.filter(x => x.wlasciciel)) {
    const s = znajdz(p.skrypty, "celowanieTowarzysza");
    const poziom = Math.min(wolne, Math.max(0, p.wpis?.poziom ?? 0));
    if (s && poziom > 0) wynik.push({ zrodlo: s.zrodlo, kto: p.nazwa, poziom });
  }
  if (!(wlasne > 0) && !wynik.length && wolne > 0) {
    const p = inni.find(x => x.wpis?.oznaczenie && znajdz(x.skrypty, "wspolneOznaczenie"));
    if (p) wynik.push({ zrodlo: znajdz(p.skrypty, "wspolneOznaczenie").zrodlo, kto: p.nazwa, poziom: 1 });
  }
  return wynik;
}

/** Kości Parowania za każdy poziom Celowania obrońcy na atakującym (Pojedynek). */
export const PREMIA_POJEDYNKU = 2;

/**
 * Wiersze okna obrony zależne od atakującego:
 * - Pojedynek (skrypt obrońcy): przy Parowaniu +2 kości za każdy poziom Celowania obrońcy na atakującym;
 * - Niewyczuwalna obecność (skrypt atakującego): kara równa Intuicji obrońcy, zaznaczona, gdy obrońca jest Zaskoczony.
 * @param {{skryptyObroncy?: object[], skryptyAtakujacego?: object[], reakcja: string, celowanie?: number,
 *   intuicja?: number, zaskoczony?: boolean, atakujacy?: string}} d  `celowanie`: poziom Celowania obrońcy na atakującym
 *   (już z limitem), `intuicja`: pula Intuicji obrońcy, `atakujacy`: imię atakującego
 */
export function wierszeObronyPrzeciw({ skryptyObroncy = [], skryptyAtakujacego = [], reakcja, celowanie = 0, intuicja = 0, zaskoczony = false, atakujacy = "" }) {
  const w = [];
  const pojedynek = znajdz(skryptyObroncy, "pojedynek");
  if (pojedynek && reakcja === "parowanie" && celowanie > 0) {
    w.push({ etykieta: pojedynek.zrodlo, wartosc: PREMIA_POJEDYNKU * celowanie, atut: true, pojedynek: celowanie });
  }
  const niewyczuwalna = znajdz(skryptyAtakujacego, "niewyczuwalnaObecnosc");
  const kara = Math.max(0, Number(intuicja) || 0);
  if (niewyczuwalna && kara) {
    w.push({ etykieta: atakujacy ? `${niewyczuwalna.zrodlo} (${atakujacy})` : niewyczuwalna.zrodlo, wartosc: -kara, atut: true,
      aktywne: !!zaskoczony, bezIntuicji: true });
  }
  return w;
}

/**
 * Skrypty po stronie obrońcy, które dają Atak Okazyjny na atakującego. Zapis w migawce obrony; `kto`: uuid postaci,
 * która atakuje (bez pola: każdy, kto stoi obok).
 * - Kontratak (obrońca albo właściciel obrońcy-towarzysza): każdy;
 * - Trening Towarzysza (właściciel obrońcy-towarzysza): każdy, gdy Atak Okazyjny chybi;
 * - Riposta (obrońca): sam obrońca, gdy jego Unik się powiedzie (sprawdza atakiOkazyjne);
 * - Odpowiedź (obrońca z użytą Zasłoną, `zaslona`): sam obrońca;
 * - Karcenie (właściciel obrońcy-towarzysza, na którym działa jego Komenda Broń się, `bronSie`): ten właściciel.
 * @param {object[]} skryptyObroncy
 * @param {object[][]} skryptyWlascicieli  skrypty właścicieli, gdy obrońca jest Zwierzęcym Towarzyszem
 * @param {{obronca?: string, wlasciciele?: string[], zaslona?: boolean, bronSie?: string[]}} [o]  `wlasciciele`: uuid
 *   właścicieli w kolejności `skryptyWlascicieli`; `bronSie`: uuid właścicieli z Komendą Broń się na obrońcy
 * @returns {{skrypt: string, zrodlo: string, kto?: string}[]}
 */
export function okazjeObroncy(skryptyObroncy = [], skryptyWlascicieli = [], { obronca = "", wlasciciele = [], zaslona = false, bronSie = [] } = {}) {
  const wynik = [];
  const dodaj = (s, kto = "") => {
    if (s && !wynik.some(x => x.skrypt === s.skrypt && (x.kto ?? "") === kto)) wynik.push({ skrypt: s.skrypt, zrodlo: s.zrodlo, ...(kto ? { kto } : {}) });
  };
  dodaj(znajdz(skryptyObroncy, "kontratak"));
  if (obronca) {
    dodaj(znajdz(skryptyObroncy, "riposta"), obronca);
    if (zaslona) dodaj(znajdz(skryptyObroncy, "odpowiedz"), obronca);
    dodaj(znajdz(skryptyObroncy, "drwina"), obronca);
    dodaj(znajdz(skryptyObroncy, "okazjaPoChybieniu"), obronca);
  }
  skryptyWlascicieli.forEach((skrypty, i) => {
    dodaj(znajdz(skrypty, "kontratak"));
    dodaj(znajdz(skrypty, "treningTowarzysza"));
    const wl = wlasciciele[i];
    if (wl && bronSie.includes(wl)) dodaj(znajdz(skrypty, "karcenie"), wl);
    if (wl && bronSie.includes(wl)) dodaj(znajdz(skrypty, "okazjaTresera"), wl);
  });
  return wynik;
}

/** Finta (Fechmistrz): Atak Okazyjny po chybieniu celu, na którym atakujący miał przed atakiem co najmniej tyle Celowania. */
export const PROG_FINTY = 2;

/**
 * Skrypty po stronie atakującego, które dają Atak Okazyjny z karty ataku (zapis w efektach ataku: `okazjeAtakujacego`).
 * `kto`: uuid postaci, która atakuje.
 * - Wściekły Atak (Berserker): po akcji Ataku, na ten sam cel;
 * - Finta (Fechmistrz): chybienie celu z co najmniej PROG_FINTY Celowania sprzed ataku (pole celu `celowaniePrzed`);
 * - Mistrz Wojny (Wojownik): trafienie akcją Ataku, na dowolnego wskazanego przeciwnika;
 * - Przygotowany Atak (Psubrat): trafienie Zwierzęcego Towarzysza po Przygotowaniu właściciela w tej turze, właściciel
 *   atakuje trafionego.
 * Akcja Ataku to atak, który kosztuje Akcję i nie jest Atakiem Okazyjnym (także z ramki zdolności).
 * @param {object[]} skrypty  skrypty atakującego
 * @param {{aktor?: string, akcjaAtaku?: boolean, wlasciciele?: {uuid: string, skrypty: object[], przygotowanie: boolean}[]}} [o]
 * @returns {{skrypt: string, zrodlo: string, kto: string}[]}
 */
export function okazjeAtakujacego(skrypty = [], { aktor = "", akcjaAtaku = false, wlasciciele = [], skryptZdolnosci = "", przygotowanie = false } = {}) {
  const wynik = [];
  const dodaj = (s, kto, reszta = {}) => { if (s && kto) wynik.push({ skrypt: s.skrypt, zrodlo: s.zrodlo, kto, ...reszta }); };
  if (akcjaAtaku) dodaj(znajdz(skrypty, "wscieklyAtak"), aktor);
  dodaj(znajdz(skrypty, "finta"), aktor);
  if (akcjaAtaku) dodaj(znajdz(skrypty, "mistrzWojny"), aktor);
  for (const wl of wlasciciele) if (wl.przygotowanie) dodaj(znajdz(wl.skrypty, "przygotowanyAtak"), wl.uuid);
  // Pozycje listy akcji z karty ataku (POZYCJE_Z_KARTY): Żabie Wycofanie tylko po Żabim Skoku, Natarcie po
  // Przygotowaniu w tej turze także przy chybieniu (Przygotowane Natarcie).
  if (skryptZdolnosci === "zabiSkok") dodaj(znajdz(skrypty, "zabieWycofanie"), aktor);
  dodaj(znajdz(skrypty, "wyzwanie"), aktor);
  const natarcie = znajdz(skrypty, "natarcie");
  const przygotowane = przygotowanie ? znajdz(skrypty, "przygotowaneNatarcie") : null;
  if (przygotowane) dodaj(przygotowane, aktor);
  else dodaj(natarcie, aktor);
  // Litania Nieudolnych (efekt na atakującym): chybienie prowokuje Atak Okazyjny przeciwnika.
  const nieudolny = znajdz(skrypty, "chybienieProwokuje");
  if (nieudolny) wynik.push({ skrypt: nieudolny.skrypt, zrodlo: nieudolny.zrodlo, kto: "" });
  return wynik;
}

/**
 * Skrypty, których przycisk na karcie ataku uruchamia pozycję z listy akcji postaci `kto` (nazwa pozycji), a nie
 * zwykły Atak Okazyjny. Bez wpisu nazwą pozycji jest nazwa zdolności ze skryptem (`zrodlo`).
 */
export const POZYCJE_Z_KARTY = { zabieWycofanie: "Oplucie", wyzwanie: "", drwina: "", natarcie: "Natarcie", przygotowaneNatarcie: "Natarcie", okazjaTresera: "Okazja!" };

/** Nazwa pozycji listy akcji dla przycisku skryptu (POZYCJE_Z_KARTY); null przy zwykłym Ataku Okazyjnym. */
export const pozycjaZKarty = o => (o.skrypt in POZYCJE_Z_KARTY ? POZYCJE_Z_KARTY[o.skrypt] || o.zrodlo : null);

/** Dobijający strzał (Zwiadowca): trafiony przeciwnik stoi najwyżej tyle metrów od postaci. */
export const DOBIJAJACY_STRZAL_METRY = 10;

/** Skrypty postaci spoza ataku, które dają Atak Okazyjny z karty ataku (okazjeZeSceny). */
export const SKRYPTY_OKAZJI_ZE_SCENY = ["zawiazanieWalka", "odpowiedzStrzalem", "dobijajacyStrzal", "szansa", "karniak", "okazjaFlanki"];

/**
 * Czy postać ma przeładowaną broń: któraś założona broń dystansowa jest naładowana, a broń bez Przeładowania liczy się
 * jako gotowa. Bez broni dystansowej: nie.
 * @param {{przeladowanie?: number, naladowana?: boolean}[]} bronie  założone bronie dystansowe
 */
export const bronPrzeladowana = (bronie = []) => bronie.some(b => !(Number(b.przeladowanie) > 0) || !!b.naladowana);

/**
 * Ataki Okazyjne postaci, które nie biorą udziału w ataku (żetony na scenie), osobno dla każdego celu (pole celu
 * `okazjeZSceny`, czyta je atakiOkazyjne):
 * - Zawiązanie Walką (Obrońca, `zawiazanieWalka`): akcja Ataku, postać stoi obok atakującego (z mapy), ma użytą Zasłonę
 *   i nie jest celem tego ataku; Atak Okazyjny na atakującego;
 * - Odpowiedz strzałem! (Strzelec Wyborowy, `odpowiedzStrzalem`): każdy atak przeciwnika Oznaczonego przez postać, gdy
 *   ma przeładowaną broń, także gdy atakuje ją samą; na atakującego;
 * - Dobijający strzał (Zwiadowca, `dobijajacyStrzal`): cel stoi najwyżej DOBIJAJACY_STRZAL_METRY od postaci (z mapy),
 *   postać ma przeładowaną broń i nie jest tym celem; na trafionego (trafienie sprawdza atakiOkazyjne);
 * - Szansa (Wichrzyciel, `szansa`): atakuje sojusznik postaci (nastawienie żetonów), a cel nie jest jej sojusznikiem;
 *   na trafionego (trafienie sprawdza atakiOkazyjne);
 * - Karniak (Prowokator, `karniak`): na atakującym działa efekt Okrzyku postaci (`okrzykNaAtakujacym`), a atakujący nie
 *   jest jej sojusznikiem; na atakującego, gdy chybi (sprawdza atakiOkazyjne);
 * - Okazja (Rzezimieszek, `okazjaFlanki`): atakuje sojusznik postaci, a postać stoi z nim we flance wobec celu
 *   (`flankaZAtakujacym`, z mapy; przy flance stoi obok celu, więc ma go w zasięgu); na trafionego.
 * Zasięg broni dystansowej (`zasieg`, metry; null: bez liczby) sprawdza mapa: Odpowiedz strzałem! bez przycisku, gdy
 * atakujący stoi dalej (`metryDoAtakujacego`), Dobijający, gdy trafiony stoi dalej; bez mapy przycisk jest jak dotąd.
 * Zawiązanie i Dobijający dotyczą przeciwnika: sojusznik
 * atakującego (Zawiązanie) albo trafionego (Dobijający), czyli żeton o tym samym nastawieniu, przycisku nie daje.
 * @param {{kto: string, skrypty: object[], celem?: boolean[], obokAtakujacego?: boolean|null, zaslona?: boolean,
 *   oznaczylAtakujacego?: boolean, przeladowana?: boolean, metryDoCelow?: (number|null)[],
 *   sojusznikAtakujacego?: boolean, sojusznicyCelow?: boolean[], zasieg?: number|null, metryDoAtakujacego?: number|null,
 *   okrzykNaAtakujacym?: boolean, flankaZAtakujacym?: (boolean|null)[]}[]} postacie
 *   `celem`: czy postać to dany cel ataku; `metryDoCelow`: metry do każdego celu (null bez mapy)
 * @param {{akcjaAtaku?: boolean, ileCelow?: number}} [o]
 * @returns {{skrypt: string, zrodlo: string, kto: string}[][]}  lista dla każdego celu
 */
export function okazjeZeSceny(postacie = [], { akcjaAtaku = false, ileCelow = 0 } = {}) {
  const wynik = Array.from({ length: ileCelow }, () => []);
  for (const p of postacie) {
    if (!p.kto) continue;
    const dodaj = (i, s) => { if (s) wynik[i].push({ skrypt: s.skrypt, zrodlo: s.zrodlo, kto: p.kto }); };
    const celem = i => !!p.celem?.[i];
    const zawiazanie = akcjaAtaku && p.obokAtakujacego === true && p.zaslona && !(p.celem ?? []).some(Boolean) && !p.sojusznikAtakujacego
      ? znajdz(p.skrypty, "zawiazanieWalka") : null;
    const wZasiegu = m => m === null || m === undefined || !(Number(p.zasieg) > 0) || m <= Number(p.zasieg) + 1e-6;
    const odpowiedz = p.oznaczylAtakujacego && p.przeladowana && wZasiegu(p.metryDoAtakujacego) ? znajdz(p.skrypty, "odpowiedzStrzalem") : null;
    const dobijajacy = p.przeladowana ? znajdz(p.skrypty, "dobijajacyStrzal") : null;
    const szansa = p.sojusznikAtakujacego ? znajdz(p.skrypty, "szansa") : null;
    const karniak = p.okrzykNaAtakujacym && !p.sojusznikAtakujacego ? znajdz(p.skrypty, "karniak") : null;
    const okazjaFlanki = p.sojusznikAtakujacego ? znajdz(p.skrypty, "okazjaFlanki") : null;
    for (let i = 0; i < ileCelow; i++) {
      dodaj(i, zawiazanie);
      // Odpowiedz strzałem! także wtedy, gdy Oznaczony atakuje tę postać.
      dodaj(i, odpowiedz);
      const m = p.metryDoCelow?.[i];
      if (szansa && !celem(i) && !p.sojusznicyCelow?.[i]) dodaj(i, szansa);
      dodaj(i, karniak);
      if (okazjaFlanki && !celem(i) && p.flankaZAtakujacym?.[i] === true) dodaj(i, okazjaFlanki);
      if (dobijajacy && !celem(i) && !p.sojusznicyCelow?.[i] && m !== null && m !== undefined && m <= DOBIJAJACY_STRZAL_METRY && wZasiegu(m)) dodaj(i, dobijajacy);
    }
  }
  return wynik;
}

/**
 * Ataki Okazyjne po obronie (przyciski na karcie ataku). `przeciw`: na kogo („cel”, „atakujacy” albo „dowolny”:
 * przeciwnik wskazany klawiszem T); `kto`: uuid postaci, która atakuje (bez pola: każdy, kto stoi obok).
 * - Wystawienie (atakujący): Atak Okazyjny trafił, więc wszyscy wokół trafionego mogą go zaatakować;
 * - Kontratak (obrońca): każdy atak na członka Stada;
 * - Trening Towarzysza (obrońca): Atak Okazyjny chybił towarzysza;
 * - Riposta (obrońca): Unik się powiódł; Odpowiedź, Karcenie: zawsze (warunek sprawdza okazjeObroncy);
 * - Wściekły Atak: zawsze; Finta: chybienie celu z co najmniej PROG_FINTY Celowania; Mistrz Wojny, Przygotowany Atak:
 *   trafienie (okazjeAtakujacego);
 * - postacie spoza ataku (`zeSceny`, okazjeZeSceny): Zawiązanie Walką i Odpowiedz strzałem! zawsze na atakującego,
 *   Dobijający strzał, Szansa i Okazja (Rzezimieszek) po trafieniu na trafionego, Karniak po chybieniu na atakującego;
 * - pozycje listy akcji (`pozycja`, POZYCJE_Z_KARTY): Żabie Wycofanie (Oplucie) po Żabim Skoku i Przygotowane Natarcie
 *   zawsze, Wyzwanie i Natarcie po trafieniu na trafionego, Drwina i Okazja! (Treser, po Broń się) po chybieniu na
 *   atakującego;
 * - Litania Nieudolnych (`chybienieProwokuje` na atakującym): chybienie daje Atak Okazyjny każdemu obok; Litania Walki
 *   z Olbrzymami (`okazjaPoChybieniu` na obrońcy): chybienie daje obrońcy darmowy Atak Okazyjny (`darmowy`).
 * Kilka źródeł przeciw tej samej postaci dla tego samego atakującego daje jedną pozycję z nazwami po przecinku.
 * System nie sprawdza zasięgu (śledzi, nie blokuje).
 * @param {{okazyjny?: boolean, wystawienie?: string, okazjeAtakujacego?: object[]}} efekty  efekty ataku z karty
 * @param {{skrypt: string, zrodlo: string, kto?: string}[]} okazje  okazjeObroncy z migawki obrony
 * @param {boolean} trafienie
 * @param {{reakcja?: string, celowaniePrzed?: number, zeSceny?: object[]}} [o]  reakcja obrońcy, Celowanie atakującego
 *   na celu sprzed ataku i okazje postaci spoza ataku dla tego celu (okazjeZeSceny)
 * Wystawienie i Trening Towarzysza mają `obok`: atakuje postać, która stoi obok celu tej karty (trafionego albo
 * towarzysza); przycisk ostrzega, gdy według mapy nie stoi (czat/karty.mjs → atakOkazyjnyZKarty).
 * @returns {{przeciw: "cel"|"atakujacy"|"dowolny", zrodlo: string, kto?: string, obok?: boolean, pozycja?: string, darmowy?: boolean}[]}
 */
export function atakiOkazyjne(efekty = {}, okazje = [], trafienie = false, { reakcja = "", celowaniePrzed = 0, zeSceny = [] } = {}) {
  const zrodla = new Map();
  const dodaj = (przeciw, zrodlo, kto = "", obok = false, dodatki = {}) => {
    const k = `${przeciw}|${kto}|${obok}|${dodatki.pozycja ?? ""}|${dodatki.darmowy ?? ""}`;
    if (!zrodla.has(k)) zrodla.set(k, { przeciw, kto, obok, z: [], ...dodatki });
    zrodla.get(k).z.push(zrodlo);
  };
  // Pozycja listy akcji zamiast Ataku Okazyjnego (POZYCJE_Z_KARTY).
  const pozycja = o => ({ pozycja: pozycjaZKarty(o) });
  if (efekty.okazyjny && efekty.wystawienie && trafienie) dodaj("cel", efekty.wystawienie, "", true);
  for (const o of efekty.okazjeAtakujacego ?? []) {
    if (o.skrypt === "wscieklyAtak") dodaj("cel", o.zrodlo, o.kto);
    else if (o.skrypt === "finta" && !trafienie && celowaniePrzed >= PROG_FINTY) dodaj("cel", o.zrodlo, o.kto);
    else if (o.skrypt === "mistrzWojny" && trafienie) dodaj("dowolny", o.zrodlo, o.kto);
    else if (o.skrypt === "przygotowanyAtak" && trafienie) dodaj("cel", o.zrodlo, o.kto);
    else if (o.skrypt === "zabieWycofanie" || o.skrypt === "przygotowaneNatarcie") dodaj("cel", o.zrodlo, o.kto, false, pozycja(o));
    else if ((o.skrypt === "wyzwanie" || o.skrypt === "natarcie") && trafienie) dodaj("cel", o.zrodlo, o.kto, false, pozycja(o));
    else if (o.skrypt === "chybienieProwokuje" && !trafienie) dodaj("atakujacy", o.zrodlo);
  }
  for (const o of okazje ?? []) {
    if (o.skrypt === "kontratak") dodaj("atakujacy", o.zrodlo);
    else if (o.skrypt === "treningTowarzysza" && efekty.okazyjny && !trafienie) dodaj("atakujacy", o.zrodlo, "", true);
    else if (o.skrypt === "riposta" && reakcja === "unik" && !trafienie) dodaj("atakujacy", o.zrodlo, o.kto);
    else if (o.skrypt === "odpowiedz" || o.skrypt === "karcenie") dodaj("atakujacy", o.zrodlo, o.kto);
    else if ((o.skrypt === "drwina" || o.skrypt === "okazjaTresera") && !trafienie) dodaj("atakujacy", o.zrodlo, o.kto, false, pozycja(o));
    // Litania Walki z Olbrzymami: darmowy Atak Okazyjny dotkniętego na atakującego, który go chybił.
    else if (o.skrypt === "okazjaPoChybieniu" && !trafienie) dodaj("atakujacy", o.zrodlo, o.kto, false, { darmowy: true });
  }
  for (const o of zeSceny ?? []) {
    if (o.skrypt === "zawiazanieWalka" || o.skrypt === "odpowiedzStrzalem") dodaj("atakujacy", o.zrodlo, o.kto);
    else if ((o.skrypt === "dobijajacyStrzal" || o.skrypt === "szansa" || o.skrypt === "okazjaFlanki") && trafienie) dodaj("cel", o.zrodlo, o.kto);
    else if (o.skrypt === "karniak" && !trafienie) dodaj("atakujacy", o.zrodlo, o.kto);
  }
  return [...zrodla.values()].map(({ przeciw, kto, obok, z, pozycja: poz, darmowy }) => ({ przeciw, zrodlo: [...new Set(z)].join(", "),
    ...(kto ? { kto } : {}), ...(obok ? { obok } : {}), ...(poz ? { pozycja: poz } : {}), ...(darmowy ? { darmowy } : {}) }));
}

/** Kopia łamie się po trafieniu przy wyniku k6 do progu (porażka kości: 1–3); Kopiejnik (Elear) obniża próg do 2. */
export const PROG_KOPII = 3;
export const PROG_KOPIEJNIKA = 2;
/** Czy kopia pękła przy wyniku k6 `wynik` (próg PROG_KOPII albo PROG_KOPIEJNIKA). */
export const kopiaPeka = (wynik, prog = PROG_KOPII) => wynik <= prog;

/**
 * Stany na celu przy chybieniu (Litania Nieuniknionego Ognia, skrypt efektu `podpaleniePrzyPudle` na atakującym,
 * zapisany w efektach ataku przez efektyTrafien): 1 poziom Podpalenia.
 */
export const stanyPrzyPudle = (efekty = {}) => (efekty.podpaleniePrzyPudle ? [{ id: "podpalenie", poziom: 1 }] : []);

/**
 * Litania Wypalonej Ziemi (skrypt efektu `zatruciePoFizycznych` na obrońcy, migawka obrony): tyle punktów Zatrucia, ile
 * Obrażeń Fizycznych zadają wszystkie części ataku po Pancerzu (także Obuchowe Oszołomionego, które liczą się jak Fizyczne).
 * @param {{zatruciePoFizycznych?: string}} obrona
 * @param {{wynik: number, typDocelowy?: string, typ: string}[]} obrazenia
 */
export const zatrucieZaFizyczne = (obrona = {}, obrazenia = []) => (obrona?.zatruciePoFizycznych ? obrazeniaFizyczne(obrazenia) : 0);

/**
 * Obrażenia Fizyczne po Pancerzu ze wszystkich części ataku: typ po zamianie (`typDocelowy`, np. Obuchowe liczone jako
 * Fizyczne), a bez niego typ pozycji. Jedno liczenie dla Litanii Wypalonej Ziemi i progu `fizyczne` przy „Nałóż”.
 */
export const obrazeniaFizyczne = (obrazenia = []) =>
  (obrazenia ?? []).filter(o => (o.typDocelowy ?? o.typ) === "fizyczne").reduce((s, o) => s + (Number(o.wynik) || 0), 0);

/** Kietlicz: każde Przebicie to dodatkowy bijak za tyle obrażeń, najwyżej tyle bijaków (broń ma 4, jeden trafia zwykle). */
export const KIETLICZ = { obrazenia: 2, bijaki: 3 };

/** Obrażenia dodatkowych bijaków Kietlicza za Przebicia celu (0 bez Przebić). */
export const obrazeniaKietlicza = przebicie => KIETLICZ.obrazenia * Math.min(KIETLICZ.bijaki, Math.max(0, Math.floor(Number(przebicie) || 0)));

/** Dodatkowe obrażenia Rozerwania (Harcownik): drugie trafienie z broni palnej w tego samego przeciwnika w turze. */
export const OBRAZENIA_ROZERWANIA = 2;

/**
 * Skrypty atakującego zapisane w efektach ataku (`krwaweRany`, `wPunkt`, `rozerwanie`: nazwa zdolności).
 * @param {object[]} skrypty  skrypty atakującego
 */
export function efektyTrafien(skrypty = []) {
  const e = {};
  for (const nazwa of ["krwaweRany", "wPunkt", "rozerwanie", "bombardowanie", "krwaweDziury", "podpaleniePrzyPudle"]) {
    const s = znajdz(skrypty, nazwa);
    if (s) e[nazwa] = s.zrodlo;
  }
  return e;
}

/**
 * Skutek trafienia zależny od wcześniejszych trafień tego przeciwnika przez atakującego (migawka obrony:
 * `trafienia` z rules/pamiec.mjs → trafieniaOd, `krwawienie`: poziom Krwawienia obrońcy):
 * - Krwawe Rany (Stalomiot): przeciwnik trafiony już w tej rundzie dostaje 1 poziom Krwawienia (przycisk na karcie);
 * - W Punkt (Stalomiot): trzecie trafienie w rundzie zadaje tyle obrażeń, ile przeciwnik ma poziomów Krwawienia;
 * - Rozerwanie (Harcownik): drugie trafienie z broni palnej w turze zadaje 2 obrażenia;
 * - Bombardowanie (Saper): drugie trafienie Petardą w rundzie Powala przeciwnika (przycisk na karcie);
 * - Krwawe Dziury (Stalomiot): drugie trafienie Na Przestrzał w turze daje 1 poziom Krwawienia (przycisk na karcie).
 * Dodatkowe obrażenia to osobne pozycje bez Pancerza.
 * @returns {{stany: {id: string, poziom: number}[], obrazenia: {zrodlo: string, nazwa: string, bazowe: number}[]}}
 */
export function skutkiTrafien(efekty = {}, obrona = {}, { palna = false, petarda = false, przestrzal = false } = {}) {
  const t = obrona?.trafienia;
  const wynik = { stany: [], obrazenia: [] };
  if (!t) return wynik;
  if (efekty.krwaweRany && t.runda >= 1) wynik.stany.push({ id: "krwawienie", poziom: 1 });
  const krwawienie = Math.max(0, Number(obrona.krwawienie) || 0);
  if (efekty.wPunkt && t.runda === 2 && krwawienie) wynik.obrazenia.push({ zrodlo: "wPunkt", nazwa: efekty.wPunkt, bazowe: krwawienie });
  if (efekty.bombardowanie && petarda && t.petardaRunda >= 1) wynik.stany.push({ id: "powalenie", poziom: 1 });
  if (efekty.krwaweDziury && przestrzal && t.przestrzalTura >= 1) wynik.stany.push({ id: "krwawienie", poziom: 1 });
  if (efekty.rozerwanie && palna && t.palnaTura === 1) wynik.obrazenia.push({ zrodlo: "rozerwanie", nazwa: efekty.rozerwanie, bazowe: OBRAZENIA_ROZERWANIA });
  return wynik;
}

/**
 * Efekt Paraliżu Bojowego na starcie walki (skrypt `paralizBojowy`): Unieruchomienie z Siłą z config.SKRYPTY_ATUTOW,
 * bez limitu tur (`tury: 0`), z kluczem atutu (efekt z poprzedniej walki zastępuje nowy).
 * @param {{zrodlo: string, id?: string}} s  wpis skryptu (skryptyAtutow)
 * @returns {{name: string, type: "efekt", img: string, system: object}}  dane przedmiotu efektu
 */
export function efektParalizu(s, sila = SKRYPTY_ATUTOW.paralizBojowy?.sila ?? 3) {
  return { name: s.zrodlo, type: "efekt", img: "icons/svg/downgrade.svg",
    system: { efekty: [], stany: [{ stan: "unieruchomienie", poziom: 1, sila }], tury: 0, koniec: "turaCelu", zrodlo: s.zrodlo,
      klucz: `paralizBojowy:${s.id ?? ""}`, aktywna: true, uzywajacy: "", trwaDo: "walka" } };
}

/**
 * Litania Słusznej Odpowiedzi (skrypt `slusznaOdpowiedz`): ile kości dodać, żeby Atak (atrybut i umiejętność) doszedł do
 * Obrony postaci z premią z użytej Zasłony. 0, gdy Atak już jest równy albo wyższy.
 */
export const atakDoObrony = (atak = 0, obrona = 0, zaslona = 0) =>
  Math.max(0, (Number(obrona) || 0) + Math.max(0, Number(zaslona) || 0) - (Number(atak) || 0));
