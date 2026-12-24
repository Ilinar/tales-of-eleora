/**
 * Inny koszt działania (efekt „ulga”, config.KOSZTY_ULGI): pierwszy Okrzyk w turze bez Akcji (Przemowa), co trzeci
 * Okrzyk darmowy (Swobodna Melodia), pierwszy Grad Ciosów w turze bez Reakcji (Wir Pięści), darmowy Unik raz na rundę
 * (Odruch), darmowa Komenda (Bez Słów). Okno rzutu dostaje pozycje kosztu (jedna do zaznaczenia), a działanie bez rzutu
 * pyta o koszt przed użyciem (walka/ulgi.mjs). Ekonomia akcji śledzi, nie blokuje: gracz może zawsze odznaczyć albo
 * zaznaczyć inną pozycję.
 *
 * Działanie opisuje lista „czym jest” (Dzialanie): np. Okrzyk z reakcji Zamęt to [{cel: "okrzyk"}, {cel: "zdolnosc",
 * nazwa: "Zamęt"}]. Licznik „które to działanie w turze” bierze się z pamięci walki (rules/pamiec.mjs, zdarzenia).
 * Bez globali Foundry.
 */
import { KOSZTY_ULGI, OKRESY_ULGI, WARUNKI_GDY } from "../config.mjs";
import { warunekWyboru } from "./zdarzenia-akcji.mjs";

const n = v => Number(v) || 0;
const norm = s => String(s ?? "").replace(/\s+/g, " ").trim().toLocaleLowerCase("pl");

/**
 * @typedef {{cel: string, nazwa?: string, grupa?: string, klucz?: string}} Dzialanie
 *   `cel`: okrzyk | zdolnosc | akcja | unik | parowanie | obrona | komenda | szybkaKomenda (cele efektu „ulga”);
 *   `nazwa`: nazwa pozycji listy akcji, podstawowej akcji (`akcja`: Ruch, Zasłona, Odskok…) albo Komendy; `grupa`: grupa pozycji listy akcji (rules/zdolnosci.mjs);
 *   ulga „zdolnosc” dotyczy tylko zdolności archetypów i typów (grupa „archetyp”), więc atut o tej samej nazwie
 *   (Prowokacja) jej nie dostaje; `klucz`: klucz licznika, gdy inny niż cel (Szybka Komenda liczy
 *   się osobno dla każdego towarzysza: „szybkaKomenda:<uuid>”)
 */

/** Klucze zdarzeń, które zapisuje w pamięci to działanie: cel (albo `klucz`) i cel z nazwą. */
export function zdarzeniaDzialania(co = []) {
  return [...new Set(co.flatMap(c => [c.klucz || c.cel, ...(c.nazwa && zArchetypu(c) ? [`${c.cel}:${norm(c.nazwa)}`] : [])]))];
}

/** Ulgi „zdolnosc” liczą tylko zdolności archetypów i typów; bez podanej grupy (stare wywołania) też. */
const zArchetypu = c => c.cel !== "zdolnosc" || !c.grupa || c.grupa === "archetyp";

/** Klucz licznika, który sprawdza efekt przy tym działaniu: z nazwą efektu liczą się tylko działania o tej nazwie. */
const kluczEfektu = (e, c) => e.nazwa ? `${c.cel}:${norm(e.nazwa)}` : (c.klucz || c.cel);

/** Efekt pasuje do działania: ten sam cel i (gdy efekt ma nazwę) ta sama nazwa; „zdolnosc” i „akcja” zawsze z nazwą. */
const pasuje = (e, c) => e.cel === c.cel && zArchetypu(c) && (e.nazwa ? norm(e.nazwa) === norm(c.nazwa) : !["zdolnosc", "akcja"].includes(e.cel));

/**
 * Ulgi kosztu dla działania.
 * @param {object[]} efekty  efekty atutów postaci (efektyAtutow: z `zrodlo`)
 * @param {Dzialanie[]} co   czym jest działanie
 * @param {"akcja"|"reakcja"|"darmowa"} koszt  zwykły koszt
 * @param {(klucz: string, okres: string) => number} [ile]  ile takich działań już było w tej turze („tura”), rundzie
 *   („runda”) albo walce („walka”); bez pamięci (poza walką) 0
 * @param {(warunek: object, przed: string[]) => boolean} [warunek]  warunek pamięci (rules/pamiec.mjs → warunekPamieci);
 *   ulga z `gdy` (Przygotowanie Pieśni: `gdy: poPrzygotowaniu`) działa sama, gdy warunek jest spełniony, a od tej chwili
 *   nie było jeszcze tego działania (`przed`: klucz działania)
 * @returns {{zrodlo: string, opis: string, koszt: string, warunkowa: boolean, wykorzystana: boolean, auto: boolean, pytaj: boolean}[]}
 *   `koszt`: koszt po zmianie; `warunkowa`: gracz zaznacza sam (`zawsze: false` albo zamiana na Reakcję, czyli wybór);
 *   `wykorzystana`: okres już minął dla tego działania (np. to drugi Okrzyk w turze), wtedy `okres` mówi który; `auto`: zaznaczona od razu
 *   (najwyżej jedna: pierwsza darmowa, potem pierwsza za Reakcję); `pytaj`: zaznaczona sama, ale działanie bez rzutu
 *   i tak pyta o koszt (warunek z `pytaj`, WARUNKI_GDY). Najpierw darmowe.
 */
export function ulgiKosztu(efekty = [], co = [], koszt = "akcja", ile = () => 0, warunek = () => false) {
  const wynik = [];
  for (const e of efekty) {
    if (e?.rodzaj !== "ulga") continue;
    const k = KOSZTY_ULGI[e.koszt];
    if (!k?.z.includes(koszt)) continue;
    const c = co.find(x => pasuje(e, x));
    if (!c) continue;
    let wykorzystana = false;
    if (OKRESY_ULGI.includes(e.okres)) {
      const nr = n(ile(kluczEfektu(e, c), e.okres)) + 1;
      wykorzystana = n(e.coIle) > 1 ? nr % e.coIle !== 0 : nr > 1;
    }
    // Warunek z akcją wybraną przy atucie (Komendy Bojowe): akcja z nazwy atutu; nieznana nazwa = gracz zaznacza sam.
    const wPamieci = WARUNKI_GDY[e.gdy]?.pamiec;
    const wSprawdz = wPamieci?.wybor ? warunekWyboru(wPamieci, e.zrodlo) : wPamieci;
    const spelniony = e.zawsze === false && !!wSprawdz && !!warunek(wSprawdz, [kluczEfektu(e, c)]);
    // Warunek z `pytaj` (po nokaucie): bez spełnionego warunku ulgi nie ma, a ze spełnionym działanie pyta o koszt.
    if (e.zawsze === false && wPamieci?.pytaj && !spelniony) continue;
    wynik.push({ zrodlo: e.zrodlo ?? "", opis: e.opis ?? "", koszt: k.na, warunkowa: (e.zawsze === false || k.na === "reakcja") && !spelniony,
      wykorzystana, ...(wykorzystana ? { okres: e.okres } : {}), auto: false, pytaj: !!(wPamieci?.pytaj && spelniony) });
  }
  wynik.sort((a, b) => (a.koszt === "darmowa" ? 0 : 1) - (b.koszt === "darmowa" ? 0 : 1));
  const auto = wynik.find(u => !u.warunkowa && !u.wykorzystana);
  if (auto) auto.auto = true;
  return wynik;
}

/**
 * Koszt po wyborze w oknie rzutu: zaznaczona pozycja z polem `ulga` (koszt po zmianie) albo zwykły koszt.
 * @returns {{koszt: string, zrodlo: string}}
 */
export function kosztZWierszy(wiersze = [], koszt = "akcja") {
  const w = wiersze.find(x => x.aktywne && x.ulga);
  return w ? { koszt: w.ulga, zrodlo: w.zrodloUlgi ?? "" } : { koszt, zrodlo: "" };
}

/** Czy postać ma jakiś efekt „ulga” (tylko wtedy pamięć zapisuje jej działania). */
export const maUlgi = (efekty = []) => efekty.some(e => e?.rodzaj === "ulga");
