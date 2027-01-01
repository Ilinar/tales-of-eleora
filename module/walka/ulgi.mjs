/**
 * Inny koszt działania w Foundry (efekt „ulga”, rules/ulgi.mjs): pozycje kosztu w oknie rzutu (Okrzyk, atak z listy
 * akcji, Unik i Parowanie) albo pytanie o koszt przed działaniem bez rzutu (zdolność z listy, Komenda). Po działaniu
 * zapis w pamięci walki, żeby następne wiedziało, które to w turze i rundzie.
 */
import { ulgiKosztu, zdarzeniaDzialania } from "../rules/ulgi.mjs";
import { oknoDialogu } from "../wyglad.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Ulgi kosztu postaci dla działania (licznik z pamięci walki). */
export const ulgiAktora = (aktor, co, koszt) => ulgiKosztu(aktor.system.atuty ?? [], co, koszt, aktor.licznikZdarzen(), aktor.warunekZdarzen());

/** Koszt działania z ulgą, którą okno zaznacza samo; gracz może go jeszcze zmienić. */
export const kosztDomyslny = (aktor, co, koszt) => (co?.length ? ulgiAktora(aktor, co, koszt).find(u => u.auto)?.koszt : null) ?? koszt;

/** Opis pozycji ulgi: warunek z efektu i informacja, że w tej turze, rundzie albo walce już jej nie ma. */
const opisUlgi = u => [u.opis, u.wykorzystana && L(u.okres === "walka" ? "EL.Ulga.wykorzystanaWalka" : "EL.Ulga.wykorzystana")]
  .filter(Boolean).join(" · ");

/** Nazwa pozycji: „Przemowa: Darmowa”. */
const nazwaUlgi = u => F("EL.Ulga.wiersz", { zrodlo: u.zrodlo, koszt: L(`EL.Zdolnosc.rodzaj.${u.koszt}`) });

/**
 * Pozycje kosztu w oknie rzutu: bez kości, jedna do zaznaczenia (`wyklucza: "koszt"`). Zaznaczona sama tylko ulga,
 * która działa bez warunku. Koszt po rzucie: kosztZWierszy (rules/ulgi.mjs).
 */
export function wierszeUlg(aktor, co, koszt) {
  return ulgiAktora(aktor, co, koszt).map(u => ({
    etykieta: nazwaUlgi(u), wartosc: 0, aktywne: u.auto, wyklucza: "koszt", bezLiczby: true,
    ulga: u.koszt, zrodloUlgi: u.zrodlo, opis: opisUlgi(u)
  }));
}

/**
 * Koszt działania bez rzutu. Bez ulg: zwykły. Ulga bez warunku działa sama; gdy jest ulga warunkowa (albo zamiana na
 * Reakcję) albo ulga, która działa sama z pytaniem (`pytaj`: Napad po nokaucie), okno pyta, z zaznaczoną pozycją, która
 * działa sama (Shift: bez pytania).
 * @returns {Promise<{koszt: string, zrodlo: string}|null>}  null: okno zamknięte
 */
export async function wybierzKoszt(aktor, co, koszt, { szybki = false } = {}) {
  const ulgi = ulgiAktora(aktor, co, koszt);
  const auto = ulgi.find(u => u.auto);
  const bezZmian = auto ? { koszt: auto.koszt, zrodlo: auto.zrodlo } : { koszt, zrodlo: "" };
  if (szybki || !ulgi.some(u => u.warunkowa || (u.auto && u.pytaj))) return bezZmian;
  const opcje = [{ koszt, zrodlo: "", nazwa: F("EL.Ulga.zwykly", { koszt: L(`EL.Zdolnosc.rodzaj.${koszt}`) }), opis: "", wybrana: !auto },
    ...ulgi.map(u => ({ koszt: u.koszt, zrodlo: u.zrodlo, nazwa: nazwaUlgi(u), opis: opisUlgi(u), wybrana: u.auto }))];
  const content = `<p>${e(L("EL.Ulga.pytanie"))}</p>` + opcje.map((o, i) =>
    `<label class="ulga"><input type="radio" name="ulga" value="${i}"${o.wybrana ? " checked" : ""}> ${e(o.nazwa)}${o.opis ? ` <em>(${e(o.opis)})</em>` : ""}</label>`).join("<br>");
  const nr = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: L("EL.Ulga.tytul") }, content, rejectClose: false,
    buttons: [{ action: "ok", label: L("EL.Zdolnosc.uzyj"), default: true, callback: (ev, b) => Number(b.form?.elements.ulga?.value ?? 0) }]
  }));
  if (nr === null || nr === undefined) return null;
  const o = opcje[nr] ?? opcje[0];
  return { koszt: o.koszt, zrodlo: o.zrodlo };
}

/**
 * Zapisz działanie w pamięci walki: klucze ulg (zdarzeniaDzialania) i `dodatkowe` zdarzenia (np. „atak”, „uzycie:ruch”).
 * Zapisuje tylko postać, która korzysta z pamięci (actor.zapiszZdarzenia), a z `wszystkie` każda. `zmiany`: inne zmiany postaci w tym samym zapisie.
 */
export async function zapiszDzialanie(aktor, co, dodatkowe = [], { zmiany = null, ostatnie = null, wszystkie = false } = {}) {
  await aktor.zapiszZdarzenia([...zdarzeniaDzialania(co), ...dodatkowe], { zmiany, ostatnie, wszystkie });
}
