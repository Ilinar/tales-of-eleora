/**
 * Efekty czasowe: Item „efekt” na postaci, który działa przez kilka tur i sam znika (np. zaklęcie: −4 Obrony na 2 tury).
 * Zaklęcie, okrzyk, receptura, atut, zdolność i broń opisują go w polu `czasowy` { nazwa, tury, efekty, stany, obrazenia }.
 * `obrazenia` (i leczenie) zadaje samo nałożenie, bez wpisu na postaci.
 * Część efektów, stanów i obrażeń może rosnąć z wynikiem (`rosnie`): mnoży ją liczba Zaliczeń, Wzmocnień albo przebić.
 * Bez globali Foundry (testy w Node).
 */
import { efektOkrzyku } from "./magia.mjs";
import { rozstrzygnijSpor } from "./starcie.mjs";
import { CELOWANIE_BEZ_LICZBY, OKNO_BEZ_LICZBY, LECZENIA } from "../config.mjs";

/** Rodzaje receptur, których Zatrucie zmniejsza `statystyka: zatrucieMikstur` (Perfekcyjne Podanie, Medycyna Węża). */
export const RODZAJE_ZATRUCIA_MIKSTUR = ["mikstura", "masc"];

/**
 * Rodzaje receptur, których Zatrucie nie wchodzi przy „Nałóż”: Oliwa (Wodraczeń) zatruwa Podpalonego na początku każdej
 * jego tury, a nie przy trafieniu.
 */
export const RODZAJE_BEZ_ZATRUCIA_PRZY_NALOZENIU = ["oliwa"];

/**
 * Zatrucie, które receptura dolicza celowi przy „Nałóż” (pole `zatrucie`). Przy miksturze i maści efekty
 * `statystyka: zatrucieMikstur` postaci, która preparat używa albo podaje, zmniejszają je o swoją wartość, nie poniżej 0.
 * @param {{zatrucie?: number, rodzaj?: string}} system  dane receptury
 * @param {object[]} [efekty]  efekty używającego (system.atuty)
 */
export function zatrucieReceptury(system = {}, efekty = []) {
  if (RODZAJE_BEZ_ZATRUCIA_PRZY_NALOZENIU.includes(system?.rodzaj)) return 0;
  const zatrucie = Math.max(0, Number(system?.zatrucie) || 0);
  if (!zatrucie || !RODZAJE_ZATRUCIA_MIKSTUR.includes(system.rodzaj)) return zatrucie;
  const mniej = (efekty ?? []).filter(e => e.rodzaj === "statystyka" && e.cel === "zatrucieMikstur" && e.zawsze !== false)
    .reduce((s, e) => s + (Number(e.wartosc) || 0), 0);
  return Math.max(0, zatrucie - mniej);
}

/**
 * Czy przedmiot ma co nałożyć na cel (efekty, stany, obrażenia i leczenie albo stany do zdjęcia). Znacznik bez liczb
 * (Łaska, Szepty) i jednorazowy znacznik testu albo obrony (rules/znaczniki.mjs) też coś nakładają: samą nazwę na postaci.
 */
export const maCzasowy = czasowy => !!(czasowy?.efekty?.length || czasowy?.stany?.length || czasowy?.obrazenia?.length
  || czasowy?.zdejmij?.length || czasowy?.podnies?.length || czasowy?.znacznik || czasowy?.jednorazowy === "test" || czasowy?.jednorazowy === "obrona"
  || czasowy?.skrypty?.length);

/**
 * Efekty z mnożnikiem `naPoziom` przeliczone na stałą wartość: liczy się atrybut rzucającego, nie celu.
 * Efekt, który wychodzi 0 (atrybut 0), odpada.
 * @param {object[]} efekty
 * @param {Record<string, number>} pule  pule atrybutów rzucającego (rules/atuty.mjs → puleAtrybutow)
 */
export function efektyRzucajacego(efekty = [], pule = {}) {
  return efekty.map(e => e.naPoziom ? { ...e, wartosc: e.wartosc * (Number(pule[e.naPoziom]) || 0), naPoziom: "", przeliczony: true } : e)
    .filter(e => !e.przeliczony || e.wartosc).map(({ przeliczony, ...e }) => e);
}

/**
 * Obrażenia efektu nakładanego z `naPoziom`: wartość razy atrybut używającego w chwili użycia (Rozerwanie: Siła).
 * @param {{wartosc: number, naPoziom?: string}[]} obrazenia
 * @param {Record<string, number>} pule  pule atrybutów używającego
 */
/**
 * Efekt nakładany z karty pozycji listy akcji `nazwa`: obrażenia z polem `pozycja` zostają tylko przy tej pozycji (dwie
 * Komendy jednego poziomu: Duszenie i Ugryzienie), a efekt dostaje nazwę pozycji. null, gdy nie zostaje nic do nałożenia.
 */
export function nakladanieDlaPozycji(d, nazwa = "") {
  if (!d || !(d.obrazenia ?? []).some(o => o.pozycja)) return d;
  const obrazenia = d.obrazenia.filter(o => !o.pozycja || o.pozycja === nazwa).map(({ pozycja, ...o }) => o);
  if (!obrazenia.length && !d.efekty?.length && !d.stany?.length) return null;
  return { ...d, obrazenia, nazwa: nazwa || d.nazwa };
}

export const obrazeniaRzucajacego = (obrazenia = [], pule = {}) => (obrazenia ?? [])
  .map(({ naPoziom, ...o }) => naPoziom ? { ...o, wartosc: (Number(o.wartosc) || 0) * (Number(pule[naPoziom]) || 0) } : o);

/**
 * Obrażenia efektu nakładanego zależne od celu, z jego poziomów stanów sprzed nałożenia: `zaStanCelu` mnoży wartość przez
 * poziom stanu (Litania Świętego Ognia: Podpalenie, Krwawe Gusła: Krwawienie, które jest już sumą poziomów, najwyżej 3),
 * a `dodatek` (premia do obrażeń zaklęć) dochodzi tylko, gdy cel ten stan ma; `gdyStanCelu` z `gdyPoziomCelu` zostawia
 * pozycję tylko przy celu z co najmniej tyloma poziomami (Rozszarpanie wilka: 3 poziomy Krwawienia). Wynik bez tych pól.
 * @param {object[]} obrazenia
 * @param {Record<string, number>} poziomy  stany celu (actor.stany)
 */
export function obrazeniaDlaCelu(obrazenia = [], poziomy = {}) {
  const poziom = id => Number(poziomy?.[id]) || 0;
  return (obrazenia ?? []).filter(o => !o.gdyStanCelu || poziom(o.gdyStanCelu) >= Math.max(1, Number(o.gdyPoziomCelu) || 0))
    .map(({ zaStanCelu, gdyStanCelu, gdyPoziomCelu, dodatek, ...o }) => zaStanCelu
      ? { ...o, wartosc: (Number(o.wartosc) || 0) * poziom(zaStanCelu) + (poziom(zaStanCelu) > 0 ? Number(dodatek) || 0 : 0) } : o);
}

/**
 * Wartości używającego dla `naPoziom` w efekcie nakładanym (config.WARTOSCI_UZYWAJACEGO): Parowanie, Zasłona
 * i połowa Zasłony w górę, z karty w chwili użycia. Dochodzą do pul atrybutów w efektyRzucajacego.
 * @param {{parowanie?: {wartosc: number}, zaslona?: {wartosc: number}}} system  dane używającego
 */
export function wartosciUzywajacego(system = {}) {
  const zaslona = Math.max(0, Number(system.zaslona?.wartosc) || 0);
  return { parowanie: Math.max(0, Number(system.parowanie?.wartosc) || 0), zaslona, zaslonaPolowa: Math.ceil(zaslona / 2),
    // Lojalność: Pancerz i Odporność celu podnoszą się do wartości rzucającego (efekt `statystykaCoNajmniej`).
    pancerz: Math.max(0, Number(system.pancerz?.wartosc) || 0), odpornosc: Math.max(0, Number(system.odpornosc?.wartosc) || 0) };
}

/**
 * Efekt po turze, która go odlicza (ktoOdlicza). `tury: 0` to efekt bez limitu. `swiezy`: nałożony w trakcie
 * tury postaci, która go ma, więc ta tura się jeszcze nie liczy (inaczej premia „na 1 turę” rzucona na siebie
 * od razu by znikła). Dotyczy tylko liczenia turami celu.
 * @returns {"bezZmian"|"minal"|{tury: number, swiezy: boolean}}
 */
export function poTurze({ tury = 0, swiezy = false } = {}) {
  if (swiezy) return { tury, swiezy: false };
  if (!(tury > 0)) return "bezZmian";
  return tury === 1 ? "minal" : { tury: tury - 1, swiezy: false };
}

/**
 * Kiedy efekt nakładany na cel się kończy (pole `koniec`):
 * - `turaCelu`: tury liczy postać, która ma efekt, na koniec swojej tury (Krwawienie, stany);
 * - `nastepnaTuraUzywajacego`: na początku tury tego, kto użył (okrzyk „do końca rundy”, „do początku twojej następnej tury”);
 * - `turaUzywajacego`: na koniec tury tego, kto użył („do końca twojej tury”);
 * - `turaBiezaca`: na koniec tury tego, kto ma turę w chwili użycia (reakcja w cudzej turze: Obrona, Pomocne
 *   Przeczucie). Przy nakładaniu zamienia się na `turaUzywajacego` z tą postacią jako liczącą (koniecPrzyUzyciu).
 */
export const KONIEC_EFEKTU = ["turaCelu", "nastepnaTuraUzywajacego", "turaUzywajacego", "turaBiezaca"];

/**
 * Koniec efektu i postać, której tura go odlicza, w chwili użycia. `turaBiezaca` liczy postać, która ma teraz turę
 * w walce; poza walką ten, kto użył.
 * @param {string} koniec   pole `koniec` efektu
 * @param {string} uzywajacy  uuid tego, kto użył
 * @param {string} [biezacy]  uuid postaci, która ma teraz turę („” poza walką)
 * @returns {{koniec: string, liczy: string}}
 */
export function koniecPrzyUzyciu(koniec = "turaCelu", uzywajacy = "", biezacy = "") {
  if (koniec !== "turaBiezaca") return { koniec, liczy: uzywajacy };
  return { koniec: "turaUzywajacego", liczy: biezacy || uzywajacy };
}

/**
 * Domyślny koniec efektu: okrzyk, Wezwanie, Doksologia i Emanacja (modlitwa, litania, emanacja) trwają do końca rundy,
 * czyli do początku następnej tury tego, kto ich użył („Efekty inkantacji Wezwania utrzymują się zawsze jedną rundę”;
 * Emanacje: docs/MAGIA-PROJEKT.md, pytanie 17). Pieśń Barda działa „do końca tury”, czyli do końca tury, w której ją
 * zaśpiewano (także reakcją w cudzej turze).
 */
export const domyslnyKoniec = typ =>
  typ === "piesn" ? "turaBiezaca"
    : ["okrzyk", "modlitwa", "litania", "emanacja"].includes(typ) ? "nastepnaTuraUzywajacego" : "turaCelu";

/**
 * Czyja tura odlicza efekt i w którym momencie. Martwa postać zostaje w inicjatywie, więc jej tury dalej liczą.
 * Gdy tego, kto użył, nie ma w walce (MG usunął go z trackera, efekt nałożono poza walką), liczy cel,
 * żeby efekt nie wisiał bez końca.
 * @param {{koniec?: string, uzywajacy?: string}} system  dane efektu na postaci
 * @param {string[]} uczestnicy  uuid aktorów w walce
 * @returns {{kto: "cel"|string, moment: "poczatek"|"koniec"}}
 */
export function ktoOdlicza({ koniec = "turaCelu", uzywajacy = "" } = {}, uczestnicy = []) {
  if (!KONIEC_EFEKTU.includes(koniec) || koniec === "turaCelu" || !uzywajacy || !uczestnicy.includes(uzywajacy)) {
    return { kto: "cel", moment: "koniec" };
  }
  // `turaBiezaca` zapisany wprost (bez koniecPrzyUzyciu) liczy się jak `turaUzywajacego`.
  return { kto: uzywajacy, moment: koniec === "nastepnaTuraUzywajacego" ? "poczatek" : "koniec" };
}

/**
 * Na kogo wolno nałożyć efekt z karty testu: oblany test na nikogo, przegrany test sporny i chybiony atak nie na ten cel.
 * `prog`: atak musi zadać co najmniej tyle obrażeń (0 = wystarczy trafienie).
 * `sporZMenu`: spór dołączony po rzucie (czat/menu-sporu.mjs) dotyczy tylko tych, którzy odpowiedzieli.
 * `kazdyCel`: efekt działa na każdy cel ataku, także chybiony (preparat Salamandry).
 * `fizyczne`: atak musi zadać celowi co najmniej 1 Obrażenie Fizyczne (trucizna na broni, rules/trucizny.mjs).
 * `oznaczony`: trafiony cel musi być Oznaczony przez atakującego (Wybicie z rytmu).
 * @param {{zdany: boolean, spor?: {aktor: string, wygrany: boolean}[]|null, sporZMenu?: boolean,
 *   atak?: {aktor: string, trafiony: boolean, obrazenia?: number, fizyczne?: number, oznaczony?: boolean}[]|null, prog?: number,
 *   kazdyCel?: boolean, fizyczne?: boolean, oznaczony?: boolean}} o
 * @param {{aktor: string, nazwa: string}[]} cele  cele zaznaczone przy użyciu
 */
export function celeNakladania({ zdany, spor = null, sporZMenu = false, atak = null, prog = 0, kazdyCel = false, fizyczne = false, oznaczony = false }, cele = []) {
  if (atak) return cele.filter(c => atak.some(a => a.aktor === c.aktor
    && (kazdyCel || (a.trafiony && (a.obrazenia ?? 0) >= prog && (!fizyczne || (a.fizyczne ?? 0) >= 1) && (!oznaczony || !!a.oznaczony)))));
  if (spor) return cele.filter(c => spor.find(s => s.aktor === c.aktor)?.wygrany ?? (sporZMenu && zdany));
  return zdany ? cele : [];
}

/**
 * Czy efekt z osobnej wiadomości po obronie nadal wolno nałożyć, gdy wynik ataku się zmienił (Kość Heroizmu):
 * `trafienie` (Ropucha: atak trafił obrońcę), `chybienie` (Wybicie: Parowanie się udało). Trafienie bez obrażeń
 * (Rozpoznanie Gruntu) liczy się jako trafienie. Brak wyniku (karta zniknęła, obrony jeszcze nie ma) = nie wolno.
 * @param {"trafienie"|"chybienie"} warunek
 * @param {{trafienie?: boolean}|null} wynik  wynikCelu z aktualnej karty ataku
 */
export function warunekZAtaku(warunek, wynik) {
  if (!wynik) return false;
  return warunek === "chybienie" ? !wynik.trafienie : !!wynik.trafienie;
}

/** Efekty z karty czatu jako lista. Atak może nieść dwa (zdolności i broni), starsze wiadomości mają jeden obiekt. */
export const listaNakladania = nakladanie => [nakladanie ?? []].flat().filter(Boolean);

/**
 * Zapis „już nałożono” na wiadomości. Pierwszy efekt ma sam uuid celu, tak jak w starszych wiadomościach.
 * `razy`: mnożnik odczytany z karty, gdy coś w efekcie rośnie. Inny wynik (np. po Kości Heroizmu) to nowy zapis,
 * więc mocniejszy efekt można nałożyć jeszcze raz.
 */
export function kluczNalozenia(cel, nr = 0, razy = null) {
  const klucz = nr ? `${nr}|${cel}` : cel;
  return razy === null || razy === undefined ? klucz : `${klucz}#${razy}`;
}

/** Czy ten efekt z wiadomości trafił już na ten cel, z dowolnym mnożnikiem. */
export function juzNalozono(nalozono = [], cel, nr = 0) {
  const klucz = kluczNalozenia(cel, nr);
  return nalozono.some(k => k === klucz || k.startsWith(`${klucz}#`));
}

/* ---------- Efekt rosnący z wynikiem ---------- */

/** Rodzaje efektów bez liczby: nie mogą rosnąć, nawet gdy pole zostało zaznaczone przed zmianą rodzaju. */
export const BEZ_LICZBY = ["reakcja", "obrazenia", "zamiana", "darmowe", "zamianaUmiejetnosci", "poteznyAtak", "komenda", "ulga"];
/** Czy ten efekt nie ma liczby: rodzaj z BEZ_LICZBY albo cel bez liczby (Wieczna Precyzja, Polowanie, Nocny Łowca, inkantacja bez Koncentracji). */
export const bezLiczby = e => BEZ_LICZBY.includes(e.rodzaj) || (e.rodzaj === "celowanie" && CELOWANIE_BEZ_LICZBY.includes(e.cel))
  || (e.rodzaj === "ciemnosc" && e.cel === "bezKary") || (e.rodzaj === "inkantacja" && e.cel === "bezKoncentracji")
  || (e.rodzaj === "kosztRozwoju" && e.cel === "darmowyPoziom") || (e.rodzaj === "okno" && OKNO_BEZ_LICZBY.includes(e.cel));
const efektRosnie = e => !!e.rosnie && !BEZ_LICZBY.includes(e.rodzaj);
// Darmowe Celowanie z `rosnie`: 1 znacznik więcej za każdy raz (Prowadzący do Celu; pomnozEfekt dodaje, nie mnoży).
const celowanieRosnie = e => !!e.rosnie && e.rodzaj === "darmowe" && e.cel === "celowanie";

/** Czy coś w efekcie rośnie z wynikiem. */
export const rosnie = d => !!(d?.efekty?.some(e => efektRosnie(e) || celowanieRosnie(e)) || d?.stany?.some(s => s.rosnie || Number(s.silaRosnie) > 0)
  || d?.obrazenia?.some(o => o.rosnie) || d?.zdejmij?.some(z => z.rosnie) || d?.podnies?.some(z => z.rosnie));

/**
 * Czy efekt z tej wiadomości ma już na celu wynik co najmniej tak dobry jak `razy`. Zapis bez mnożnika (efekt bez
 * części rosnącej albo z liczbą wpisaną przez człowieka) liczy się jako nałożony. Słabszy wynik po mocniejszym
 * (np. obrona poprawiona Kością Heroizmu) nie zastępuje mocniejszego.
 * @param {string[]} nalozono  zapisy z wiadomości
 * @param {number|null} razy  mnożnik z karty; null: wystarczy dowolny zapis
 */
export function nalozonoCoNajmniej(nalozono = [], cel, nr = 0, razy = null) {
  const klucz = kluczNalozenia(cel, nr);
  return nalozono.some(k => {
    if (k === klucz) return true;
    if (!k.startsWith(`${klucz}#`)) return false;
    return razy === null || Number(k.slice(klucz.length + 1)) >= razy;
  });
}

/**
 * Ile razy działa rosnąca część efektu. Liczba zapisana przy rzucie w danych ramki „Nałóż” (`razy`: Wzmocnienia
 * słowa, Wzmocnienia z sukcesów Wiary, przebicia Pieśni) ma pierwszeństwo, także na karcie bez rzutu (karta efektów
 * formuły). Inaczej według karty czatu: okrzyk – Zaliczenia (okrzyk „przebicia”: przebicia celu sporu, przegrany
 * spór: 0), zaklęcie – Wzmocnienia, atak – przebicia tego celu
 * (co `coIle`). Null: karta tego nie mówi (wiadomość bez rzutu, okrzyk bez liczenia sukcesów, cel spoza ataku),
 * więc liczbę podaje człowiek.
 * @param {object|null} karta  dane karty czatu
 * @param {{sukcesy?: number, przebicie?: number|null, coIle?: number}} wynik
 * @param {{razy?: number|null}|null} [ramka]  dane ramki „Nałóż”
 */
export function ileRazy(karta, { sukcesy = 0, przebicie = null, coIle = 1 } = {}, ramka = null) {
  if (Number.isInteger(ramka?.razy)) return Math.max(0, ramka.razy);
  if (!karta) return null;
  // Okrzyk „przebicia” (Przerażający Ryk, Omamienie): przebicia celu sporu co `wymagane` (0 i 1: każde przebicie);
  // bez celu sporu liczbę podaje człowiek.
  if (karta.okrzyk?.przebicia) {
    if (przebicie === null || przebicie === undefined) return null;
    return Math.floor(Math.max(0, przebicie) / Math.max(1, Number(karta.okrzyk.wymagane) || 1));
  }
  if (karta.okrzyk) return karta.okrzyk.wymagane > 0 ? efektOkrzyku(sukcesy, karta.okrzyk.wymagane) : null;
  if (karta.zaklecie) return Math.max(0, Math.floor(Number(karta.zaklecie.wzmocnienia) || 0));
  // Atak testem atrybutu (Uścisk raka): każdy sukces to jeden raz efektu.
  if (karta.atakAtrybutem) return Math.max(0, Math.floor(Number(sukcesy) || 0));
  // Falująca Zasłona: każdy sukces testu Występów to 1 punkt Obrony.
  if (karta.falujacaZaslona) return Math.max(0, Math.floor(Number(sukcesy) || 0));
  // Kontrczarowanie: każdy sukces (przeciw Własnemu Językowi co `coIle` sukcesy) to jedna kość kary w teście Magii.
  if (karta.kontrczarowanie) return Math.floor(Math.max(0, Number(sukcesy) || 0) / Math.max(1, Number(coIle) || 1));
  if (karta.atak) {
    if (przebicie === null || przebicie === undefined) return null;
    return Math.floor(Math.max(0, przebicie) / Math.max(1, Number(coIle) || 1));
  }
  return null;
}

/**
 * Przebicia celu w okrzyku „przebicia” (test sporny): przewaga, gdy inicjator wygrał spór z tym celem, 0 po przegranej,
 * null, gdy cel jeszcze nie odpowiedział albo nie jest celem sporu (wtedy liczbę podaje człowiek).
 * @param {object|null} karta  dane karty czatu
 * @param {string} cel  uuid aktora celu
 * @param {number} sukcesy  sukcesy inicjatora (ocenKarte)
 */
export function przebicieSporuOkrzyku(karta, cel, sukcesy) {
  if (!karta?.okrzyk?.przebicia) return null;
  const c = karta.spor?.cele?.find(x => x.aktor === cel);
  if (!c?.odpowiedz) return null;
  const r = rozstrzygnijSpor({ inicjator: sukcesy, przeciwnik: c.odpowiedz.sukcesy });
  return r.wygrywa === "inicjator" ? r.przewaga : 0;
}

/** Liczba wpisana przez człowieka: całkowita od 0 do 99, bez niej `domyslna` (1). */
export function liczbaRazy(v, domyslna = 1) {
  const n = Math.floor(Number(v));
  return v === "" || v === null || v === undefined || !Number.isFinite(n) ? domyslna : Math.min(99, Math.max(0, n));
}

/**
 * Mnożnik dla jednego celu i czy człowiek może go zmienić (pole „Ile razy” przy ramce). Liczba z danych ramki
 * (`razy`) wypełnia pole, ale człowiek może ją poprawić (darmowe Wzmocnienia); liczba z karty (Zaliczenia, przebicia)
 * jest stała; bez obu liczy się liczba wpisana albo 1.
 * @param {{zKarty: number|null, ramka?: {razy?: number|null}|null, reczne?: *}} o  `zKarty`: wynik ileRazy,
 *   `reczne`: wartość pola „Ile razy” (pusta: bez zmiany)
 * @returns {{razy: number, reczny: boolean}}
 */
export function razyDlaCelu({ zKarty = null, ramka = null, reczne = null } = {}) {
  if (Number.isInteger(ramka?.razy)) return { razy: liczbaRazy(reczne, Math.max(0, ramka.razy)), reczny: true };
  if (zKarty !== null && zKarty !== undefined) return { razy: zKarty, reczny: false };
  return { razy: liczbaRazy(reczne), reczny: true };
}

/** Rodzaje przedmiotów, które są zaklęciami i rosną za Wzmocnienia. */
const Z_WZMOCNIENIAMI = ["zaklecie", "slowo", "modlitwa", "litania", "emanacja", "piesn"];

/** Co liczy pole przy „Nałóż”: „wzmocnienia”, „przesycenia” albo „metry” (pole `razyZ`); „”: zwykłe „Ile razy”. */
export const licznikPola = item => item?.system?.razyZ || (Z_WZMOCNIENIAMI.includes(item?.type) ? "wzmocnienia" : "");

/**
 * Czy liczbę „ile razy” znamy bez człowieka: z karty (Zaliczenia, Wzmocnienia, przebicia) albo zapisaną przy rzucie
 * w danych ramki (`razy`: Wzmocnienia słowa Arkanów, Wzmocnienia z sukcesów Wiary). Pole „Ile razy” może ją jeszcze
 * podnieść (darmowe Wzmocnienia), a wtedy mocniejszy wynik nakłada się ponownie.
 * @param {{reczny?: boolean}} p  wynik razyDlaCelu
 * @param {{razy?: number|null}|null} [ramka]  dane ramki „Nałóż”
 */
export const razyZnane = (p, ramka = null) => !p?.reczny || Number.isInteger(ramka?.razy);

/**
 * Czy efekt z wiadomości nakłada się sam (ustawienie świata „System nakłada sam”). Nie nakłada się: sam opis wysłany
 * na czat (wiadomość bez karty testu i bez znacznika `uzycie`), efekt pusty po przeliczeniu i efekt, którego liczbę
 * „ile razy” zna tylko człowiek. Karty po udanej Inkantacji Arkanów i Wiary (bez karty testu) mają znacznik `uzycie`.
 * @param {object} ramka  dane ramki „Nałóż”
 * @param {{reczny?: boolean, pusty?: boolean}} p  wynik przeliczenia dla celu
 * @param {{karta?: boolean}} [o]  `karta`: wiadomość ma kartę testu (rzut)
 */
export function nakladaSamo(ramka, p, { karta = false } = {}) {
  if (!karta && !ramka?.uzycie) return false;
  return !p?.pusty && razyZnane(p, ramka);
}

/**
 * Efekt z rosnącą częścią pomnożoną `razy` razy. Przy 0 rosnące wpisy odpadają, poziom stanu nie przekracza limitu.
 * Obrażenia i leczenie z `rosnie` mnożą się tak samo, a zdejmowanie stanu z `rosnie` zdejmuje `poziom` × razy poziomów
 * (pozycja z poziomem 0, czyli cały stan, przy 0 razy odpada). Wynik nie ma pola `rosnie`: na karcie celu są gotowe liczby.
 * @param {{efekty?: object[], stany?: object[], obrazenia?: object[]}} d
 * @param {number} razy
 * @param {Record<string, {max: number}>} definicje  config.STANY
 */
export function pomnozEfekt(d, razy, definicje = {}) {
  const ile = Math.max(0, Math.floor(Number(razy) || 0));
  const efekty = (d.efekty ?? []).filter(e => !efektRosnie(e) || ile)
    .map(e => {
      const { rosnie, ...reszta } = e;
      // Darmowe Celowanie: 1 znacznik więcej za każdy raz (Prowadzący do Celu), także przy 0 razy.
      if (celowanieRosnie(e)) return { ...reszta, wartosc: (Number(e.wartosc) || 1) + ile };
      return efektRosnie(e) ? { ...reszta, wartosc: e.wartosc * ile } : reszta;
    })
    // Atak w stożku ma jedną długość: stała część i część z Przesyceń to razem jeden wpis (Uderzenie Fali).
    .reduce((a, e) => {
      const ten = e.rodzaj === "atakWKsztalcie" ? a.findIndex(x => x.rodzaj === e.rodzaj && x.cel === e.cel) : -1;
      return ten < 0 ? [...a, e] : a.with(ten, { ...a[ten], wartosc: (Number(a[ten].wartosc) || 0) + (Number(e.wartosc) || 0) });
    }, []);
  // Siła Unieruchomienia rośnie o `silaRosnie` za każdy raz (Pętanie, Łańcuch, strefy Petardy Uklejcowej).
  const stany = (d.stany ?? []).filter(s => !s.rosnie || ile)
    .map(({ rosnie, silaRosnie, ...s }) => ({ ...s, ...(rosnie ? { poziom: Math.min(definicje[s.stan]?.max ?? Infinity, s.poziom * ile) } : {}),
      ...(Number(silaRosnie) > 0 ? { sila: (Number(s.sila) || 0) + Number(silaRosnie) * ile } : {}) }));
  const obrazenia = (d.obrazenia ?? []).filter(o => !o.rosnie || ile)
    .map(({ rosnie, ...o }) => rosnie ? { ...o, wartosc: (Number(o.wartosc) || 0) * ile } : o);
  const zdejmij = (d.zdejmij ?? []).filter(z => !z.rosnie || ile)
    .map(({ rosnie, ...z }) => rosnie && Number(z.poziom) > 0 ? { ...z, poziom: Number(z.poziom) * ile } : z);
  const podnies = (d.podnies ?? []).filter(z => !z.rosnie || ile)
    .map(({ rosnie, ...z }) => rosnie ? { ...z, poziom: (Number(z.poziom) || 0) * ile } : z);
  return { ...d, efekty, stany, ...(d.obrazenia ? { obrazenia } : {}), ...(d.zdejmij ? { zdejmij } : {}), ...(d.podnies ? { podnies } : {}) };
}

/**
 * Obrażenia i leczenie z efektu nakładanego, zsumowane: obrażenia według typu i tego, czy są nieuniknione (każda
 * pozycja przechodzi osobno przez Pancerz albo Odporność celu), Magiczne Leczenie (`leczenie`) jedną liczbą, inne
 * rodzaje leczenia z config.LECZENIA (Ogłuszające, mikstury, Zatrucie) według rodzaju. Pozycje z 0 odpadają.
 * @param {{typ: string, wartosc: number, nieuniknione?: boolean}[]} lista  `obrazenia` po pomnozEfekt
 * @returns {{obrazenia: {typ: string, wartosc: number, nieuniknione: boolean}[], leczenie: number, leczenia: {typ: string, wartosc: number}[]}}
 */
export function obrazeniaNakladane(lista = []) {
  const obrazenia = [], leczenia = [];
  let leczenie = 0;
  for (const o of lista ?? []) {
    const wartosc = Math.max(0, Math.floor(Number(o.wartosc) || 0));
    if (!wartosc) continue;
    if (o.typ === "leczenie") { leczenie += wartosc; continue; }
    if (o.typ in LECZENIA) {
      const jest = leczenia.find(x => x.typ === o.typ);
      if (jest) jest.wartosc += wartosc;
      else leczenia.push({ typ: o.typ, wartosc });
      continue;
    }
    const nieuniknione = !!o.nieuniknione;
    const jest = obrazenia.find(x => x.typ === o.typ && x.nieuniknione === nieuniknione);
    if (jest) jest.wartosc += wartosc;
    else obrazenia.push({ typ: o.typ, wartosc, nieuniknione });
  }
  return { obrazenia, leczenie, leczenia };
}

/* ---------- Stany z efektów ---------- */

/**
 * Stany, które daje efekt: id → poziom. Wyłączony nie daje żadnych, a Krwawienie liczy własne tury (rules/krwawienie.mjs).
 * @param {{aktywna?: boolean, stany?: {stan: string, poziom: number}[]}} system
 * @param {Record<string, {max: number}>} definicje  config.STANY
 */
export function stanyEfektu(system, definicje) {
  const wynik = {};
  if (system?.aktywna === false) return wynik;
  for (const { stan, poziom } of system?.stany ?? []) {
    if (stan === "krwawienie" || !definicje[stan] || !(poziom > 0)) continue;
    wynik[stan] = Math.min(definicje[stan].max, (wynik[stan] ?? 0) + poziom);
  }
  return wynik;
}

/**
 * Stany ze wszystkich efektów postaci: `suma` poziomów zwykłych wpisów (do limitu stanu) i `minimum` z wpisów
 * `bezPoziomu` (Pętanie, Poprawa Chwytu, Nić Zwątpienia na już Unieruchomionym): taki wpis nie dodaje poziomu, tylko
 * trzyma stan co najmniej na swoim poziomie, także gdy starsze źródło minie.
 * @param {object[]} systemy  dane efektów (item.system)
 * @returns {{suma: Object<string, number>, minimum: Object<string, number>}}
 */
export function sumaStanow(systemy = [], definicje = {}) {
  const suma = {}, minimum = {};
  for (const system of systemy) {
    if (system?.aktywna === false) continue;
    const lista = system?.stany ?? [];
    for (const { stan, poziom } of lista.filter(s => s.bezPoziomu)) {
      if (stan === "krwawienie" || !definicje[stan] || !(poziom > 0)) continue;
      minimum[stan] = Math.min(definicje[stan].max, Math.max(minimum[stan] ?? 0, poziom));
    }
    for (const [stan, p] of Object.entries(stanyEfektu({ ...system, stany: lista.filter(s => !s.bezPoziomu) }, definicje)))
      suma[stan] = Math.min(definicje[stan].max, (suma[stan] ?? 0) + p);
  }
  return { suma, minimum };
}

/**
 * Czy znaczniki Inspiracji i Osłabienia z tego efektu przetrwają koniec tury postaci (config.STANY → `znikaPoTurze`):
 * źródło samo mówi, że trwa dłużej (maść na 3 tury, zaklęcie albo walka z `trwaDo`, Oliwa z `trwaZeStanem`).
 * @param {{tury?: number, trwaDo?: string, trwaZeStanem?: string}} system  dane efektu czasowego
 */
export const znacznikiZostaja = (system = {}) => (Number(system?.tury) || 0) > 1 || !!system?.trwaDo || !!system?.trwaZeStanem;

/**
 * Stany nowego efektu, gdy ten sam efekt (ten sam `klucz`) już jest na postaci. Stany z poziomami, które znikają same
 * (`koniec: "wlasny"`, `max > 1`: Odsłonięcie, Inspiracja, Osłabienie, Zmrożenie, Podpalenie), dodają poziom do
 * starego, do limitu stanu; drugie „Tam!” daje Odsłonięcie 2. Pozostałe stany, a także Krwawienie (liczy się osobno),
 * zostają jak w nowym efekcie. Stare efekty się potem usuwa, więc czas liczy się od nowa.
 * @param {{stan: string, poziom: number}[]} nowe  stany nakładanego efektu
 * @param {object[]} stare  `system` starych efektów z tym samym kluczem (wyłączony nie dodaje poziomów)
 * @param {Record<string, {max: number, koniec?: string}>} definicje  config.STANY
 * @returns {{stan: string, poziom: number}[]}
 */
export function stanyPoNalozeniu(nowe = [], stare = [], definicje = {}) {
  const sumuje = stan => stan !== "krwawienie" && definicje[stan]?.koniec === "wlasny" && definicje[stan].max > 1;
  const bylo = {};
  for (const system of stare) for (const [stan, poziom] of Object.entries(stanyEfektu(system, definicje))) bylo[stan] = (bylo[stan] ?? 0) + poziom;
  // Inne pola stanu (Siła Unieruchomienia `sila`) zostają jak w nowym efekcie.
  return nowe.map(s => sumuje(s.stan) && bylo[s.stan]
    ? { ...s, poziom: Math.min(definicje[s.stan].max, s.poziom + bylo[s.stan]) } : { ...s });
}

/** Czy zmiana efektu zbiła Zdrowie z dodatniego do 0 albo niżej (koniec efektu podnoszącego Krzepę). */
export const zdrowieSpadloDoZera = (przed, po) => Number(przed) > 0 && Number.isFinite(Number(po)) && Number(po) <= 0;

/** Lista stanów efektu po ustawieniu jednego z nich na podany poziom (0 = bez tego stanu). */
export function zmienListeStanow(stany = [], stan, poziom) {
  const reszta = stany.filter(s => s.stan !== stan);
  // Siła Unieruchomienia, sprawca i znacznik `bezPoziomu` zostają przy zmianie poziomu.
  const { sila, sprawca, bezPoziomu } = stany.find(s => s.stan === stan) ?? {};
  return poziom > 0 ? [...reszta, { stan, poziom, ...(Number(sila) > 0 ? { sila: Number(sila) } : {}), ...(sprawca ? { sprawca } : {}),
    ...(bezPoziomu ? { bezPoziomu } : {}) }] : reszta;
}

/**
 * Jak dojść do poziomu `cel`, gdy ten sam stan ma kilka źródeł. Wyższy poziom: rośnie stan nałożony ręcznie.
 * Niższy: najpierw maleje ręczny, potem te z efektów, które skończą się najwcześniej (bez limitu tur na końcu).
 * @param {{reczny: number, zEfektow: {id: string, poziom: number, tury: number}[]}} zrodla
 * @returns {{reczny: number, zEfektow: {id: string, poziom: number}[]}}  nowe poziomy; efekty tylko zmienione
 */
export function rozlozPoziom({ reczny = 0, zEfektow = [] }, cel) {
  let nadmiar = zEfektow.reduce((s, e) => s + e.poziom, reczny) - cel;
  if (nadmiar <= 0) return { reczny: reczny - nadmiar, zEfektow: [] };
  const odjete = Math.min(reczny, nadmiar);
  nadmiar -= odjete;
  const zmiany = [];
  for (const e of [...zEfektow].sort((a, b) => (a.tury || 1e9) - (b.tury || 1e9))) {
    if (!nadmiar) break;
    const ile = Math.min(e.poziom, nadmiar);
    nadmiar -= ile;
    zmiany.push({ id: e.id, poziom: e.poziom - ile });
  }
  return { reczny: reczny - odjete, zEfektow: zmiany };
}
