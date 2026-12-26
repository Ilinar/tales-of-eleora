/**
 * Ramka „Czas wolny (Okno)” na karcie postaci (zasady, „Czas wolny (Okna)”; liczenie w rules/okno.mjs). Akcje Okna:
 * Relacje (+1 Kość Heroizmu), Poszukiwania (test Handlowania, Wiedzy albo Blefu), Opieka Medyczna (test Medycyny,
 * sukcesy rozdziela opiekun przyciskami na karcie czatu: czat/karty.mjs → opiekaZKarty). Każda akcja zwiększa licznik
 * akcji Okna w tygodniu i trafia na listę akcji w tym Oknie, chyba że gracz odznaczy „Licz jako akcję Okna” (MG pozwolił
 * na wyjątek, Plotkowanie z „A co u ciebie?”). Licznik śledzi, nie blokuje: akcja ponad limit tylko ostrzega.
 * Praca: Praca Zarobkowa, Walki, Kradzież i Alchemia (liczenie w rules/okno.mjs); zarobek trafia do sakiewki, a obrażenia
 * na postać przyciskami na karcie czatu (czat/karty.mjs → sakiewkaZKarty, obrazeniaPracyZKarty).
 * Trening: test umiejętności albo atrybutu obniża koszt następnego poziomu (rules/trening.mjs); zniżkę zapisuje
 * przycisk na karcie czatu (czat/karty.mjs → treningZKarty). Nauka nowej zdolności, zaklęcia albo receptury: bez testu.
 */
import { SYSTEM_ID, UMIEJETNOSCI, ATRYBUTY, MIEJSCA_KRADZIEZY } from "../config.mjs";
import {
  POSZUKIWANIA, poAkcjiOkna, celeOkna, nowyTydzien, noweOkno, rodzajePracy, umiejetnosciPracy, rzemiosloDla, maEfektOkna,
  narzedziaAlchemii, sukcesyAlchemii
} from "../rules/okno.mjs";
import { celeTreningu } from "../rules/trening.mjs";
import { poziomyStartowe, FLAGA_TRENINGI } from "../rules/rozwoj.mjs";
import { przeprowadzTest, wierszeTestu } from "./testy.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { oknoDialogu } from "../wyglad.mjs";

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
  return foundry.applications.api.DialogV2.prompt(oknoDialogu({
    window: { title: tytul },
    classes: ["eleora", "eleora-okno-testu"],
    position: { width: 420 },
    content,
    rejectClose: false,
    ok: { label: ok, icon: ikona, callback: (ev, przycisk) => new foundry.applications.ux.FormDataExtended(przycisk.form).object }
  }));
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
  return testPoszukiwan(aktor, d.rodzaj in POSZUKIWANIA ? d.rodzaj : "szukanie", { liczy: !!d.liczy });
}

/**
 * Test Poszukiwań. Krąg Walki wywołuje Plotkowanie w ramach Pracy: `liczy: false`, `wiersze` z karą i `linie` z opisem.
 */
async function testPoszukiwan(aktor, rodzaj, { liczy = true, wiersze = [], linie: dopisek = [] } = {}) {
  const umiejetnosc = POSZUKIWANIA[rodzaj];
  const atrybut = UMIEJETNOSCI[umiejetnosc].atrybut;
  const cele = celeOkna(aktor.system.okno, "poszukiwania", { plotkowanie: rodzaj === "plotkowanie" });
  const { okno, linie } = poAkcji(aktor, "poszukiwania", liczy);
  const wynik = await przeprowadzTest(aktor, {
    tytul: F("EL.Okno.poszukiwaniaTytul", { rodzaj: L(`EL.Okno.poszukiwania.${rodzaj}`) }),
    podtytul: `${L(UMIEJETNOSCI[umiejetnosc].etykieta)} · ${L(ATRYBUTY[atrybut].etykieta)}`,
    wiersze: [...wierszeTestu(aktor, { atrybut, umiejetnosc, cele }), ...wiersze],
    uwaga: L(`EL.Okno.poszukiwaniaTrudnosc.${rodzaj}`),
    spor: null, umiejetnosc, doliczCiagly: true,
    dodatki: { test: { atrybut, umiejetnosc }, okno: { linie: [...dopisek, ...linie] } }
  });
  if (wynik) await aktor.update({ "system.okno": okno });
  return wynik;
}

/** Kara 2 kości z cech plemion (Trochę boli, ale dam radę…, Krąg Walki): zaznaczona pozycja okna testu. */
const KARA_CECHY = -2;
const wierszKary = etykieta => ({ etykieta, wartosc: KARA_CECHY, aktywne: true });

/** Okno wyboru bez „Licz jako akcję Okna” (drugi krok Pracy). */
async function oknoWyboru({ tytul, opis, pola, ok, ikona }) {
  return foundry.applications.api.DialogV2.prompt(oknoDialogu({
    window: { title: tytul },
    classes: ["eleora", "eleora-okno-testu"],
    position: { width: 420 },
    content: `<div class="eleora-test eleora-okno-czasu">${opis ? `<p class="uwaga">${esc(opis)}</p>` : ""}<div class="pola">${pola}</div></div>`,
    rejectClose: false,
    ok: { label: ok, icon: ikona, callback: (ev, przycisk) => new foundry.applications.ux.FormDataExtended(przycisk.form).object }
  }));
}

const opcjeListy = (klucze, etykieta) => klucze.map(k => `<option value="${k}">${esc(etykieta(k))}</option>`).join("");

/**
 * Praca: wybór rodzaju (Praca Zarobkowa, Polowanie z cechą Luborian, Walki, Kradzież, Alchemia), potem umiejętności
 * i miejsca Kradzieży, a na końcu zwykłe okno testu. Karta w czacie liczy zarobek, obrażenia albo karę i ma przyciski
 * „Dodaj do sakiewki” i „Przyjmij obrażenia” (czat/karty.mjs). Polowanie i Praca w czasie Odpoczynku (Trochę boli,
 * ale dam radę…) nie zużywają akcji Okna. Krąg Walki dorzuca po teście Pracy test Plotkowania, oba z karą 2 kości.
 */
export async function praca(aktor) {
  const efekty = aktor.system.atuty ?? [];
  const rodzaje = rodzajePracy(efekty);
  const wOdpoczynku = maEfektOkna(efekty, "pracaWOdpoczynku");
  const zPlotkowaniem = maEfektOkna(efekty, "plotkowanieWPracy");
  const pola = [`<label>${esc(L("EL.Okno.rodzaj"))} <select name="rodzaj">${opcjeListy(rodzaje, k => L(`EL.Praca.rodzaj.${k}`))}</select></label>`,
    wOdpoczynku && `<label data-tooltip="${esc(L("EL.Praca.wOdpoczynkuOpis"))}">${esc(L("EL.Praca.wOdpoczynku"))} <input type="checkbox" name="wOdpoczynku"></label>`,
    zPlotkowaniem && `<label data-tooltip="${esc(L("EL.Praca.zPlotkowaniemOpis"))}">${esc(L("EL.Praca.zPlotkowaniem"))} <input type="checkbox" name="zPlotkowaniem"></label>`
  ].filter(Boolean).join("");
  const d = await oknoAkcji({ tytul: L("EL.Okno.akcje.praca"), opis: L("EL.Praca.opis"), pola, ok: L("EL.Praca.dalej"), ikona: "fa-solid fa-hammer" });
  if (!d) return null;
  const rodzaj = rodzaje.includes(d.rodzaj) ? d.rodzaj : "zarobkowa";
  const odpoczynek = wOdpoczynku && !!d.wOdpoczynku;
  const plotkowanie = zPlotkowaniem && !!d.zPlotkowaniem;

  // Drugi krok: umiejętność (gdy jest wybór) i miejsce Kradzieży.
  const umiejetnosci = umiejetnosciPracy(rodzaj, efekty);
  let umiejetnosc = umiejetnosci[0];
  let miejsce = null;
  if (umiejetnosci.length > 1 || rodzaj === "kradziez") {
    const krok = [
      umiejetnosci.length > 1 && `<label>${esc(L("EL.Praca.umiejetnosc"))} <select name="umiejetnosc">${opcjeListy(umiejetnosci, k => L(UMIEJETNOSCI[k].etykieta))}</select></label>`,
      rodzaj === "kradziez" && `<label>${esc(L("EL.Praca.miejsce"))} <select name="miejsce">${opcjeListy(Object.keys(MIEJSCA_KRADZIEZY),
        k => F("EL.Praca.miejsceOpcja", { nazwa: L(`EL.Praca.miejsca.${k}`), nagroda: MIEJSCA_KRADZIEZY[k].nagroda, trudnosc: MIEJSCA_KRADZIEZY[k].trudnosc }))}</select></label>`
    ].filter(Boolean).join("");
    const w = await oknoWyboru({ tytul: L(`EL.Praca.rodzaj.${rodzaj}`), opis: L(`EL.Praca.opisRodzaju.${rodzaj}`), pola: krok, ok: L("EL.Praca.dalej"), ikona: "fa-solid fa-hammer" });
    if (!w) return null;
    if (umiejetnosci.includes(w.umiejetnosc)) umiejetnosc = w.umiejetnosc;
    if (rodzaj === "kradziez") miejsce = w.miejsce in MIEJSCA_KRADZIEZY ? w.miejsce : "wies";
  }

  // Polowanie jest darmowe (raz w tygodniu), a Praca w czasie Odpoczynku nie zużywa akcji Okna.
  const liczy = !!d.liczy && rodzaj !== "polowanie" && !odpoczynek;
  const { okno, linie } = poAkcji(aktor, "praca", liczy);
  const atrybut = UMIEJETNOSCI[umiejetnosc].atrybut;
  let wiersze = wierszeTestu(aktor, { atrybut, umiejetnosc, cele: celeOkna(aktor.system.okno, "praca") });
  const dopisek = [];
  if (rodzaj === "polowanie") dopisek.push(L("EL.Praca.polowanieLinia"));
  if (odpoczynek) { wiersze.push(wierszKary(L("EL.Praca.wOdpoczynkuWiersz"))); dopisek.push(L("EL.Praca.wOdpoczynkuLinia")); }
  if (plotkowanie) wiersze.push(wierszKary(L("EL.Praca.zPlotkowaniemWiersz")));
  // Rzemiosło z tą umiejętnością: pozycja bez kości, zaznaczona; zarobek razy dwa (Praca Zarobkowa i Polowanie).
  const rzemioslo = ["zarobkowa", "polowanie"].includes(rodzaj) ? rzemiosloDla(umiejetnosc, aktor.items) : "";
  if (["zarobkowa", "polowanie"].includes(rodzaj)) {
    wiersze.push({ etykieta: rzemioslo ? F("EL.Praca.rzemiosloWiersz", { nazwa: rzemioslo }) : L("EL.Praca.rzemiosloBrak"),
      wartosc: 0, bezLiczby: true, aktywne: !!rzemioslo, rzemioslo: true, opis: L("EL.Praca.rzemiosloOpis") });
  }
  // Alchemia: Zestaw i Pracownia (także ze schowka), darmowe sukcesy z Bagiennej Alchemii, przypomnienie o Arcyalchemii.
  let auto = 0;
  if (rodzaj === "alchemia") {
    const n = narzedziaAlchemii(aktor.items.map(i => i.name), wiersze);
    wiersze = [...n.wiersze, ...n.nowe];
    auto = sukcesyAlchemii(efekty);
    if (auto) dopisek.push(F("EL.Praca.sukcesyAlchemii", { ile: auto }));
  }
  const m = miejsce ? MIEJSCA_KRADZIEZY[miejsce] : null;
  const naKarte = {
    rodzaj, ...(miejsce ? { miejsce, zdrowieMax: aktor.system.zdrowie?.max ?? 0 } : {}),
    ...(rodzaj === "alchemia" && maEfektOkna(efekty, "arcyalchemia") ? { arcyalchemia: true } : {}),
    rzemioslo: "", dodano: 0, przyjete: 0
  };
  const wynik = await przeprowadzTest(aktor, {
    tytul: F("EL.Praca.tytul", { rodzaj: L(`EL.Praca.rodzaj.${rodzaj}`) }),
    podtytul: `${L(UMIEJETNOSCI[umiejetnosc].etykieta)} · ${L(ATRYBUTY[atrybut].etykieta)}`,
    wiersze, spor: null, umiejetnosc,
    trudnosc: rodzaj === "kradziez", domyslnaTrudnosc: m?.trudnosc ?? 0,
    uwaga: m ? F("EL.Praca.uwagaKradziezy", { trudnosc: m.trudnosc }) : "",
    przedRzutem: wybor => { naKarte.rzemioslo = wybor.wiersze.some(w => w.rzemioslo && w.aktywne) ? rzemioslo || L("EL.Praca.rzemiosloBrak") : ""; },
    dodatki: { test: { atrybut, umiejetnosc }, praca: naKarte, ...(auto ? { auto } : {}), okno: { linie: [...dopisek, ...linie] } }
  });
  if (!wynik) return wynik;
  await aktor.update({ "system.okno": okno });
  // Krąg Walki: Plotkowanie w ramach tej Pracy, z karą 2 kości, bez osobnej akcji Okna.
  if (plotkowanie) await testPoszukiwan(aktor, "plotkowanie", { liczy: false, wiersze: [wierszKary(L("EL.Praca.zPlotkowaniemWiersz"))],
    linie: [L("EL.Praca.zPlotkowaniemLinia")] });
  return wynik;
}

/**
 * Pacjenci do wyboru: ta postać, postacie z żetonem na oglądanej scenie (gracz nie widzi ukrytych przez MG) i wskazane
 * klawiszem T. Wskazane są zaznaczone.
 * @returns {{aktor: Actor, wskazany: boolean}[]}
 */
function kandydaciOpieki(aktor) {
  const wskazani = [...(game.user?.targets ?? [])].map(t => t.actor).filter(Boolean);
  // Postacie z żetonem na oglądanej scenie (bez mapy: żadne), sam opiekun i wskazani klawiszem T.
  const scena = canvas?.scene ?? game.scenes?.viewed;
  const naScenie = (scena?.tokens?.contents ?? []).filter(t => game.user?.isGM || !t.hidden).map(t => t.actor).filter(a => a?.type === "postac");
  const lista = [aktor, ...naScenie, ...wskazani];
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

/**
 * Trening: wybór celu (atrybut albo umiejętność z kosztem następnego poziomu i zebraną zniżką) albo nauki nowej
 * zdolności, zaklęcia lub receptury. Cel idzie do zwykłego okna testu; karta w czacie liczy zniżkę i ma przycisk
 * „Zapisz zniżkę”. Nauka daje tylko kartę czatu. Gdy postaci brakuje wolnych PD na poziom (po zebranej zniżce), lista
 * celów i karta w czacie to mówią; system nie blokuje treningu.
 */
export async function trening(aktor) {
  const s = aktor.system;
  const cele = celeTreningu({ atrybuty: s.atrybuty, umiejetnosci: s.umiejetnosci, efekty: s.atuty ?? [],
    startowe: poziomyStartowe(aktor.items), treningi: aktor.getFlag(SYSTEM_ID, FLAGA_TRENINGI) ?? [], wolne: Number(s.pd?.wartosc) || 0 });
  const nazwa = c => L((c.rodzaj === "atrybut" ? ATRYBUTY : UMIEJETNOSCI)[c.klucz].etykieta);
  const opcja = c => `<option value="${c.rodzaj}:${c.klucz}">${esc(F("EL.Trening.cel", { ...c, nazwa: nazwa(c) }))}${
    c.brakuje ? esc(F("EL.Trening.celBrakPd", { brakuje: c.brakuje })) : ""}</option>`;
  const grupa = (rodzaj, etykieta) => {
    const lista = cele.filter(c => c.rodzaj === rodzaj);
    return lista.length ? `<optgroup label="${esc(L(etykieta))}">${lista.map(opcja).join("")}</optgroup>` : "";
  };
  const pola = `<label>${esc(L("EL.Trening.co"))} <select name="cel"><option value="nauka">${esc(L("EL.Trening.nauka"))}</option>
    ${grupa("umiejetnosc", "EL.Trening.grupaUmiejetnosci")}${grupa("atrybut", "EL.Trening.grupaAtrybuty")}</select></label>
    <label>${esc(L("EL.Trening.nazwa"))} <input type="text" name="nazwa" placeholder="${esc(L("EL.Trening.nazwaPodpowiedz"))}"></label>`;
  const d = await oknoAkcji({ tytul: L("EL.Okno.akcje.trening"), opis: L("EL.Trening.opis"), pola, ok: L("EL.Trening.dalej"), ikona: "fa-solid fa-dumbbell" });
  if (!d) return null;
  const cel = cele.find(c => `${c.rodzaj}:${c.klucz}` === d.cel);
  const { okno, linie } = poAkcji(aktor, "trening", !!d.liczy);

  if (!cel) {
    const tytul = String(d.nazwa ?? "").trim();
    await aktor.update({ "system.okno": okno });
    const tekst = [tytul ? F("EL.Trening.naukaCzat", { nazwa: tytul }) : L("EL.Trening.naukaBezNazwy"), ...linie];
    return naCzat(`<h3>${esc(L("EL.Trening.naukaTytul"))}</h3>${tekst.map(t => `<p>${esc(t)}</p>`).join("")}`, { aktor });
  }

  const atrybut = cel.rodzaj === "atrybut" ? cel.klucz : UMIEJETNOSCI[cel.klucz].atrybut;
  const umiejetnosc = cel.rodzaj === "umiejetnosc" ? cel.klucz : null;
  // Stary (skrypt `dwaTreningi`): nauka umiejętności od zera wymaga dwóch akcji Treningu; okno i karta tylko o tym piszą.
  const dwa = umiejetnosc && cel.poziom === 1 ? (s.skrypty ?? []).find(x => x.skrypt === "dwaTreningi")?.zrodlo ?? "" : "";
  const wynik = await przeprowadzTest(aktor, {
    tytul: F("EL.Trening.tytul", { nazwa: nazwa(cel) }),
    podtytul: umiejetnosc ? `${L(UMIEJETNOSCI[umiejetnosc].etykieta)} · ${L(ATRYBUTY[atrybut].etykieta)}` : L("EL.Test.samAtrybut"),
    wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc, cele: celeOkna(s.okno, "trening") }),
    uwaga: [F("EL.Trening.uwaga", { poziom: cel.poziom }), ...(dwa ? [F("EL.Trening.dwaTreningi", { zrodlo: dwa })] : [])].join(" "),
    spor: null, umiejetnosc, doliczCiagly: true,
    dodatki: {
      test: { atrybut, umiejetnosc },
      trening: { rodzaj: cel.rodzaj, klucz: cel.klucz, nazwa: nazwa(cel), poziom: cel.poziom, koszt: cel.koszt, dotychczas: cel.zebrane, zapisano: 0,
        wolne: Number(s.pd?.wartosc) || 0, ...(dwa ? { dwaTreningi: dwa } : {}) },
      okno: { linie }
    }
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
