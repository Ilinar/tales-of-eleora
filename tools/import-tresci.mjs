/**
 * Wpisy zapisane w Foundry (menu kompendium → „Zapisz do pliku dla Podręcznika”) → pliki treści w content/.
 * Każdy plik przed zapisem przechodzi to samo sprawdzenie, co przy budowaniu kompendiów (pola.mjs).
 *
 * Użycie: npm run import-tresci -- <plik.json> [--nadpisz]
 */
import fs from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { ATRYBUTY, EFEKTY_ATUTOW, IKONY_PRZEDMIOTOW, RODZAJE_RECEPTUR, GRUPY_SLOW, FOLDER_FORMUL, folderWiary, EMOCJE, FOLDER_PIESNI, ZA_KAZDE_BRONI, STANY, maZawsze, maZaKazde, maWarunekAtaku, maNaPoziom, WARUNKI_GDY, maGdyCelu, ZASOBY, maRodzajBroniPuli, KOSZTY_KOMENDY, TOWARZYSZ_EFEKTU, KOSZTY_ULGI, OKRESY_ULGI, DARMOWE_DZIALANIA, UMIEJETNOSCI, ATAKI_REAKCJI, ZAWEZENIA_ZAKLEC, maZawezenieZaklec, KSZTALTY_ZAKLEC, CELE_ULGI_Z_NAZWA } from "../module/config.mjs";
import { FORMAT_EKSPORTU, WERSJA_EKSPORTU } from "../module/rules/eksport.mjs";
import { maCzasowy, BEZ_LICZBY, bezLiczby } from "../module/rules/efekty-czasowe.mjs";
import { maPoczatek } from "../module/rules/poczatek.mjs";
import { skutkiDoFlagi, MOMENTY_SKUTKOW } from "../module/rules/obszary-skutki.mjs";
import { POLA, POLA_CECHY_BESTII, dokument, rozbierz } from "./pola.mjs";
import { oczyscHtml } from "./html.mjs";

const TRESC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "content");

const FOLDERY = {
  bron: "bron", pancerz: "pancerze", tarcza: "pancerze", przedmiot: "przedmioty", cecha: "atuty", archetyp: "archetypy", typ: "archetypy",
  plemie: "plemiona", stan: "stany", zaklecie: "zaklecia", receptura: "receptury", okrzyk: "okrzyki", akcja: "akcje", bestia: "bestiariusz",
  slowo: "arkana", formula: "arkana", modlitwa: "wiara", litania: "wiara", emanacja: "dzika-magia", piesn: "dzika-magia"
};
const IKONA_PRZEDMIOTU = "icons/svg/item-bag.svg";
const IKONA_BESTII = "icons/svg/mystery-man.svg";

/**
 * Pola, które w modelu danych (module/data/items.mjs) nie są domyślnie puste: zapisujemy je zawsze, bo pominięte
 * wróciłyby do wartości domyślnej. Pozostałe pola pomijamy, gdy są puste.
 */
export const POLA_ZAWSZE = {
  bron: ["kategoria", "umiejetnosc", "atrybut", "obrazenia", "typObrazen", "zasieg"],
  przedmiot: ["miejsce", "ilosc"], cecha: ["rodzaj"], zaklecie: ["poziom", "trudnosc"], receptura: ["rodzaj", "poziom"],
  okrzyk: ["atrybut", "umiejetnosc", "wymagane"], akcja: ["koszt"], typ: ["archetyp"], slowo: ["poziom"], modlitwa: ["poziom"], litania: ["poziom"],
  emanacja: ["poziom"], piesn: ["trudnosc"]
};

const LITERY = { ł: "l", Ł: "l" };
/** „Źdźbło Żaru” → „zdzblo-zaru”. */
export function nazwaPliku(nazwa) {
  const s = nazwa.replace(/[łŁ]/g, z => LITERY[z]).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
  // Puste i zastrzeżone przez Windows nazwy (con, nul…) dostają przedrostek.
  return !s || /^(con|prn|aux|nul|com\d|lpt\d)$/.test(s) ? `wpis${s && "-"}${s}` : s;
}

const jednaLinia = t => String(t ?? "").replace(/\s+/g, " ").trim();
const tenSam = (a, b) => jednaLinia(a).localeCompare(jednaLinia(b), "pl", { sensitivity: "accent" }) === 0;
const pusta = v => v === undefined || v === null || v === "" || v === 0 || v === false || (Array.isArray(v) && !v.length);
const lista = v => Array.isArray(v) ? v : [];

/** Opis jako HTML, którego markdown.mjs nie zmieni: bez pustych linii i bez linii wyglądających jak nagłówek. */
function opisDoPliku(html, usuniete) {
  const h = oczyscHtml(html, usuniete).split("\n").filter(l => l.trim()).join("\n").replace(/^(\s*)#/gm, "$1&#35;").trim();
  return !h || h.startsWith("<") ? h : `<p>${h}</p>`;
}

/** Efekt z modelu danych → pozycja listy „efekty” w nagłówku. Tylko pola, które działają przy tym rodzaju. */
function efektDoPliku(e, { cecha = false } = {}) {
  const { rodzaj } = e;
  const w = { [rodzaj]: rodzaj === "reakcja" ? e.nazwa : e.cel };
  if (!Object.hasOwn(EFEKTY_ATUTOW, rodzaj ?? "")) throw new Error(`nieznany rodzaj efektu „${rodzaj}”`);
  // Poziom stanu najwyżej do maksimum stanu (starsze okno pozwalało wpisać więcej).
  if (rodzaj === "stan") { const p = Math.min(e.wartosc, STANY[e.cel]?.max ?? e.wartosc); if (p > 1) w.wartosc = p; }
  else if (rodzaj === "kosztRozwoju" && e.mnoznik > 0) {
    if (e.wartosc) w.wartosc = e.wartosc;
    w.mnoznik = e.mnoznik;
  }
  else if (!bezLiczby(e)) w.wartosc = e.wartosc;
  if (["darmowe", "komenda", "pula"].includes(rodzaj) && e.nazwa) w.nazwa = e.nazwa;
  // Inny koszt działania: nazwa zdolności albo Komendy, z czego na co, okres i co które działanie.
  if (rodzaj === "ulga") {
    if (CELE_ULGI_Z_NAZWA.includes(e.cel) && e.nazwa) w.nazwa = e.nazwa;
    w.koszt = KOSZTY_ULGI[e.koszt] ? e.koszt : "darmowa";
    if (OKRESY_ULGI.includes(e.okres)) {
      w.okres = e.okres;
      if (e.coIle > 1) w.coIle = e.coIle;
    }
  }
  // Darmowy Okrzyk: lista wyboru tylko Okrzyków tej umiejętności.
  if (rodzaj === "darmowe" && DARMOWE_DZIALANIA[e.cel]?.wywolanie === "okrzyk" && UMIEJETNOSCI[e.umiejetnosc]) w.umiejetnosc = e.umiejetnosc;
  // Darmowy poziom umiejętności: grupa albo jedna umiejętność.
  if (rodzaj === "kosztRozwoju" && e.cel === "darmowyPoziom" && e.umiejetnosc) w.umiejetnosc = e.umiejetnosc;
  // Komenda: koszt właściciela (pusty = Akcja).
  if (rodzaj === "komenda" && KOSZTY_KOMENDY.includes(e.koszt)) w.koszt = e.koszt;
  // Efekt dla Zwierzęcego Towarzysza (tylko przy rodzaju, który ten tryb dopuszcza).
  if (TOWARZYSZ_EFEKTU[e.towarzysz]?.includes(rodzaj)) w.towarzysz = e.towarzysz;
  if (rodzaj === "darmowe" && ZASOBY[e.zasob]) w.zasob = e.zasob;
  if (maNaPoziom(e) && e.naPoziom && !(e.zaKazde && maZaKazde(e))) w.naPoziom = e.naPoziom;
  if (rodzaj === "obrazenia") w.typ = e.typ;
  if (rodzaj === "zamiana") {
    if (e.atrybut || !e.umiejetnosc) w.atrybut = e.atrybut;
    else w.umiejetnosc = e.umiejetnosc;
  }
  // Atrybut podany wprost w opisie atutu (inny niż atrybut nowej umiejętności).
  if (rodzaj === "zamianaUmiejetnosci" && e.atrybut) w.atrybut = e.atrybut;
  if (maWarunekAtaku(e) && e.atak) w.atak = e.atak;
  // Reakcja, która jest Atakiem Okazyjnym (Kontra, Bum) albo atakiem za Reakcję (Pikujący Sokół).
  if (rodzaj === "reakcja" && ATAKI_REAKCJI.includes(e.atak)) w.atak = e.atak;
  if (rodzaj === "pula") {
    if (w.atak === "celowanie" && e.prog > 0) w.prog = e.prog;
    if (e.rodzajBroni && maRodzajBroniPuli(e)) w.rodzajBroni = e.rodzajBroni;
  }
  if (rodzaj === "poteznyAtak" && e.cel === "pelnaSila" && e.rodzajBroni) w.rodzajBroni = e.rodzajBroni;
  if (rodzaj === "bron" && e.rodzajBroni) w.rodzajBroni = e.rodzajBroni;
  // Działanie broni i stan po trafieniu tylko przy broni o tej nazwie (Dotknięty Mgłą: Rogi).
  if (["bron", "stan"].includes(rodzaj) && e.nazwaBroni) w.nazwaBroni = e.nazwaBroni;
  // Czyste Cięcia: za ile Przebić jeden raz (1 to domyślne, więc bez pola).
  if (rodzaj === "bron" && e.cel === "penetracjaPrzebic" && e.coIlePrzebic > 1) w.coIlePrzebic = e.coIlePrzebic;
  // Zasięg broni białej tylko dla broni tego rodzaju (Ciężka Kawaleria).
  if (rodzaj === "statystyka" && e.cel === "zasiegWrecz" && e.rodzajBroni) w.rodzajBroni = e.rodzajBroni;
  if (rodzaj === "stan") {
    if (e.typ) w.typ = e.typ;
    if (e.prog > 0) w.prog = e.prog;
    if (e.rodzajBroni) w.rodzajBroni = e.rodzajBroni;
    if (e.coIlePrzebic > 0) w.coIlePrzebic = e.coIlePrzebic;
    if (e.cel === "unieruchomienie" && e.silaUnieruchomienia) w.silaUnieruchomienia = e.silaUnieruchomienia;
  }
  if (rodzaj === "zamianaUmiejetnosci") {
    w.umiejetnosc = e.umiejetnosc;
    if (e.rodzajBroni) w.rodzajBroni = e.rodzajBroni;
    if (e.nazwaBroni) w.nazwaBroni = e.nazwaBroni;
    if (e.wOkrzyku) w.wOkrzyku = true;
  }
  // „zawsze: false” tylko tam, gdzie działa (stała premia: tylko w atucie); inaczej budowanie by go odrzuciło.
  if (e.zawsze === false && maZawsze(e, { cecha })) {
    w.zawsze = false;
    // Automatyczny warunek tylko przy „zawsze: false”; warunek celu tylko przy efektach okna ataku.
    if (WARUNKI_GDY[e.gdy] && (!WARUNKI_GDY[e.gdy].cel || maGdyCelu(e)) && (rodzaj !== "ulga" || WARUNKI_GDY[e.gdy].pamiec)) w.gdy = e.gdy;
  }
  // Pozycja listy akcji z warunkiem pamięci walki albo samej postaci (lista podświetla przycisk); działa bez „zawsze: false”.
  const g = WARUNKI_GDY[e.gdy];
  if (["darmowe", "reakcja"].includes(rodzaj) && g && !g.cel && !g.zaklecie && !g.stan) w.gdy = e.gdy;
  // Zawężenie efektu magii do formy, grupy, rodzaju albo nazwy zaklęcia.
  if (maZawezenieZaklec(e)) for (const k of ZAWEZENIA_ZAKLEC) if (e[k]?.trim()) w[k] = e[k].trim();
  if (e.opis) w.opis = e.opis;
  if (e.zaKazde && ["pula", "bron", "statystyka"].includes(rodzaj)) {
    w.zaKazde = e.zaKazde;
    if (e.coIle > 1) w.coIle = e.coIle;
  }
  // Darmowe Celowanie may grow too (Prowadzący do Celu), like the check in pola.mjs.
  if (e.rosnie && (!BEZ_LICZBY.includes(rodzaj) || (rodzaj === "darmowe" && e.cel === "celowanie"))) w.rosnie = true;
  return w;
}

/** `domyslny`: koniec efektu, który typ ma bez wpisu w pliku (okrzyk inny niż reszta). */
function czasowyDoPliku(c, domyslny = "turaCelu") {
  if (!maCzasowy(c)) return undefined;
  const w = {};
  if (c.nazwa) w.nazwa = c.nazwa;
  w.tury = c.tury;
  if ((c.koniec ?? domyslny) !== domyslny) w.koniec = c.koniec;
  if ((c.coIle ?? 1) !== 1) w.coIle = c.coIle;
  if (c.efekty?.length) w.efekty = c.efekty.map(e => efektDoPliku(e));
  if (c.stany?.length) w.stany = c.stany.map(s => ({ stan: s.stan, poziom: s.poziom, ...(s.stan === "krwawienie" && { tury: s.tury }), ...(s.rosnie && { rosnie: true }),
    ...(s.stan === "unieruchomienie" && s.silaUnieruchomienia && { silaUnieruchomienia: s.silaUnieruchomienia }),
    // Siła Unieruchomienia zapisana w stanie: liczba, wzrost za „Ile razy” i dodawanie do istniejącego stanu.
    ...(STANY[s.stan]?.koniec === "wyzwolenie" && s.sila > 0 && { sila: s.sila }), ...(STANY[s.stan]?.koniec === "wyzwolenie" && s.silaRosnie > 0 && { silaRosnie: s.silaRosnie }),
    ...(s.stan === "unieruchomienie" && s.silaDodaj && { silaDodaj: true }), ...(s.stan === "krwawienie" && s.podnosi && { podnosi: true }) }));
  // Obrażenia razy atrybut używającego albo poziom stanu celu i pozycja tylko przy celu z tyloma poziomami stanu.
  if (c.obrazenia?.length) w.obrazenia = c.obrazenia.map(o => ({ typ: o.typ, wartosc: o.wartosc, ...(o.rosnie && { rosnie: true }), ...(o.nieuniknione && { nieuniknione: true }),
    ...(o.naPoziom && { naPoziom: o.naPoziom }), ...(o.zaStanCelu && { zaStanCelu: o.zaStanCelu }),
    ...(o.gdyStanCelu && { gdyStanCelu: o.gdyStanCelu }), ...(o.gdyStanCelu && o.gdyPoziomCelu > 0 && { gdyPoziomCelu: o.gdyPoziomCelu }),
    ...(o.pozycja && { pozycja: o.pozycja }) }));
  // Jednorazowy znacznik, powtórne „Nałóż” i efekt bez liczb (rules/znaczniki.mjs).
  if (c.jednorazowy) w.jednorazowy = c.jednorazowy;
  if (c.wielokrotny) w.wielokrotny = true;
  if (c.znacznik) w.znacznik = true;
  // Zdejmowanie stanów przy nałożeniu i czas trwania do końca zaklęcia, walki albo stanu (rules/efekty-rodzaje.mjs).
  if (c.zdejmij?.length) w.zdejmij = c.zdejmij.map(z => ({ stan: z.stan, ...(z.poziom && { poziom: z.poziom }), ...(z.rosnie && { rosnie: true }) }));
  // Podniesienie poziomów stanów celu (Przeklinający Wrogów).
  if (c.podnies?.length) w.podnies = c.podnies.map(z => ({ stan: z.stan, poziom: z.poziom, ...(z.rosnie && { rosnie: true }) }));
  if (c.trwaDo) w.trwaDo = c.trwaDo;
  if (c.trwaZeStanem) w.trwaZeStanem = c.trwaZeStanem;
  // Warunek celu przy użyciu (rules/wymagania-celu.mjs).
  if (c.wymagaCelu) w.wymagaCelu = c.wymagaCelu;
  if (c.wymagaPoziomu) w.wymagaPoziomu = c.wymagaPoziomu;
  // Skrypty działające u celu, dopóki trwa efekt (Litanie).
  if (c.skrypty?.length) w.skrypty = [...c.skrypty];
  return w;
}

/** Wybuch Petardy (receptura): tylko podane liczby; lista z jedną liczbą wraca jako jedna liczba. Pusty: bez pola. */
function wybuchDoPliku(v) {
  if (!v || typeof v !== "object") return undefined;
  const liczby = l => lista(l).length === 1 ? l[0] : lista(l);
  const w = {};
  if (lista(v.obrazenia).length) w.obrazenia = liczby(v.obrazenia);
  if (v.typ && v.typ !== "fizyczne") w.typ = v.typ;
  if (v.penetracja) w.penetracja = v.penetracja;
  if (lista(v.razy).length) w.razy = liczby(v.razy);
  if (lista(v.tury).length) w.tury = liczby(v.tury);
  return w.obrazenia !== undefined || w.razy !== undefined || w.tury !== undefined ? w : undefined;
}

/**
 * Skutki obszaru (receptura, zaklęcia): tylko niepuste listy, każdy skutek z polami swojego rodzaju (poziom 1 pominięty).
 * Bez żadnego skutku: bez pola.
 */
function skutkiObszaruDoPliku(v) {
  const s = skutkiDoFlagi(v);
  if (!s) return undefined;
  const w = {};
  for (const m of MOMENTY_SKUTKOW) {
    if (s[m]) w[m] = s[m].map(({ poziom, ...x }) => (x.stan && poziom !== 1 ? { ...x, poziom } : x));
  }
  if (s.raz) w.raz = true;
  if (s.razWRundzie) w.razWRundzie = true;
  return w;
}

/** Umiejętności startowe do pliku: { umiejętność: poziom }. Wpisana dwa razy: liczy się wyższy poziom. */
function umiejetnosciDoPliku(v) {
  const u = {};
  for (const x of lista(v)) u[x.umiejetnosc] = Math.max(u[x.umiejetnosc] ?? 0, x.poziom);
  return u;
}

function poczatekDoPliku(p) {
  if (!maPoczatek(p)) return undefined;
  return {
    ...(p.sakiewka && { sakiewka: p.sakiewka, gryfy: p.gryfy ?? 0, grosze: p.grosze ?? 0 }),
    ...(p.zakupy && { zakupy: p.zakupy, limitGryfow: p.limitGryfow ?? 0 }),
    ...(lista(p.umiejetnosci).length && { umiejetnosci: umiejetnosciDoPliku(p.umiejetnosci) }),
    ...(p.bezEkwipunku && { bezEkwipunku: true }),
    ...(p.bezUmiejetnosciStanu && { bezUmiejetnosciStanu: true }),
    ...Object.fromEntries(["daje", "zabiera", "atuty", "zabieraAtuty", "slowa"].map(k => [k, lista(p[k]).filter(Boolean)]).filter(([, v]) => v.length)),
    ...(lista(p.atrybuty).length && { atrybuty: Object.fromEntries(p.atrybuty.map(a => [a.atrybut, a.poziom])) }),
    ...(p.zaklecia > 0 && { zaklecia: p.zaklecia, ...(lista(p.rodzajeZaklec).length && { rodzajeZaklec: p.rodzajeZaklec }) }),
    ...(p.drugiWybor && { drugiWybor: p.drugiWybor, ...(lista(p.bezOpcji).filter(Boolean).length && { bezOpcji: p.bezOpcji.filter(Boolean) }) })
  };
}

/**
 * Wpisy listy z poziomów archetypu albo typu i z poziomów jego dróg (Mazari): `zPoziomu(p)` daje obiekt albo listę
 * obiektów (bez nich: nic), a każdy dostaje `odPoziomu` i przy drodze `droga`.
 */
function wpisyPoziomow(s, zPoziomu) {
  const wpisy = (p, gdzie) => [zPoziomu(p)].flat().filter(Boolean).map(x => ({ ...x, ...gdzie }));
  return [
    ...lista(s.poziomy).flatMap((p, i) => wpisy(p, { odPoziomu: i + 1 })),
    ...lista(s.drogi).flatMap(d => lista(d.poziomy).flatMap(p => wpisy(p, { odPoziomu: p.poziom, droga: d.nazwa })))
  ];
}

/** Nagłówek z pól opisanych w POLA: od nazw pól w `system` do nazw w pliku. */
function naglowekZPol(typ, s) {
  const w = {};
  for (const [k, def] of Object.entries(POLA[typ])) {
    let v = s[def.pole ?? k];
    if (def.typ === "efekty") {
      v = def.poziomy
        ? wpisyPoziomow(s, p => lista(p.efekty).map(e => efektDoPliku(e, { cecha: true })))
        : [...lista(v).map(e => efektDoPliku(e, { cecha: !!def.cecha })),
          // Plemię: efekty cech do wyboru z polem „opcja” (nazwa cechy); cecha na postaci ma przełącznik sytuacji.
          ...(def.plemie ? lista(s.wybory).flatMap(w => lista(w.opcje).flatMap(o => lista(o.efekty).map(e => ({ ...efektDoPliku(e, { cecha: true }), opcja: o.nazwa })))) : [])];
    } else if (def.typ === "czasowy") v = czasowyDoPliku(v, def.koniec);
    else if (def.typ === "wybuch") v = wybuchDoPliku(v);
    else if (def.typ === "skutkiObszaru") v = skutkiObszaruDoPliku(v);
    // Punkty emocji (wymagana Moc Emanacji złożonej, Moc z Pieśni Barda): tylko emocje z punktami („{ smutek: 1, gniew: 1 }”).
    else if (def.typ === "punktyEmocji") {
      v = Object.fromEntries(Object.entries(v ?? {}).filter(([, n]) => n > 0));
      if (!Object.keys(v).length) continue;
    }
    // Archetyp i typ: efekt nakładany na cel i skrypt z każdego poziomu (także drogi), który go ma, z numerem poziomu
    // („coIle” liczy tylko atak bronią albo atutem). Numer i droga idą na początek wpisu, żeby plik dało się czytać.
    else if (def.typ === "czasowePoziomow") {
      v = wpisyPoziomow(s, p => {
        const c = czasowyDoPliku(p.czasowy);
        if (c) delete c.coIle;
        return c;
      }).map(({ odPoziomu, droga, ...c }) => ({ odPoziomu, ...(droga && { droga }), ...c }));
    } else if (def.typ === "skryptyPoziomow") v = wpisyPoziomow(s, p => p.skrypt ? { skrypt: p.skrypt } : null);
    else if (def.typ === "przedmiotyPoziomow") v = wpisyPoziomow(s, p => lista(p.przedmioty).filter(Boolean).length ? { przedmioty: lista(p.przedmioty).filter(Boolean) } : null);
    // Obszar zaklęcia: tylko z kształtem; szerokość tylko przy linii, liczby pól i części oraz wybór tylko niepuste.
    else if (def.typ === "obszar") {
      if (!KSZTALTY_ZAKLEC[v?.ksztalt]) continue;
      v = { ksztalt: v.ksztalt, metry: v.metry ?? 0, ...(v.zaWzmocnienie && { zaWzmocnienie: v.zaWzmocnienie }),
        ...(v.zaPrzesycenie && { zaPrzesycenie: v.zaPrzesycenie }), ...(v.ksztalt === "linia" && v.szerokosc && { szerokosc: v.szerokosc }),
        ...(v.ksztalt === "linia" && v.szerokoscZaPrzesycenie && { szerokoscZaPrzesycenie: v.szerokoscZaPrzesycenie }),
        ...(v.pola && { pola: v.pola }), ...(v.polaZaWzmocnienie && { polaZaWzmocnienie: v.polaZaWzmocnienie }),
        ...(v.czesci && { czesci: v.czesci }), ...(v.czesciZaWzmocnienie && { czesciZaWzmocnienie: v.czesciZaWzmocnienie }),
        ...(v.czesciPodwaja && { czesciPodwaja: true }), ...(v.wybor && { wybor: true }), ...(v.czeka && { czeka: true }), ...(v.dla && { dla: v.dla }) };
    }
    else if (def.typ === "warunkiPoziomow") v = wpisyPoziomow(s, p => p.warunek?.trim() ? { warunek: p.warunek.trim() } : null);
    else if (def.typ === "poczatek") v = poczatekDoPliku(v);
    else if (def.typ === "umiejetnosci") {
      v = umiejetnosciDoPliku(v);
      if (!Object.keys(v).length) continue;
    } else if (def.typ === "premie") v = lista(v).map(({ umiejetnosc, nazwa, wartosc }) => ({ umiejetnosc, nazwa, wartosc }));
    else if (def.typ === "nazwy") v = lista(v).filter(Boolean);
    // Premie broni do zaznaczenia w oknie ataku: pozycje bez nazwy i bez kości pomija też okno ataku.
    else if (def.typ === "modyfikatory") v = lista(v).filter(m => m.nazwa).map(({ nazwa, wartosc }) => ({ nazwa, wartosc }));
    else if (def.typ === "wyborEkwipunku") v = lista(v).map(({ nazwa, gdy, opcje }) => ({ nazwa, ...(gdy && { gdy }), opcje }));
    // Przy recepturze ilość to sztuki, które postać ma przy sobie.
    if (typ === "receptura" && k === "ilosc") continue;
    // Plecak i pas to miejsce na karcie tej postaci, a nie treść rzeczy.
    if (typ === "przedmiot" && k === "miejsce" && ["plecak", "pas"].includes(v)) v = "podreczny";
    if (v === undefined || v === null || (pusta(v) && !POLA_ZAWSZE[typ]?.includes(k))) continue;
    w[k] = v;
  }
  return w;
}

function poziomDoPliku(p, numer, znaki, usuniete) {
  const opis = opisDoPliku(p.opis, usuniete);
  if (!p.nazwa && !opis) return "";
  return `${znaki} Poziom ${numer} – ${jednaLinia(p.nazwa)}\n\n${opis}`.trim();
}

const BEZ_CO_ILE = "„coIle” w efekcie nakładanym na cel działa tylko w broni i atucie, więc plik go pomija";

/** Treść archetypu albo typu: opis, poziomy i drogi pod nagłówkami, jak w content/archetypy/. */
function trescPoziomow(s, ostrzezenia, usuniete) {
  const czesci = [opisDoPliku(s.opis, usuniete)];
  for (const [i, p] of lista(s.poziomy).entries()) {
    czesci.push(poziomDoPliku(p, i + 1, "##", usuniete));
    if (maCzasowy(p.czasowy) && (p.czasowy.coIle ?? 1) !== 1) ostrzezenia.push(`poziom ${i + 1}: ${BEZ_CO_ILE}`);
  }
  for (const d of lista(s.drogi)) {
    czesci.push(`## Droga – ${jednaLinia(d.nazwa)}`, opisDoPliku(d.opis, usuniete));
    for (const p of lista(d.poziomy)) {
      czesci.push(poziomDoPliku(p, p.poziom, "###", usuniete));
      if (maCzasowy(p.czasowy) && (p.czasowy.coIle ?? 1) !== 1) ostrzezenia.push(`droga „${d.nazwa}”, poziom ${p.poziom}: ${BEZ_CO_ILE}`);
    }
  }
  return czesci.filter(Boolean).join("\n\n");
}

/** Treść plemienia: opis, cechy i cechy do wyboru pod nagłówkami, jak w content/plemiona/. */
function trescPlemienia(s, usuniete) {
  const cecha = (znaki, nazwa, opis) => `${znaki} ${jednaLinia(nazwa)}\n\n${opisDoPliku(opis, usuniete)}`.trim();
  return [
    opisDoPliku(s.opis, usuniete),
    ...lista(s.cechy).filter(c => c.nazwa || c.opis).map((c, i) => {
      if (!c.nazwa) throw new Error(`cecha plemienna nr ${i + 1} nie ma nazwy`);
      return cecha("##", `Cecha – ${c.nazwa}`, c.opis);
    }),
    ...lista(s.wybory).flatMap(w => [cecha("##", `Wybór – ${w.nazwa}`, w.opis), ...lista(w.opcje).map(o => cecha("###", o.nazwa, o.opis))])
  ].filter(Boolean).join("\n\n");
}

/** Czego z karty bestii plik nie przenosi, a co ktoś ustawił. */
function ostrzezeniaBestii(s, items, portret, zeton) {
  const w = [];
  const pole = (nazwa, wartosc) => { if (!pusta(wartosc)) w.push(`${nazwa} nie ma miejsca w pliku i została pominięta`); };
  for (const [k, u] of Object.entries(s.umiejetnosci ?? {})) pole(`umiejętność „${k}” (poziom albo premia stała)`, u.poziom || u.bonus);
  for (const [k, a] of Object.entries(s.atrybuty ?? {})) pole(`poprawka atrybutu „${k}”`, a.mod);
  for (const k of ["obrona", "zaslona", "parowanie", "unik", "hart", "zwinnosc", "odskok", "zdrowie", "zatrucie", "ruch"]) {
    const x = s[k] ?? {};
    pole(`poprawka „${k}”`, [x.mod || 0, ...lista(x.bonusy), ...lista(x.atrybuty), ...lista(x.warunkowe)].filter(Boolean));
  }
  pole("poprawka ataku", s.bestia?.modAtaku || s.walka?.modAtaku);
  pole("poprawka Biegu", s.walka?.biegMod);
  pole("poprawka obrażeń", s.bestia?.modObrazen);
  pole("lista właściwości ataku", s.walka?.wlasciwosci);
  pole("lista specjalnych rzutów", s.specjalneRzuty);
  for (const [k, m] of Object.entries(s.modyfikatory ?? {})) pole(`poprawka „${k}”`, m);
  if (s.ruch?.sposob && s.ruch.sposob !== "krzepa") w.push("sposób liczenia Ruchu inny niż z Krzepy został pominięty");
  if (s.zdrowie?.sposob && s.zdrowie.sposob !== "bestia") w.push("sposób liczenia Życia inny niż dla bestii został pominięty");
  for (const i of items) {
    if (i.type !== "cecha") w.push(`„${i.name}”: plik bestii mieści tylko cechy i akcje dodatkowe, a nie inne przedmioty`);
    if (i.type === "cecha" && i.system?.kosztAkcji && i.system?.rodzaj !== "akcja") w.push(`cecha „${i.name}”: koszt akcji działa tylko w Akcjach dodatkowych i został pominięty`);
    if (i.type === "cecha" && (i.system?.wymagania || i.system?.koszt)) w.push(`cecha „${i.name}”: koszt i wymagania nie mają miejsca w pliku bestii`);
  }
  if (zeton && (zeton.width !== 1 || zeton.height !== 1)) w.push(`rozmiar żetonu ${zeton.width}×${zeton.height} nie ma miejsca w pliku, w Podręczniku będzie 1×1`);
  if (zeton?.img && zeton.img !== portret) w.push("osobny obraz żetonu nie ma miejsca w pliku, żeton dostanie obrazek z portretu");
  return w;
}

function naglowekBestii(s, items, obrazek, usuniete) {
  const b = s.bestia ?? {};
  const w = { typBestii: b.typ ?? "", wystepowanie: b.wystepowanie ?? "", trudnosc: b.trudnosc ?? 0 };
  w.atrybuty = Object.fromEntries(Object.keys(ATRYBUTY).map(k => [k, s.atrybuty?.[k]?.wartosc ?? 0]).filter(([, v]) => v));
  Object.assign(w, { akcje: b.akcje ?? 2, reakcje: b.reakcje ?? 1, pancerz: s.pancerz?.mod ?? 0, odpornosc: s.odpornosc?.mod ?? 0 });
  const premie = Object.entries(s.umiejetnosci ?? {}).flatMap(([umiejetnosc, u]) =>
    lista(u.bonusy).map(({ nazwa, wartosc }) => ({ umiejetnosc, nazwa, wartosc })));
  if (premie.length) w.premie = premie;
  const cechy = items.filter(i => i.type === "cecha").map(i => {
    const img = obrazek(i.img, IKONA_PRZEDMIOTU, i.name);
    const rodzaj = i.system?.rodzaj ?? "bojowa";
    // Efekty, warunek, skrypt, efekt nakładany i koszt akcji: te same pola co w pliku atutu.
    const pola = naglowekZPol("cecha", i.system ?? {});
    const dzialanie = Object.fromEntries(POLA_CECHY_BESTII.filter(k => k in pola && (k !== "kosztAkcji" || rodzaj === "akcja")).map(k => [k, pola[k]]));
    return { nazwa: jednaLinia(i.name), rodzaj, ...dzialanie, ...(img && { img }), opis: opisDoPliku(i.system?.opis, usuniete) };
  });
  const dwa = cechy.find((c, i) => cechy.findIndex(x => x.nazwa === c.nazwa) !== i);
  if (dwa) throw new Error(`dwie cechy mają tę samą nazwę „${dwa.nazwa}”. Zmień jedną z nich`);
  if (cechy.length) w.cechy = cechy;
  return w;
}

/**
 * Wpis z Foundry → plik treści.
 * @param {{name: string, type: string, img?: string, system: object, items?: object[]}} wpis
 * @returns {{folder: string, plik: string, tresc: string, ostrzezenia: string[]} | {pominiety: string}}
 *   folder względem content/; dla typu to folder główny „archetypy” (podfolder wybiera import według archetypu)
 */
export function przedmiotNaPlik(wpis) {
  const ostrzezenia = [];
  const usuniete = new Set();
  let typ = wpis?.type;
  let s = wpis?.system ?? {};
  const nazwa = jednaLinia(wpis?.name);
  if (!nazwa) throw new Error("wpis nie ma nazwy");
  if (typ === "efekt") return { pominiety: "to efekt działający na postaci. Zapisz zaklęcie, okrzyk albo przedmiot, który go nakłada" };
  // Test ciągły przygotowuje MG na swoją sesję (ramka „Testy ciągłe” na karcie postaci); Podręcznik ich nie ma.
  if (typ === "ciagly") return { pominiety: "to test ciągły przygotowany przez MG na sesję. Podręcznik nie ma testów ciągłych, więc zostaje w Twoim świecie" };
  if (typ === "zdolnosc") {
    if (s.zrodlo) return { pominiety: "to kopia zdolności z archetypu albo typu. Przeciągnij do kompendium cały archetyp albo typ z karty postaci" };
    typ = "cecha";
    s = { ...s, rodzaj: "uzytkowa" };
    ostrzezenia.push("zdolność zapisana jako atut użytkowy bez kosztu: sprawdź w pliku „rodzaj” i „koszt”. Jeśli to zdolność z archetypu albo typu, usuń ten plik");
  }
  if (!Object.hasOwn(FOLDERY, typ ?? "")) return { pominiety: `rodzaju „${typ}” nie ma w Podręczniku` };

  const obrazek = (img, domyslny, czyj = "") => {
    if (!img || img === domyslny || img === IKONA_PRZEDMIOTU) return undefined;
    if (/^(icons|systems\/tales-of-eleora)\/[^:\\]*\.(webp|svg|png|jpg)$/.test(img) && !img.includes("..")) return img;
    ostrzezenia.push(`${czyj && `cecha „${czyj}”: `}obrazka „${img}” inni gracze nie mają, więc wstawiam domyślny. Wybierz ikonę z Foundry`);
    return undefined;
  };
  const zRodzaju = typ === "receptura" && wpis.img === RODZAJE_RECEPTUR[s.rodzaj]?.ikona;
  const img = zRodzaju ? undefined : obrazek(wpis.img, typ === "bestia" ? IKONA_BESTII : IKONY_PRZEDMIOTOW[typ]);
  const naglowek = { typ, nazwa, ...(img && { img }) };
  let opis;
  if (typ === "bestia") {
    const items = lista(wpis.items);
    Object.assign(naglowek, naglowekBestii(s, items, obrazek, usuniete));
    ostrzezenia.push(...ostrzezeniaBestii(s, items, wpis.img, wpis.zeton));
    opis = opisDoPliku(s.opis?.tekst, usuniete);
  } else {
    Object.assign(naglowek, naglowekZPol(typ, s));
    opis = typ === "archetyp" || typ === "typ" ? trescPoziomow(s, ostrzezenia, usuniete)
      : typ === "plemie" ? trescPlemienia(s, usuniete) : opisDoPliku(s.opis, usuniete);
    if (typ === "bron" && (s.modyfikatory ?? []).some(m => !m.nazwa && m.wartosc)) ostrzezenia.push("modyfikator broni bez nazwy pominięty: nadaj mu nazwę i zapisz jeszcze raz");
    if (typ === "bron" && s.amunicja) ostrzezenia.push(`amunicja ${s.amunicja} to liczba z chwili zapisu: sprawdź w pliku, z iloma sztukami broń ma trafiać do gracza`);
    if (typ === "przedmiot" && s.ilosc !== 1) ostrzezenia.push(`ilość ${s.ilosc} to liczba z chwili zapisu: sprawdź ją w pliku`);
    if (typ === "przedmiot" && s.pakiet?.length) ostrzezenia.push(`rzeczy przeciągnięte do pakietu nie mają miejsca w pliku: ${s.pakiet.map(r => r.name).join(", ")}. Wpisz ich nazwy w polu „zawartosc”, a każda musi mieć własny wpis`);
    if (typ === "stan" || typ === "plemie") ostrzezenia.push("jeśli wpis pochodzi z karty postaci, usuń z pliku umiejętności, które wybrał gracz, i przywróć pola wyboru");
    if (typ === "bron" && s.bezBroni) ostrzezenia.push("oznaczenie „atak bez broni” nie ma miejsca w pliku");
  }
  if (usuniete.size) ostrzezenia.push(`z opisu zniknęło: ${[...usuniete].join(", ")}. Sprawdź, czy tekst nadal jest czytelny`);
  const surowe = JSON.stringify([s, wpis.items ?? []]);
  if (/<img\b/i.test(surowe)) ostrzezenia.push("w opisie jest obrazek: sprawdź, czy inni gracze też go zobaczą");
  if (/@(UUID|Embed|Compendium)\[(?!(Compendium\.)?tales-of-eleora)|@(Item|Actor|JournalEntry|RollTable|Macro|Scene)\[/i.test(surowe)) ostrzezenia.push("w opisie jest odnośnik do Twojego świata, u innych graczy nie zadziała");

  let folder = FOLDERY[typ];
  if (typ === "receptura") folder += `/${RODZAJE_RECEPTUR[s.rodzaj]?.folder ?? "inne"}`;
  if (typ === "archetyp") folder += `/${nazwaPliku(nazwa)}`;
  // Arkana: Słowo Mocy do folderu swojej grupy, formuła do folderu formuł.
  if (typ === "formula") folder += `/${FOLDER_FORMUL.folder}`;
  if (typ === "slowo") {
    if (!GRUPY_SLOW[s.grupa]) throw new Error(`Słowo Mocy nie ma grupy („${s.grupa ?? ""}”), więc nie wiadomo, do którego folderu content/arkana/ trafi. Weź słowo z kompendium „Arkana” albo dopisz plik ręcznie`);
    folder += `/${s.grupa}`;
  }
  // Wiara: modlitwa i litania do folderu swojego rodzaju (Inwokacje, Błogosławieństwa, Litanie Klątwy…).
  if (typ === "modlitwa" || typ === "litania") {
    const rodzaj = typ === "litania" ? s.rodzajLitanii : s.rodzajModlitwy;
    const podfolder = folderWiary(typ, rodzaj);
    if (!podfolder) throw new Error(`${typ === "litania" ? "Litania" : "Modlitwa"} nie ma rodzaju („${rodzaj ?? ""}”), więc nie wiadomo, do którego folderu content/wiara/ trafi. Ustaw rodzaj w oknie przedmiotu albo weź wpis z kompendium „Wiara”`);
    folder += `/${podfolder}`;
  }
  // Dzika Magia: Emanacja do folderu swojej emocji (Gniew, Wstręt…).
  if (typ === "emanacja") {
    if (!EMOCJE[s.emocja]) throw new Error(`Emanacja nie ma emocji („${s.emocja ?? ""}”), więc nie wiadomo, do którego folderu content/dzika-magia/ trafi. Ustaw emocję w oknie przedmiotu albo weź wpis z kompendium „Dzika Magia”`);
    folder += `/${s.emocja}`;
    if (s.przypisanyPoziom) ostrzezenia.push(`przypisany poziom ${s.przypisanyPoziom} wybiera gracz na karcie, więc plik go nie zapisuje`);
  }
  // Pieśń Barda do folderu Pieśni.
  if (typ === "piesn") folder += `/${FOLDER_PIESNI.folder}`;
  const tresc = `---\n${yaml.dump(naglowek, { lineWidth: -1, quotingType: '"', noRefs: true })}---\n${opis}\n`;
  return { folder, plik: typ === "archetyp" ? "_archetyp.md" : `${nazwaPliku(nazwa)}.md`, tresc, ostrzezenia };
}

/** Pliki treści: [{ sciezka względem content/, naglowek }]. Plik z błędem pomijamy, zgłosi go build-packs. */
function istniejace(tresc) {
  const wynik = [];
  for (const w of fs.readdirSync(tresc, { withFileTypes: true, recursive: true })) {
    if (!w.isFile() || !w.name.endsWith(".md")) continue;
    const pelna = path.join(w.parentPath, w.name);
    try { wynik.push({ sciezka: path.relative(tresc, pelna).replace(/\\/g, "/"), naglowek: rozbierz(fs.readFileSync(pelna, "utf8")).naglowek }); } catch { /* zgłosi build-packs */ }
  }
  return wynik;
}

/**
 * Dokument do porównania, czy plik coś zmienia: bez identyfikatorów zależnych od ścieżki i bez pustych pól,
 * bo pole puste i pominięte znaczą to samo (poza POLA_ZAWSZE).
 */
export function doPorownania({ name, type, img, system, items = [] }) {
  const zawsze = (POLA_ZAWSZE[type] ?? []).map(k => POLA[type][k].pole ?? k);
  const pola = type === "bestia" ? system : Object.fromEntries(Object.entries(system).filter(([k, v]) => zawsze.includes(k) || !pusta(v)));
  return { name, img, system: pola, items: items.map(i => ({ name: i.name, img: i.img, system: i.system })) };
}

/**
 * Zapisuje wpisy do plików treści.
 * @param {object} dane  zawartość pliku z Foundry
 * @param {{tresc?: string, nadpisz?: boolean}} [opcje]  tresc: katalog content/
 * @returns {{zapisane: string[], bezZmian: string[], pominiete: string[], bledy: string[], ostrzezenia: string[]}}
 */
export function importuj(dane, { tresc = TRESC, nadpisz = false } = {}) {
  if (dane?.format !== FORMAT_EKSPORTU || !Array.isArray(dane.wpisy)) throw new Error("to nie jest plik zapisany w Foundry poleceniem „Zapisz do pliku dla Podręcznika”");
  if (dane.wersja !== WERSJA_EKSPORTU) throw new Error(`plik ma wersję ${dane.wersja}, a ten skrypt czyta wersję ${WERSJA_EKSPORTU}. Zaktualizuj system w Foundry albo projekt`);
  const r = { zapisane: [], bezZmian: [], pominiete: [], bledy: [], ostrzezenia: [] };
  const pliki = istniejace(tresc);
  const nowe = new Set();
  // Archetypy najpierw: typ trafia do folderu swojego archetypu, który może być w tym samym pliku.
  const wpisy = [...dane.wpisy].sort((a, b) => (b?.type === "archetyp") - (a?.type === "archetyp"));
  for (const wpis of wpisy) {
    const kto = `„${jednaLinia(wpis?.name) || "(bez nazwy)"}”`;
    try {
      const p = przedmiotNaPlik(wpis);
      if (p.pominiety) { r.pominiete.push(`${kto}: ${p.pominiety}`); continue; }
      const { naglowek } = rozbierz(p.tresc);
      let { folder } = p;
      if (naglowek.typ === "typ") {
        const archetyp = pliki.find(x => x.naglowek.typ === "archetyp" && x.naglowek.nazwa === naglowek.archetyp);
        if (!archetyp) throw new Error(`nie ma archetypu „${naglowek.archetyp ?? ""}”. Zapisz go razem z tym typem`);
        folder = path.posix.dirname(archetyp.sciezka);
      }
      const stary = pliki.find(x => x.naglowek.typ === naglowek.typ && tenSam(x.naglowek.nazwa, naglowek.nazwa)
        && (naglowek.typ !== "typ" || x.naglowek.archetyp === naglowek.archetyp)
        // Te same nazwy słów bywają w różnych grupach (Cięcie, Wygaszenie): słowo szukamy tylko w folderze jego grupy.
        && (naglowek.typ !== "slowo" || path.posix.dirname(x.sciezka) === folder));
      let sciezka = stary?.sciezka;
      if (!sciezka) {
        const { dir, name, ext } = path.posix.parse(`${folder}/${p.plik}`);
        const zajety = x => pliki.some(y => y.sciezka === x) || fs.existsSync(path.join(tresc, x));
        sciezka = `${dir}/${name}${ext}`;
        if (naglowek.typ === "archetyp") for (let n = 2; zajety(sciezka); n++) sciezka = `${dir}-${n}/${name}${ext}`;
        else for (let n = 2; zajety(sciezka); n++) sciezka = `${dir}/${name}-${n}${ext}`;
      }
      const cel = path.resolve(tresc, sciezka);
      if (!cel.startsWith(path.resolve(tresc) + path.sep)) throw new Error("plik wypadłby poza folder content/");
      const dokumentNowy = dokument(sciezka, rozbierz(p.tresc)); // sprawdza treść tak samo jak build-packs
      if (stary) {
        // Zdolność z karty nie ma rodzaju, kosztu ani wymagań, więc nigdy nie zastępuje gotowego atutu.
        if (wpis.type === "zdolnosc") { r.pominiete.push(`${kto}: atut o tej nazwie już jest w content/${sciezka}. Popraw go w pliku`); continue; }
        if (naglowek.typ === "archetyp" && stary.naglowek.nazwa !== naglowek.nazwa) throw new Error(`archetyp nazywa się w content/ „${stary.naglowek.nazwa}”. Jego typy wskazują go tą nazwą, więc popraw pisownię w Foundry`);
        if (nowe.has(sciezka)) { r.pominiete.push(`${kto}: w pliku z Foundry są dwa wpisy o tej nazwie, biorę pierwszy`); continue; }
        let dokumentStary = null;
        try { dokumentStary = dokument(sciezka, rozbierz(fs.readFileSync(cel, "utf8"))); } catch { /* zepsuty plik można nadpisać */ }
        if (dokumentStary && isDeepStrictEqual(doPorownania(dokumentStary), doPorownania(dokumentNowy))) { r.bezZmian.push(sciezka); nowe.add(sciezka); continue; }
        if (!nadpisz) { r.pominiete.push(`${kto}: taki wpis już jest w content/${sciezka}. Żeby go zastąpić, dodaj --nadpisz`); continue; }
        const { naglowek: n } = rozbierz(fs.readFileSync(cel, "utf8"));
        r.ostrzezenia.push(`${kto}: zastąpiono content/${sciezka} razem z komentarzami${n.sprawdz ? " i wartościami kontrolnymi „sprawdz”" : ""}. Poprzednią wersję pokaże git diff`);
        if (naglowek.typ === "receptura" && path.posix.dirname(sciezka) !== folder) r.ostrzezenia.push(`${kto}: zmienił się rodzaj, a plik został w starym folderze. Przenieś go do content/${folder}/`);
      }
      fs.mkdirSync(path.dirname(cel), { recursive: true });
      fs.writeFileSync(cel, p.tresc);
      nowe.add(sciezka);
      if (!stary) pliki.push({ sciezka, naglowek });
      r.zapisane.push(sciezka);
      r.ostrzezenia.push(...p.ostrzezenia.map(o => `${kto}: ${o}`));
    } catch (e) {
      r.bledy.push(`${kto}: ${e.message}`);
    }
  }
  return r;
}

function main() {
  const argumenty = process.argv.slice(2);
  const nieznana = argumenty.find(a => a.startsWith("--") && a !== "--nadpisz");
  const plik = argumenty.find(a => !a.startsWith("--"));
  if (!plik || nieznana) {
    console.error(`${nieznana ? `Nieznana opcja ${nieznana}. ` : ""}Użycie: npm run import-tresci -- <plik.json> [--nadpisz]`);
    process.exit(1);
  }
  let r;
  try {
    r = importuj(JSON.parse(fs.readFileSync(plik, "utf8")), { nadpisz: argumenty.includes("--nadpisz") });
  } catch (e) {
    console.error(`Nie udało się wczytać ${plik}: ${e.message}`);
    process.exit(1);
  }
  const pokaz = (tytul, wiersze) => { if (wiersze.length) console.log(`${tytul} (${wiersze.length}):\n- ${wiersze.join("\n- ")}\n`); };
  pokaz("Zapisane w content/", r.zapisane);
  pokaz("Bez zmian", r.bezZmian);
  pokaz("Pominięte", r.pominiete);
  pokaz("Do sprawdzenia", r.ostrzezenia);
  pokaz("Błędy, tych wpisów nie zapisałem", r.bledy);
  if (r.zapisane.length) console.log("Przejrzyj zmiany (git diff i nowe pliki), a potem uruchom npm run build-packs.");
  if (r.bledy.length) process.exitCode = 1;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
