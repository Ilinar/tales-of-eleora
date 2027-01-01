/**
 * Lista akcji i reakcji postaci (wzór: zakładka akcji w pf2e i dnd5e). Zdolności czytamy w locie z opisów przedmiotów,
 * które postać ma teraz, więc lista zmienia się od razu po dodaniu broni, typu, atutu albo awansie.
 *
 * Wzór w treści (Markdown → HTML z tools/markdown.mjs):
 *   > **Niosący Pył** (akcja Ruchu)
 *   > opis…
 * daje `<strong>Niosący Pył</strong> (akcja Ruchu)<br>opis…`. Ramka bez „>” też działa.
 * Bez globali Foundry (testy w Node).
 */
import { dzialaPrzedmiot } from "./atuty.mjs";
import { DARMOWE_DZIALANIA, PREPARATY_ATUTOW, ZASOBY, KOMENDY, KOSZTY_KOMENDY, UMIEJETNOSCI, SKRYPTY_ATUTOW, WARUNKI_GDY, AKCJE_BESTII } from "../config.mjs";

/**
 * Koszt z nawiasu: „akcja Ruchu”, „reakcja”, „reakcja Ataku Okazyjnego”, „akcja lub reakcja Ataku”, „darmowa akcja”.
 * @returns {{rodzaj: "akcja"|"reakcja"|"darmowa"|"wybor", nazwa: string, tekst: string}|null}
 *   `wybor` = gracz wybiera przy użyciu, czy wydaje Akcję, czy Reakcję; `nazwa` = rodzaj akcji („Ataku”, „Ruchu”…).
 */
export function parsujKoszt(tekst) {
  const t = String(tekst ?? "").replace(/\s+/g, " ").trim();
  const l = t.toLowerCase();
  if (/^darmow/.test(l)) return { rodzaj: "darmowa", nazwa: t.replace(/^darmow\S*\s*(akcj\S*|reakcj\S*)?\s*/i, ""), tekst: t };
  const akcja = /^akcj/.test(l);
  if (!akcja && !/^reakcj/.test(l)) return null;
  const nazwa = t.replace(/^(akcj\S*|reakcj\S*)(\s+(lub|bądź|albo)\s+(akcj\S*|reakcj\S*))?\s*/i, "");
  // „akcja lub reakcja …” albo „akcja Ataku bądź Ataku Okazyjnego” (Atak Okazyjny to reakcja).
  const wybor = akcja && (/\sreakcj/.test(l) || /okazyjn/.test(l));
  return { rodzaj: wybor ? "wybor" : akcja ? "akcja" : "reakcja", nazwa, tekst: t };
}

/** Skrypty Akcji Dodatkowej bestii, które robią z niej atak bez względu na koszt (Zamaszysty Atak Lwa ma koszt „akcja”). */
const SKRYPTY_ATAKU = new Set(["zamaszystyAtakBestii", "atakZAkcji", "atakObszarowyZAkcji"]);

/**
 * Czy Akcja Dodatkowa bestii (`rodzaj: akcja`) otwiera okno ataku: koszt „akcja Ataku” albo skrypt ataku (SKRYPTY_ATAKU).
 * @param {{rodzaj?: string, kosztAkcji?: string, skrypt?: string}} system
 */
export function akcjaZAtakiem(system) {
  if (system?.rodzaj !== "akcja") return false;
  return /^atak/i.test(parsujKoszt(system.kosztAkcji)?.nazwa ?? "") || SKRYPTY_ATAKU.has(system.skrypt);
}

const bezZnacznikow = html => String(html ?? "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")
  .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"")
  .replace(/[ \t]+/g, " ").replace(/\n\s*/g, "\n").trim();

const escape = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Zdolności z HTML opisu: `<strong>Nazwa</strong> (koszt)` na początku akapitu, linii albo cytatu.
 * Opis zdolności to reszta akapitu (do `</p>`). Ramki z kosztem, którego nie rozpoznaje `parsujKoszt`, są pomijane,
 * chyba że `wszystkie` (wtedy `koszt` jest null, np. „(Komenda Ruchu)”: opis Komendy z efektu „komenda”).
 * @returns {{nazwa: string, koszt: object|null, opis: string}[]}  opis w HTML
 */
export function zdolnosciZHtml(html, { wszystkie = false } = {}) {
  const wynik = [];
  const tekst = String(html ?? "");
  const re = /(^|<p>|<br\s*\/?>|<blockquote>|\n)\s*<(strong|b)>([^<]+)<\/\2>\s*\(([^)<]+)\)\s*(?:<br\s*\/?>)?/gi;
  let m;
  while ((m = re.exec(tekst))) {
    const koszt = parsujKoszt(m[4]);
    if (!koszt && !wszystkie) continue;
    const reszta = tekst.slice(re.lastIndex);
    const koniec = reszta.search(/<\/p>|<\/blockquote>/i);
    const opis = (koniec < 0 ? reszta : reszta.slice(0, koniec)).replace(/^(\s*<br\s*\/?>)+/i, "").trim();
    wynik.push({ nazwa: m[3].trim(), koszt, opis: opis ? `<p>${opis}</p>` : "" });
  }
  return wynik;
}

/**
 * Reakcje broni z pola `reakcje` (dane z karty Roll20): wiersze „Potężny Atak: opis”. Wiersz bez dwukropka
 * dopisuje się do poprzedniego.
 */
export function zdolnosciBroni(tekst) {
  const wynik = [];
  for (const linia of String(tekst ?? "").split(/\r?\n/).map(l => l.trim()).filter(Boolean)) {
    const m = /^([^:]{1,60}):\s*(.*)$/.exec(linia);
    if (m) wynik.push({ nazwa: m[1].trim(), koszt: { rodzaj: "reakcja", nazwa: "", tekst: "reakcja" }, opis: `<p>${escape(m[2])}</p>` });
    else if (wynik.length) wynik.at(-1).opis = wynik.at(-1).opis.replace(/<\/p>$/, ` ${escape(linia)}</p>`);
    else wynik.push({ nazwa: linia, koszt: { rodzaj: "reakcja", nazwa: "", tekst: "reakcja" }, opis: "" });
  }
  return wynik;
}

/** Grupa na liście (filtr na karcie) według typu przedmiotu. */
const GRUPA_TYPU = {
  archetyp: "archetyp", typ: "archetyp", zdolnosc: "archetyp", plemie: "postac", stan: "postac", cecha: "atut",
  bron: "ekwipunek", pancerz: "ekwipunek", tarcza: "ekwipunek", przedmiot: "ekwipunek",
  zaklecie: "magia", okrzyk: "magia", receptura: "ekwipunek", akcja: "wlasne", efekt: "wlasne"
};

/** Zdolności wpisane na sztywno w kodzie (Magiczne Gesty, reakcje broni Precyzja i Potężny Atak: obsługa w aktorze). */
// „Potężny Zamach” (Sprawność Bojowa) to odmiana Potężnego Ataku: ta sama premia do obrażeń.
export const WYWOLANIA_ZDOLNOSCI = { "Oznaczenie": "oznaczenie", "Magiczne Gesty": "magiczneGesty", "Precyzja": "precyzja", "Potężny Atak": "poteznyAtak",
  "Szybkie Przeładowanie": "przeladowanie", "Zamach": "zamach", "Potężny Zamach": "poteznyAtak",
  // Unieruchomienie z broni, atutu albo Gryfa: następny atak daje „Nałóż” z Siłą równą Przebiciom (rules/reakcje-bojowe.mjs).
  "Unieruchomienie": "unieruchomienie",
  // Falująca Zasłona (Szkoła Proporca): test Występów, a „Nałóż na siebie” daje Obronę za każdy sukces (walka/zdolnosci.mjs).
  "Falująca Zasłona": "falujacaZaslona",
  // Oplucie (Mazari, Droga Żaba): ramka „(reakcja)” bez słowa „Atak”, a to Atak Wręcz trucizną.
  "Oplucie": "atak",
  // Zamęt (Herold, Wichrzyciel): Okrzyk w ramach reakcji; okno Okrzyku z kosztem ramki (Wieczny Zamęt: ulga).
  "Zamęt": "okrzyk",
  // Ofiarowanie (Kapłan, Mnich, Biali Magowie): Koncentracja +2 przed Inkantacją (walka/magia.mjs).
  "Ofiarowanie": "ofiarowanie",
  // Mordercze Tempo (Stalomiot): kolejna akcja Ataku za Reakcję, która nie jest Atakiem Okazyjnym.
  "Mordercze Tempo": "atakZaReakcje",
  // Pogoń (Turak): test Sterowania, potem Atak Okazyjny w ramach tej samej Reakcji (walka/zdolnosci.mjs → pogon).
  "Pogoń": "pogon",
  // Taranowanie (Elear): test sporny Sterowania przeciw Obronie wskazanego przeciwnika (walka/zdolnosci.mjs → taranowanie).
  "Taranowanie": "taranowanie",
  // Pieśń (Minstrel): test Występów, potem Okrzyki działają na obszar; Obdarowanie (Chorąży): Okrzyki na Sztandar
  // jeszcze raz (walka/obszary-okrzyki.mjs).
  "Pieśń": "piesn", "Obdarowanie": "obdarowanie",
  // Boom! (Saper, Opóźniony zapłon): wybór Miny postaci i karta wybuchu (walka/obszary-petardy.mjs → boom).
  "Boom!": "boom",
  // Rozładowanie i Oczyszczenie (Czarownik): wybór emocji i karta skutku (walka/emocje.mjs); Wywołanie (Guślarz):
  // test zamykający Litanię (walka/wiara.mjs). Te same przyciski są w sekcji magii na karcie.
  "Rozładowanie": "rozladowanie", "Oczyszczenie": "oczyszczenie", "Wywołanie": "wywolanie",
  // Uścisk raka (Mazari, Droga Rak): zamiast okna ataku test Siły, a „Nałóż” zadaje zaznaczonemu celowi obrażenia
  // z pola `czasowy` zdolności tyle razy, ile sukcesów (walka/zdolnosci.mjs → atakAtrybutem).
  "Uścisk raka": "atakAtrybutem",
  // Wyłączenie (atut): Rozładowanie, a karta mówi, ile postaci wyłączyć z Wyładowania (walka/emocje.mjs); Dodatkowy Głos
  // (Szeptun 2): „Nałóż” Szeptów na dodatkowy cel (walka/zdolnosci.mjs → dodatkowyGlos).
  "Wyłączenie": "wylaczenie", "Dodatkowy Głos": "dodatkowyGlos",
  // Kontrczarowanie (atut Maga): test Magii, a „Nałóż” daje przeciwnikowi karę za każdy sukces (walka/zdolnosci.mjs).
  "Kontrczarowanie": "kontrczarowanie" };

/**
 * Pozycja listy akcji z efektu „reakcja”: nazwa (z efektu albo atutu), koszt i wbudowane działanie.
 * `atak` (config.ATAKI_REAKCJI): „okazyjny” = Atak Okazyjny (okno ataku, Reakcja), „wrecz” albo „dystans” = atak za
 * Reakcję, który nie jest Atakiem Okazyjnym (`zasieg`: rodzaj broni do wyboru), pusty = sama reakcja z opisem.
 * @returns {{nazwa: string, koszt: object, wywolanie: string|null, klucz: string, zasieg?: string}}
 *   `klucz`: dopisek do klucza pozycji (ramka w opisie może mieć tę samą nazwę)
 */
export function pozycjaReakcji(efekt, nazwaAtutu) {
  const nazwa = efekt?.nazwa || nazwaAtutu;
  if (efekt?.atak === "okazyjny") return { nazwa, koszt: parsujKoszt("reakcja Ataku Okazyjnego"), wywolanie: "atak", klucz: "#okazyjny" };
  if (efekt?.atak === "wrecz" || efekt?.atak === "dystans") {
    return { nazwa, koszt: parsujKoszt("reakcja Ataku"), wywolanie: "atakZaReakcje", klucz: "#atak", zasieg: efekt.atak };
  }
  return { nazwa, koszt: { rodzaj: "reakcja", nazwa: "", tekst: "reakcja" }, wywolanie: null, klucz: "" };
}

/**
 * Czy atak z pozycji listy liczy się jako Atak Okazyjny (atuty z warunkiem „okazyjny”, Wystawienie, pamięć walki):
 * wydana Reakcja albo darmowy Atak Okazyjny (Kolce). Atak za Reakcję (`atakZaReakcje`: Mordercze Tempo, Pikujący Sokół)
 * zużywa Reakcję, ale Atakiem Okazyjnym nie jest.
 * @param {{wywolanie?: string|null, koszt?: {nazwa?: string}}} z  pozycja z `zdolnosciPostaci`
 * @param {"akcja"|"reakcja"|"darmowa"} rodzaj  koszt wybrany przy użyciu
 */
export function atakOkazyjnyZdolnosci(z, rodzaj) {
  if (z?.wywolanie === "atakZaReakcje") return false;
  return rodzaj === "reakcja" || (rodzaj === "darmowa" && /okazyjn/i.test(z?.koszt?.nazwa ?? ""));
}

/**
 * Atak Okazyjny po teście Sterowania w Pogoni (Turak): ta sama pozycja jako darmowy Atak Okazyjny, bo Reakcję zużyła
 * już Pogoń. Okno ataku ma tytuł i opis Pogoni, a atak liczy się jako Atak Okazyjny (atakOkazyjnyZdolnosci).
 * @param {object} z  pozycja „Pogoń” z `zdolnosciPostaci`
 */
export function pozycjaAtakuPogoni(z) {
  return { nazwa: z.nazwa, opis: z.opis ?? "", koszt: { rodzaj: "darmowa", nazwa: "Ataku Okazyjnego", tekst: z.koszt?.tekst ?? "reakcja" },
    grupa: z.grupa, itemId: z.itemId ?? null, zrodlo: z.zrodlo, poziom: z.poziom ?? null, wywolanie: "atak", uzycie: null };
}

/**
 * Atak Okazyjny z przycisku na karcie ataku (Wystawienie, Kontratak, Litania Walki z Olbrzymami): pozycja okna ataku.
 * Darmowy (bez Reakcji) ma w koszcie nazwę „Ataku Okazyjnego”, żeby `atakOkazyjnyZdolnosci` liczył go jako Atak
 * Okazyjny (zdarzenie, limit, Nagły Atak).
 * @param {string} nazwa  nazwa pozycji (EL.Atak.okazyjny)
 * @param {{darmowy?: boolean, tekstDarmowy?: string, zasieg?: ""|"wrecz"}} [opcje]  `zasieg` „wrecz”: do wyboru tylko broń
 *   biała i atak bez broni (prowokacja „w zasięgu twojego Ataku Wręcz”)
 */
export function pozycjaAtakuOkazyjnego(nazwa, { darmowy = false, tekstDarmowy = "", zasieg = "" } = {}) {
  return { nazwa, koszt: darmowy ? { rodzaj: "darmowa", nazwa: "Ataku Okazyjnego", tekst: tekstDarmowy }
    : { rodzaj: "reakcja", nazwa: "Ataku Okazyjnego", tekst: nazwa }, opis: "", grupa: "podstawowe", wywolanie: "atak", ...(zasieg ? { zasieg } : {}) };
}

/**
 * Pozycja listy akcji z efektu „darmowe” (config.DARMOWE_DZIALANIA): nazwa (z efektu albo atutu), koszt „darmowa”
 * i wbudowane działanie; `zasob`: co wydaje użycie (config.ZASOBY) albo null; `umiejetnosc`: Okrzyki tej umiejętności
 * na liście wyboru (cele okrzyk i okrzykReakcja, np. Dowodzenie Polowe: Perswazja). null, gdy cel jest nieznany.
 * @returns {{nazwa: string, koszt: object, wywolanie: string|null, zasob: string|null, umiejetnosc?: string}|null}
 */
export function pozycjaDarmowa(efekt, nazwaAtutu) {
  const d = DARMOWE_DZIALANIA[efekt?.cel];
  if (!d) return null;
  const zasob = ZASOBY[efekt.zasob] ? efekt.zasob : null;
  const umiejetnosc = d.wywolanie === "okrzyk" && UMIEJETNOSCI[efekt.umiejetnosc] ? { umiejetnosc: efekt.umiejetnosc } : {};
  // Darmowe Celowanie z kilkoma znacznikami naraz (Prowadzący do Celu: 1 i 1 więcej za każde Wzmocnienie).
  const ile = d.wywolanie === "celowanie" && Math.floor(Number(efekt.wartosc)) > 1 ? { ile: Math.floor(Number(efekt.wartosc)) } : {};
  return { nazwa: efekt.nazwa || nazwaAtutu, koszt: parsujKoszt(d.koszt), wywolanie: d.wywolanie, zasob, ...umiejetnosc, ...ile };
}

/** Koszt Komendy z pola efektu: pusty albo nieznany = akcja. */
export const kosztKomendy = e => KOSZTY_KOMENDY.includes(e?.koszt) ? e.koszt : "akcja";

/** Tekst kosztu Komendy w zapisie ramki (parsujKoszt). */
const TEKST_KOSZTU_KOMENDY = { akcja: "akcja Komendy", reakcja: "reakcja Komendy", darmowa: "darmowa Komenda" };

/**
 * Pozycja listy akcji z efektu „komenda” (config.KOMENDY): nazwa (z efektu albo atutu), koszt właściciela i cel Komendy.
 * null, gdy cel jest nieznany.
 * @returns {{nazwa: string, koszt: object, wywolanie: "komenda", komenda: string}|null}
 */
export function pozycjaKomendy(efekt, nazwaAtutu) {
  if (!KOMENDY[efekt?.cel]) return null;
  return { nazwa: efekt.nazwa || nazwaAtutu, koszt: parsujKoszt(TEKST_KOSZTU_KOMENDY[kosztKomendy(efekt)]), wywolanie: "komenda", komenda: efekt.cel };
}

/**
 * Wszystkie zdolności postaci.
 * @param {object} o
 * @param {{archetyp: object|null, typ: object|null, poziom: number}[]} o.archetypy  z `archetypyPostaci`
 * @param {{id: string, name: string, type: string, system: object}[]} o.items        przedmioty aktora
 * @param {{id?: string, name: string, system: {koszt: string, opis: string, wywolanie?: string}}[]} [o.podstawowe]
 *   podstawowe akcje z kompendium
 * @param {boolean} [o.towarzysz]  postać ma Zwierzęcego Towarzysza: tylko wtedy efekty „komenda” są na liście
 * @returns {object[]} [{ klucz, nazwa, koszt, opis, zrodlo, poziom, grupa, itemId, wywolanie, uzycie }]
 */
export function zdolnosciPostaci({ archetypy = [], items = [], podstawowe = [], towarzysz = false } = {}) {
  const lista = [];
  // Warunek z efektu „reakcja” plemienia dla ramki o tej nazwie w cesze tego plemienia (Gniew Morza u Beregów).
  const warunkiRamek = new Map();
  const dodaj = (z, { zrodlo, poziom = null, grupa, itemId = null, kluczId = itemId, ...reszta }) => {
    const klucz = `${kluczId ?? grupa}:${poziom ?? ""}:${z.nazwa}`;
    if (lista.some(x => x.klucz === klucz)) return;
    lista.push({ ...z, klucz, zrodlo, poziom, grupa, itemId, wywolanie: WYWOLANIA_ZDOLNOSCI[z.nazwa] ?? null, uzycie: null, ...reszta });
  };
  // Ramkę Okrzyku atutu zastępuje okrzyk na karcie: dodany przez ten atut (pole „okrzyk”, postac/rozwoj.mjs) albo
  // okrzyk o nazwie z pola „okrzyk” lub z ramki (dodany ręcznie, atut sprzed pola „okrzyk”).
  const zOkrzykiem = new Set(items.filter(i => i.type === "okrzyk" && i.system?.zrodlo).map(i => i.system.zrodlo));
  const kluczNazwy = n => String(n ?? "").trim().toLocaleLowerCase("pl");
  const nazwyOkrzykow = new Set(items.filter(i => i.type === "okrzyk").map(i => kluczNazwy(i.name)));
  const okrzykZastepuje = (item, z) => z.koszt?.nazwa === "Okrzyku" && (zOkrzykiem.has(item.id)
    || (item.type === "cecha" && (nazwyOkrzykow.has(kluczNazwy(item.system?.okrzyk)) || nazwyOkrzykow.has(kluczNazwy(z.nazwa)))));
  // `pomin`: nazwy ramek, które zastępuje efekt „komenda” (ramka Komendy w opisie nie robi drugiej pozycji).
  const zOpisu = (item, grupa, opcje = {}, pomin = new Set()) =>
    zdolnosciZHtml(item.system?.opis).filter(z => !pomin.has(z.nazwa) && !okrzykZastepuje(item, z))
      .forEach(z => dodaj(z, { zrodlo: item.name, grupa, itemId: item.id, ...opcje }));
  /** Atut albo zdolność: ramki z kosztem w opisie, koszt akcji (Akcje dodatkowe bestii) i efekty „reakcja” i „darmowe”. */
  const zEfektow = (item, grupa, opcje = {}) => {
    // Akcja dodatkowa z polem „kosztAkcji”: cały przedmiot to jedna pozycja (nazwa i opis przedmiotu).
    const kosztAkcji = item.system?.rodzaj === "akcja" ? parsujKoszt(item.system?.kosztAkcji) : null;
    if (kosztAkcji) dodaj({ nazwa: item.name, koszt: kosztAkcji, opis: item.system.opis ?? "" },
      { zrodlo: "", grupa, itemId: item.id, ...opcje, kluczId: `${opcje.kluczId ?? item.id}#akcja`,
        // Atak w ramach Reakcji (Bycza Szarża) nie jest Atakiem Okazyjnym.
        ...(akcjaZAtakiem(item.system) ? { wywolanie: kosztAkcji.rodzaj === "reakcja" ? "atakZaReakcje" : "atak" } : {}) });
    // Wyłączenie atutu wyłącza tylko jego opis i efekty, nie przycisk Akcji dodatkowej.
    if (item.system?.aktywna === false) return;
    const komendy = (item.system?.efekty ?? []).filter(e => e.rodzaj === "komenda")
      .map(e => ({ e, k: pozycjaKomendy(e, item.name) })).filter(x => x.k);
    zOpisu(item, grupa, opcje, new Set(komendy.map(x => x.k.nazwa)));
    // Komendy tylko u postaci z towarzyszem; osobny klucz, bo ramka o tej nazwie mogła być już przypięta.
    if (towarzysz) for (const { e, k } of komendy) {
      // Bez własnego opisu: opis z ramki o tej nazwie (tekst zasad).
      const opis = e.opis ? `<p>${escape(e.opis)}</p>` : zdolnosciZHtml(item.system?.opis, { wszystkie: true }).find(z => z.nazwa === k.nazwa)?.opis ?? "";
      dodaj({ nazwa: k.nazwa, koszt: k.koszt, opis },
        { zrodlo: item.name, grupa, itemId: item.id, ...opcje, kluczId: `${opcje.kluczId ?? item.id}#komenda`, wywolanie: k.wywolanie, komenda: k.komenda });
    }
    for (const e of item.system?.efekty ?? []) {
      const opis = e.opis ? `<p>${escape(e.opis)}</p>` : "";
      // Warunek z pamięci walki albo ze stanu postaci (Ruchome Cienie, Żółwie Tępo; walka/zdarzenia-akcji.mjs → warunekPozycjiListy).
      const gdy = WARUNKI_GDY[e.gdy]?.pamiec || WARUNKI_GDY[e.gdy]?.postac ? { gdy: e.gdy } : {};
      if (e.rodzaj === "reakcja") {
        // Atak Okazyjny (Kontra, Moment Słabości) albo atak za Reakcję (Pikujący Sokół): okno ataku, które zużywa
        // Reakcję, z osobnym kluczem jak przy „darmowe”. Bez „atak”: sama reakcja z opisem.
        const r = pozycjaReakcji(e, item.name);
        // Reakcja z warunkiem o nazwie ramki z opisu tego wpisu (albo jego archetypu): warunek dostaje ramka, bez drugiego
        // przycisku (Grad Ciosów po Brudnych Sztuczkach, Szybkie sterowanie raz na turę).
        const ramka = gdy.gdy && lista.find(x => x.zrodlo === (opcje.zrodlo ?? item.name) && x.nazwa === r.nazwa && x.koszt?.rodzaj === "reakcja");
        if (ramka) { ramka.gdy = gdy.gdy; continue; }
        if (gdy.gdy && item.type === "plemie") { warunkiRamek.set(r.nazwa, gdy.gdy); continue; }
        dodaj({ nazwa: r.nazwa, koszt: r.koszt, opis },
          { zrodlo: item.name, grupa, itemId: item.id, ...opcje,
            ...(r.klucz ? { kluczId: `${opcje.kluczId ?? item.id}${r.klucz}`, wywolanie: r.wywolanie } : {}),
            ...(r.zasieg ? { zasieg: r.zasieg } : {}), ...gdy });
      } else if (e.rodzaj === "darmowe") {
        const z = pozycjaDarmowa(e, item.name);
        // Osobny klucz: ramka w opisie atutu może mieć tę samą nazwę (Postawa Sowy).
        if (z) dodaj({ nazwa: z.nazwa, koszt: z.koszt, opis },
          { zrodlo: item.name, grupa, itemId: item.id, ...opcje, kluczId: `${opcje.kluczId ?? item.id}#darmowe`, wywolanie: z.wywolanie, zasob: z.zasob,
            ...(z.umiejetnosc ? { umiejetnosc: z.umiejetnosc } : {}), ...(z.ile ? { ile: z.ile } : {}), ...gdy });
      }
    }
    // Preparat w walce (PREPARATY_ATUTOW): pozycja, która zakłada na postać efekt z wybraną recepturą.
    const preparat = PREPARATY_ATUTOW[item.system?.skrypt];
    if (preparat) {
      dodaj({ nazwa: item.name, koszt: parsujKoszt(preparat.koszt === "reakcja" ? "reakcja" : "akcja Interakcji"), opis: "" },
        { zrodlo: item.name, grupa, itemId: item.id, ...opcje, kluczId: `${opcje.kluczId ?? item.id}#preparat`, wywolanie: "preparat" });
    }
    // Skrypt z własną pozycją listy akcji (SKRYPTY_ATUTOW: `pozycja`, np. Wbij albo podnieś Sztandar).
    const pozycja = SKRYPTY_ATUTOW[item.system?.skrypt]?.pozycja;
    if (pozycja) {
      dodaj({ nazwa: pozycja.nazwa, koszt: parsujKoszt(pozycja.koszt), opis: "" },
        { zrodlo: item.name, grupa, itemId: item.id, ...opcje, kluczId: `${opcje.kluczId ?? item.id}#skrypt`, wywolanie: pozycja.wywolanie });
    }
  };

  for (const p of podstawowe) {
    const koszt = parsujKoszt(p.system?.koszt);
    if (koszt) dodaj({ nazwa: p.name, koszt, opis: p.system.opis ?? "" }, { zrodlo: "", grupa: "podstawowe", wywolanie: p.system.wywolanie || null });
  }

  // Archetypy i typy: ich własny opis od poziomu 1, a zdolności z osiągniętych poziomów to osobne przedmioty.
  const zdolnosci = items.filter(i => i.type === "zdolnosc").sort((a, b) => a.system.poziom - b.system.poziom);
  for (const { archetyp, typ, poziom } of archetypy) {
    for (const rodzic of [archetyp, typ]) {
      if (!rodzic || !poziom) continue;
      zOpisu(rodzic, "archetyp");
      for (const z of zdolnosci) {
        // Klucz (przypięcie gwiazdką) z id archetypu: zdolność po zmianie poziomu bywa nowym przedmiotem.
        if (z.system.zrodlo === rodzic.id) zEfektow(z, "archetyp", { zrodlo: rodzic.name, poziom: z.system.poziom, kluczId: rodzic.id });
      }
    }
  }
  for (const z of zdolnosci) if (!z.system.zrodlo) zEfektow(z, "archetyp");

  for (const item of items) {
    const s = item.system ?? {};
    const grupa = GRUPA_TYPU[item.type] ?? "wlasne";
    switch (item.type) {
      case "archetyp": case "typ": case "zdolnosc": break;
      // Plemię też: ramki w treści i efekty „darmowe” całego plemienia (Dziki Ruch). Efekty cechy do wyboru są
      // w cesze na postaci.
      case "cecha": case "efekt": case "plemie":
        zEfektow(item, grupa);
        break;
      case "bron":
        // Zdolności i reakcje tylko broni w ręku (przełącznik w Ekwipunku).
        if (s.zalozona === false) break;
        zdolnosciBroni(s.reakcje).forEach(z => dodaj(z, { zrodlo: item.name, grupa, itemId: item.id }));
        zOpisu(item, grupa);
        break;
      case "przedmiot":
        if (dzialaPrzedmiot(s)) zEfektow({ id: item.id, name: item.name, system: { opis: s.opis, efekty: s.efekty } }, grupa);
        break;
      case "okrzyk":
        dodaj({ nazwa: item.name, koszt: parsujKoszt(s.koszt === "reakcja" ? "reakcja Okrzyku" : "akcja Okrzyku"), opis: "" },
          { zrodlo: "", grupa, itemId: item.id, uzycie: "okrzyk" });
        break;
      case "zaklecie":
        dodaj({ nazwa: item.name, koszt: parsujKoszt("akcja Inkantacji"), opis: "" }, { zrodlo: s.typMagii ?? "", grupa, itemId: item.id, uzycie: "zaklecie" });
        break;
      case "akcja": {
        // Własna akcja przeciągnięta na kartę (np. z kompendium albo stworzona przez MG).
        const koszt = parsujKoszt(s.koszt);
        if (koszt) dodaj({ nazwa: item.name, koszt, opis: s.opis ?? "" }, { zrodlo: "", grupa, itemId: item.id, wywolanie: s.wywolanie || null });
        break;
      }
      default:
        zOpisu(item, grupa);
    }
  }
  for (const z of lista) if (!z.gdy && z.koszt?.rodzaj === "reakcja" && warunkiRamek.has(z.nazwa)) z.gdy = warunkiRamek.get(z.nazwa);
  for (const z of lista) z.opisTekst = bezZnacznikow(z.opis);
  return lista;
}

/** Czy zdolność to atak (akcja Ataku, reakcja Ataku Okazyjnego…): użycie prowadzi przez okno ataku. */
export const toAtak = z => z.wywolanie === "atak" || z.wywolanie === "atakZaReakcje" || (!z.wywolanie && !z.uzycie && /^atak/i.test(z.koszt?.nazwa ?? ""));

/**
 * Podział na grupy karty. Zdolność „akcja lub reakcja” jest w obu.
 * @returns {{akcje: object[], reakcje: object[], darmowe: object[]}}
 */
export function grupujZdolnosci(lista) {
  return {
    akcje: lista.filter(z => z.koszt.rodzaj === "akcja" || z.koszt.rodzaj === "wybor"),
    reakcje: lista.filter(z => z.koszt.rodzaj === "reakcja" || z.koszt.rodzaj === "wybor"),
    darmowe: lista.filter(z => z.koszt.rodzaj === "darmowa")
  };
}

/**
 * Rozdziela listę zdolności na przypięte (ulubione, w kolejności przypięcia) i resztę.
 * Klucze, których nie ma na liście (np. usunięty przedmiot), są pomijane.
 * @param {object[]} lista  zdolności z polem `klucz`
 * @param {string[]} klucze klucze przypiętych
 * @returns {{ ulubione: object[], reszta: object[] }}
 */
export function rozdzielUlubione(lista, klucze = []) {
  const zbior = new Set(klucze);
  const ulubione = klucze.map(k => lista.find(z => z.klucz === k)).filter(Boolean)
    .filter((z, i, t) => t.indexOf(z) === i);
  return { ulubione, reszta: lista.filter(z => !zbior.has(z.klucz)) };
}

/**
 * Podstawowe akcje bestii według Intelektu: te, które ma, i pozostałe („Ponad Intelekt”: MG może ich użyć mimo to).
 * @param {object[]} lista  podstawowe akcje z polem `nazwa`
 * @param {number} poziom   system.bestia.dzialaniaPoziom (1, 2 albo 3)
 * @returns {{dostepne: object[], ponad: object[]}}
 */
export function podzielAkcjeBestii(lista, poziom) {
  const nazwy = AKCJE_BESTII[poziom];
  return { dostepne: lista.filter(z => !nazwy || nazwy.includes(z.nazwa)), ponad: lista.filter(z => !!nazwy && !nazwy.includes(z.nazwa)) };
}
