/**
 * Ramka „Czas wolny (Okno)” na karcie postaci (zasady, „Czas wolny (Okna)”; liczenie w rules/okno.mjs). Akcje Okna:
 * Relacje (+1 Kość Heroizmu), Poszukiwania (test Handlowania, Wiedzy albo Blefu), Opieka Medyczna (test Medycyny,
 * sukcesy rozdziela opiekun przyciskami na karcie czatu: czat/karty.mjs → opiekaZKarty). Każda akcja zwiększa licznik
 * akcji Okna w tygodniu i trafia na listę akcji w tym Oknie, chyba że gracz odznaczy „Licz jako akcję Okna” (MG pozwolił
 * na wyjątek, Plotkowanie z „A co u ciebie?”). Licznik śledzi, nie blokuje: akcja ponad limit tylko ostrzega.
 */
import { SYSTEM_ID, UMIEJETNOSCI, ATRYBUTY } from "../config.mjs";
import { POSZUKIWANIA, poAkcjiOkna, celeOkna, nowyTydzien, noweOkno } from "../rules/okno.mjs";
import { przeprowadzTest, wierszeTestu } from "./testy.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));

/** Akcje Okna w tygodniu (ustawienie świata). */
const limitOkna = () => Math.max(1, Number(game.settings.get(SYSTEM_ID, "akcjeOkna")) || 1);

/**
 * Napisy na kartę: licznik po tej akcji, ostrzeżenie ponad limit albo informacja, że akcja się nie liczy.
 * @returns {{okno: object, linie: string[]}}
 */
function poAkcji(aktor, akcja, liczy) {
  const limit = limitOkna();
  const w = poAkcjiOkna(aktor.system.okno, akcja, limit, { liczy });
  const linie = liczy
    ? [F("EL.Okno.licznik", { akcje: w.okno.akcje, limit }), w.przekroczone && L("EL.Okno.ponadLimit")]
    : [L("EL.Okno.nieLiczona")];
  return { okno: w.okno, linie: linie.filter(Boolean) };
}

/**
 * Okno wyboru przed akcją: opis, dodatkowe pola (HTML) i „Licz jako akcję Okna” (domyślnie zaznaczone).
 * @returns {Promise<object|null>}  dane formularza albo null (zamknięte okno)
 */
async function oknoAkcji({ tytul, opis, pola = "", ok, ikona }) {
  const content = `<div class="eleora-test eleora-okno-czasu"><p class="uwaga">${esc(opis)}</p><div class="pola">${pola}
    <label data-tooltip="${esc(L("EL.Okno.liczOpis"))}">${esc(L("EL.Okno.licz"))} <input type="checkbox" name="liczy" checked></label></div></div>`;
  return foundry.applications.api.DialogV2.prompt({
    window: { title: tytul },
    classes: ["eleora", "eleora-okno-testu"],
    position: { width: 420 },
    content,
    rejectClose: false,
    ok: { label: ok, icon: ikona, callback: (ev, przycisk) => new foundry.applications.ux.FormDataExtended(przycisk.form).object }
  });
}

/** Relacje: +1 Kość Heroizmu i wpis w czacie. Ponad limit Kości z Woli tylko ostrzega (Kość zostaje dopisana). */
export async function relacje(aktor) {
  const d = await oknoAkcji({ tytul: L("EL.Okno.akcje.relacje"), opis: L("EL.Okno.relacjeOpis"), ok: L("EL.Okno.relacjeOk"), ikona: "fa-solid fa-people-group" });
  if (!d) return null;
  const { okno, linie } = poAkcji(aktor, "relacje", !!d.liczy);
  const h = aktor.system.heroizm;
  const wartosc = (h.wartosc ?? 0) + 1;
  await aktor.update({ "system.heroizm.wartosc": wartosc, "system.okno": okno });
  const tekst = [F("EL.Okno.relacjeCzat", { wartosc, max: h.max ?? 0 }), wartosc > (h.max ?? 0) && L("EL.Okno.relacjePonadLimit"), ...linie].filter(Boolean);
  return naCzat(`<h3>${esc(L("EL.Okno.akcje.relacje"))}</h3>${tekst.map(t => `<p>${esc(t)}</p>`).join("")}`, { aktor });
}

/** Poszukiwania: wybór rodzaju i test jego umiejętności (Trudność ustala MG, przy Szukaniu to Trudność przedmiotu). */
export async function poszukiwania(aktor) {
  const opcje = Object.keys(POSZUKIWANIA).map(k => `<option value="${k}">${esc(L(`EL.Okno.poszukiwania.${k}`))}</option>`).join("");
  const d = await oknoAkcji({ tytul: L("EL.Okno.akcje.poszukiwania"), opis: L("EL.Okno.poszukiwaniaOpis"), ok: L("EL.Okno.dalej"), ikona: "fa-solid fa-magnifying-glass",
    pola: `<label>${esc(L("EL.Okno.rodzaj"))} <select name="rodzaj">${opcje}</select></label>` });
  if (!d) return null;
  const rodzaj = d.rodzaj in POSZUKIWANIA ? d.rodzaj : "szukanie";
  const liczy = !!d.liczy;
  const umiejetnosc = POSZUKIWANIA[rodzaj];
  const atrybut = UMIEJETNOSCI[umiejetnosc].atrybut;
  const cele = celeOkna(aktor.system.okno, "poszukiwania", { plotkowanie: rodzaj === "plotkowanie" });
  const { okno, linie } = poAkcji(aktor, "poszukiwania", liczy);
  const wynik = await przeprowadzTest(aktor, {
    tytul: F("EL.Okno.poszukiwaniaTytul", { rodzaj: L(`EL.Okno.poszukiwania.${rodzaj}`) }),
    podtytul: `${L(UMIEJETNOSCI[umiejetnosc].etykieta)} · ${L(ATRYBUTY[atrybut].etykieta)}`,
    wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc, cele }),
    uwaga: L(`EL.Okno.poszukiwaniaTrudnosc.${rodzaj}`),
    spor: null, umiejetnosc, doliczCiagly: true,
    dodatki: { test: { atrybut, umiejetnosc }, okno: { linie } }
  });
  if (wynik) await aktor.update({ "system.okno": okno });
  return wynik;
}

/**
 * Pacjenci do wyboru: postacie graczy (i ta postać), a do tego wskazane klawiszem T. Wskazane są zaznaczone.
 * @returns {{aktor: Actor, wskazany: boolean}[]}
 */
function kandydaciOpieki(aktor) {
  const wskazani = [...(game.user?.targets ?? [])].map(t => t.actor).filter(Boolean);
  const lista = [...game.actors.filter(a => a.type === "postac" && (a.hasPlayerOwner || a === aktor)), ...wskazani];
  const unikalne = [...new Map(lista.map(a => [a.uuid, a])).values()];
  return unikalne.map(a => ({ aktor: a, wskazany: wskazani.some(w => w.uuid === a.uuid) }));
}

/** Opieka Medyczna: wybór pacjentów i test Medycyny; sukcesy rozdziela się przyciskami na karcie czatu. */
export async function opieka(aktor) {
  const kandydaci = kandydaciOpieki(aktor);
  const pola = kandydaci.map((k, i) => {
    const z = k.aktor.system?.zdrowie;
    const rany = z ? ` (${F("EL.Okno.opiekaRany", { ile: z.fizyczne ?? 0 })})` : "";
    return `<label>${esc(k.aktor.name)}${esc(rany)} <input type="checkbox" name="p${i}" ${k.wskazany ? "checked" : ""}></label>`;
  }).join("");
  const d = await oknoAkcji({ tytul: L("EL.Okno.akcje.opieka"), opis: L("EL.Okno.opiekaOpisOkna"), ok: L("EL.Okno.dalej"), ikona: "fa-solid fa-kit-medical",
    pola: `<p class="uwaga">${esc(L("EL.Okno.opiekaPacjenci"))}</p>${pola}` });
  if (!d) return null;
  const cele = kandydaci.filter((k, i) => d[`p${i}`]).map(k => ({ aktor: k.aktor.uuid, nazwa: k.aktor.name, klucze: [] }));
  // Opieka Medyczna to rodzaj Pracy (zasady, „Praca”): na liście akcji Okna liczy się jako Praca.
  const { okno, linie } = poAkcji(aktor, "praca", !!d.liczy);
  const umiejetnosc = "medycyna";
  const atrybut = UMIEJETNOSCI[umiejetnosc].atrybut;
  const wynik = await przeprowadzTest(aktor, {
    tytul: L("EL.Okno.akcje.opieka"),
    podtytul: `${L(UMIEJETNOSCI[umiejetnosc].etykieta)} · ${L(ATRYBUTY[atrybut].etykieta)}`,
    wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc, cele: celeOkna(aktor.system.okno, "praca") }),
    spor: null, umiejetnosc,
    dodatki: { test: { atrybut, umiejetnosc }, opieka: { cele, nastepny: 0 }, okno: { linie: [L("EL.Okno.opiekaOdpoczynek"), ...linie] } }
  });
  if (wynik) await aktor.update({ "system.okno": okno });
  return wynik;
}

/** Nowy tydzień: licznik akcji od zera, znów darmowy Odpoczynek i pełne Kości Brawury (jak dotąd przycisk w ramce Heroizm). */
export async function nowyTydzienOkna(aktor) {
  const h = aktor.system.heroizm;
  await aktor.update({ "system.okno": nowyTydzien(aktor.system.okno),
    ...(h?.brawuraMax ? { "system.heroizm.brawura": h.brawuraMax } : {}) });
  return naCzat(`<p>${esc(L("EL.Okno.nowyTydzienCzat"))}</p>`, { aktor });
}

/** Nowe Okno: jak nowy tydzień, a do tego pusta lista akcji w tym Oknie. */
export async function noweOknoPostaci(aktor) {
  const h = aktor.system.heroizm;
  await aktor.update({ "system.okno": noweOkno(), ...(h?.brawuraMax ? { "system.heroizm.brawura": h.brawuraMax } : {}) });
  return naCzat(`<p>${esc(L("EL.Okno.noweOknoCzat"))}</p>`, { aktor });
}
