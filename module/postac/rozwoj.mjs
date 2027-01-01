/**
 * Archetypy, typy, plemię i stan na postaci. Hook createItem działa niezależnie od tego, skąd przyszedł przedmiot
 * (karta, kompendium, makro). Pyta tylko użytkownika, który go dodał:
 * - drugie plemię albo stan, drugi typ tego samego archetypu, ten sam archetyp → zastąpić stary?
 * - typ bez swojego archetypu → archetyp dochodzi sam z kompendium „Archetypy i Typy”;
 * - plemię → od razu umiejętności startowe, premie, cechy plemienne i przedmioty, potem pytania o to, co gracz wybiera;
 * - stan → ustawić umiejętności startowe (w tym jedną do wyboru), dodać startowy ekwipunek i sakiewkę?
 * Usunięcie albo zamiana plemienia i stanu cofa ich umiejętności startowe i premie, bo bez nich kosztowałyby PD.
 * Zasada domowa o powtórzonej umiejętności startowej (rozstrzygnijPowtorzonaStartowa): usunięcie jednego z pary cofa
 * zamianę zapisaną w drugim.
 * - atut, który coś daje albo zabiera na początku gry (rules/poczatek.mjs) → w trakcie tworzenia od razu, u gotowej
 *   postaci po pytaniu. Usunięcie go w trakcie tworzenia wszystko cofa, a potem tylko umiejętności startowe.
 * Darmowe atuty od stanu i od atutu (rules/darmowe.mjs) dochodzą po nim, z oknami tam, gdzie gracz coś wybiera
 * (`dokonczDarmowe`), i znikają, gdy nie ma już niczego, co je daje (`uzgodnijDarmowe`).
 * Z plemieniem znikają też jego cechy, a w trakcie tworzenia postaci także przedmioty i receptury, a ze stanem ekwipunek i sakiewka.
 *
 * Zdolności z osiągniętych poziomów archetypu i typu są na postaci osobnymi przedmiotami (Item „zdolnosc”). Po każdej
 * zmianie archetypu albo typu `uzgodnijZdolnosci` dodaje brakujące, poprawia zmienione i usuwa zbędne. Zmiana
 * zrobiona w samej zdolności zapisuje się też w jej archetypie albo typie, więc obie wersje są zawsze takie same.
 *
 * Poziom archetypu albo typu z polem `przedmioty` (Podstawowa Formuła, Podstawowa Inwokacja) daje te przedmioty
 * z kompendiów magii albo Okrzyków po osiągnięciu poziomu (`uzgodnijPrzedmiotyPoziomow`), każdy raz: usunięty ręcznie
 * nie wraca. Okrzyk z poziomu (Do Obrony!, Trafna Obelga) znika, gdy postać straci ten poziom.
 *
 * Atut z polem `okrzyk` (Pomoc, Przerażenie…) dodaje ten okrzyk z kompendium „Okrzyki” na kartę, a usunięty atut go
 * zabiera (`uzgodnijOkrzyki`). Okrzyk przeciągnięty ręcznie nie należy do żadnego atutu i zostaje.
 */
import { SYSTEM_ID, ATRYBUTY, UMIEJETNOSCI, IKONY_PRZEDMIOTOW, KOMPENDIA_DO_WYBORU, RODZAJE_RECEPTUR, RODZAJE_WEZWAN, ZAKLECIA_POCZATKU } from "../config.mjs";
import { kompendium } from "../kompendia.mjs";
import {
  FLAGA_POWTORZONE, powtorzoneStartowe, opcjePowtorzonej, rozstrzygnijPowtorzona, cofnijPowtorzona, zamianyDoCofniecia
} from "../rules/rozwoj.mjs";
import { poziomyStartowe, cofnijStartowe, cofnijAtrybuty, oczekiwaneZdolnosci, roznicaZdolnosci, zapiszWPoziomie, grupaCechy, okrzykiZAtutow, przedmiotyPoziomow, naprawDanePrzedmiotow,
  przedmiotyPonadPoziom } from "../rules/rozwoj.mjs";
import { pasujeDoFrazy } from "../rules/lista.mjs";
import { czekajaceWybory, kluczWyboru, znacznikPoczatku, flagaPoczatku } from "../rules/plemie.mjs";
import {
  FLAGA_NALICZONE, FLAGA_KUPIONE, naliczone, naliczonyPoczatek, maPoczatek, taSamaNazwa, sakiewkaPoczatkowa, wGroszach, naSakiewke, zabieraRzecz, doPrzywrocenia, niepuste
} from "../rules/poczatek.mjs";
import { bezCzesci, roznicaPoczatku } from "../rules/odswiezanie.mjs";
import { darmoweAtuty, darmowyAtut, czekajaceDarmowe, czekajaceZaklecia, zbedneZaklecia, zaNiskiAtrybut, ZNAK_ATUTU, ZNAK_SLOWA, ZNAK_ZAKLECIA } from "../rules/darmowe.mjs";
import { formatCeny } from "../rules/zakupy.mjs";
import { nazwaZrodlowa, czyZestaw, kopiePakietu, nazwyZrodlowe, rozlozZestaw, rzeczZPakietu, sztukiZestawu, zawartoscZestawu } from "../rules/miejsca.mjs";
import { brawuraPoZmianieLimitu } from "../rules/heroizm.mjs";
import { ukryjWarianty, wariantyPustego, kosztGrupy, czyPusty } from "../rules/warianty.mjs";
import { oknoDialogu } from "../wyglad.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const { DialogV2 } = foundry.applications.api;

/** Kompendia, w których szukamy startowego ekwipunku (po nazwie). */
const KOMPENDIA_EKWIPUNKU = ["przedmioty", "bron", "pancerze"];
/** Wybór w plemieniu może dać też atut (darmowy Brawurowy Popis z Lwiej Brawury). */
const KOMPENDIA_WYBORU = [...KOMPENDIA_EKWIPUNKU, "atuty"];

/** Typy przedmiotów, które stan, plemię albo atut daje po nazwie. */
export const TYPY_RZECZY = ["przedmiot", "bron", "pancerz", "tarcza"];

/** Zmiany robione przez uzgadnianie: hooki ich nie obsługują, żeby nie powstała pętla. */
const synchronizacja = () => ({ eleoraSynchronizacja: true });

const zPoziomami = item => item.type === "archetyp" || item.type === "typ";

/** Czy zmianę przedmiotu ma obsłużyć ten klient: zrobił ją ten użytkownik na postaci albo BN-ie. */
const mojaZmiana = (item, opcje, userId) => userId === game.user.id && !opcje?.eleoraSynchronizacja
  && item.parent instanceof Actor && item.parent.type !== "bestia";

export function zarejestrujRozwoj() {
  // Zdolność przeciągnięta z innej postaci nie należy do żadnego archetypu tej postaci. W kompendium i w świecie
  // `zrodlo` zostaje: po nim import treści (tools/import-tresci.mjs) poznaje kopię zdolności z archetypu.
  Hooks.on("preCreateItem", (item, dane, opcje) => {
    if (item.type === "zdolnosc" && item.parent instanceof Actor && !opcje.eleoraSynchronizacja) item.updateSource({ "system.zrodlo": "", "system.poziom": 0 });
    // Okrzyk przeciągnięty ręcznie (także z innej postaci) nie należy do atutu tej postaci.
    if (item.type === "okrzyk" && item.parent instanceof Actor && !opcje.eleoraSynchronizacja && item.system.zrodlo) item.updateSource({ "system.zrodlo": "" });
    // Przedmiot z poziomu przeciągnięty ręcznie (także z innej postaci) nie należy do poziomu tej postaci.
    if (item.parent instanceof Actor && !opcje.eleoraSynchronizacja && item.getFlag(SYSTEM_ID, FLAGA_PRZEDMIOTU_POZIOMU)) {
      item.updateSource({ [`flags.${SYSTEM_ID}.${FLAGA_PRZEDMIOTU_POZIOMU}`]: null });
    }
    // Kopia z innej postaci: na tej karcie jeszcze niczego nie dała.
    if (item.parent instanceof Actor && naliczone(item)) item.updateSource({ [`flags.${SYSTEM_ID}.${FLAGA_NALICZONE}`]: false });
  });
  Hooks.on("createItem", async (item, opcje, userId) => {
    if (!mojaZmiana(item, opcje, userId)) return;
    const aktor = item.parent;
    try {
      if (!opcje?.eleoraBezPytan) await poDodaniu(aktor, item, opcje);
      if (zPoziomami(item)) await uzgodnijZdolnosci(aktor);
      if (item.type === "cecha" && item.system.okrzyk?.trim()) await uzgodnijOkrzyki(aktor);
    } catch (e) {
      console.error(`${SYSTEM_ID} | rozwój postaci`, e);
    }
  });
  // Limit Kości Brawury sprzed zmiany: po zmianie albo usunięciu przedmiotu bieżące kości przycina przytnijBrawure.
  Hooks.on("preDeleteItem", (item, opcje) => { zapamietajLimitBrawury(item, opcje); });
  // Typ wskazuje archetyp nazwą, więc zmiana nazwy archetypu musi przejść na jego typy.
  Hooks.on("preUpdateItem", (item, zmiany, opcje) => {
    zapamietajLimitBrawury(item, opcje);
    if (item.type !== "archetyp" || !zmiany.name || zmiany.name === item.name) return;
    if (item.parent instanceof Actor) zmiany.name = wolnaNazwaArchetypu(item.parent, zmiany.name, item.id);
    opcje.eleoraStaraNazwa = item.name;
  });
  Hooks.on("updateItem", async (item, zmiany, opcje, userId) => {
    if (!mojaZmiana(item, opcje, userId)) return;
    const aktor = item.parent;
    try {
      await przytnijBrawure(aktor, opcje);
      if (item.type === "zdolnosc") return await zapiszWArchetypie(aktor, item, zmiany);
      if (item.type === "cecha" && zmiany.system?.okrzyk !== undefined) await uzgodnijOkrzyki(aktor, item.id);
      if (item.type === "cecha" && zmiany.system?.poczatek) return await poZmianieAtutu(aktor, item);
      if (!zPoziomami(item)) return;
      const typy = opcje.eleoraStaraNazwa ? aktor.items.filter(i => i.type === "typ" && i.system.archetyp === opcje.eleoraStaraNazwa) : [];
      if (typy.length) await aktor.updateEmbeddedDocuments("Item", typy.map(t => ({ _id: t.id, "system.archetyp": item.name })), synchronizacja());
      await uzgodnijZdolnosci(aktor);
    } catch (e) {
      console.error(`${SYSTEM_ID} | rozwój postaci`, e);
    }
  });
  Hooks.on("deleteItem", (item, opcje, userId) => {
    if (!mojaZmiana(item, opcje, userId)) return;
    przytnijBrawure(item.parent, opcje).catch(e => console.error(`${SYSTEM_ID} | rozwój postaci`, e));
    if (zPoziomami(item)) uzgodnijZdolnosci(item.parent);
    else if (item.type === "cecha") {
      usunZalezne(item.parent, item);
      if (item.system.okrzyk?.trim()) uzgodnijOkrzyki(item.parent);
      if (naliczone(item)) cofnijAtut(item.parent, item).catch(e => console.error(`${SYSTEM_ID} | rozwój postaci`, e));
    }
    else if (item.type === "plemie" || item.type === "stan") {
      cofnijPoczatek(item.parent, item).catch(e => console.error(`${SYSTEM_ID} | rozwój postaci`, e));
    }
  });
}

/** Zapisz w opcjach zmiany limit Kości Brawury postaci przed zmianą przedmiotu. */
function zapamietajLimitBrawury(item, opcje) {
  if (item.parent instanceof Actor && item.parent.type !== "bestia") opcje.eleoraBrawuraMax = item.parent.system.heroizm?.brawuraMax ?? 0;
}

/** Po zmianie przedmiotu: limit Kości Brawury spadł (usunięty albo zmieniony atut, inne plemię), więc kości najwyżej do niego. */
async function przytnijBrawure(aktor, opcje) {
  if (opcje?.eleoraBrawuraMax === undefined || !(Number(aktor.system.heroizm?.brawura) > 0)) return;
  // Dokumentacja Foundry nie obiecuje, że w hakach updateItem i deleteItem karta postaci jest już przeliczona po zmianie
  // przedmiotu. Ze starym limitem kości by się nie przycięły, więc przeliczamy ją tu sami (tylko gdy jest co przycinać).
  aktor.reset();
  const h = aktor.system.heroizm ?? {};
  const nowa = brawuraPoZmianieLimitu(h.brawura, opcje.eleoraBrawuraMax, h.brawuraMax);
  if (nowa !== null) await aktor.update({ "system.heroizm.brawura": nowa });
}

function poDodaniu(aktor, item, opcje) {
  switch (item.type) {
    case "plemie": return poPlemieniu(aktor, item, opcje);
    case "stan": return poStanie(aktor, item, opcje);
    case "typ": return poTypie(aktor, item, opcje);
    case "cecha": return poAtucie(aktor, item);
    case "archetyp": return jedenNaAktorze(aktor, item, i => i.type === "archetyp" && i.name === item.name);
  }
}

/** Nazwa łączy archetyp z typem, więc na jednej postaci nie może się powtarzać: zajęta dostaje numer. */
export function wolnaNazwaArchetypu(aktor, podstawa, pominId = null) {
  const zajete = aktor.items.filter(i => i.type === "archetyp" && i.id !== pominId).map(i => i.name);
  let nazwa = podstawa;
  for (let n = 2; zajete.includes(nazwa); n++) nazwa = `${podstawa} ${n}`;
  return nazwa;
}

/** Opis zapisany bez synchronizacji (edytor otwarty w czasie odświeżenia): przenieś go po zamknięciu edytora. */
export function poZapisieOpisu(item) {
  if (!(item.parent instanceof Actor) || item.parent.type === "bestia") return;
  if (item.type === "zdolnosc") zapiszWArchetypie(item.parent, item, { system: { opis: true } });
  else if (zPoziomami(item)) uzgodnijZdolnosci(item.parent);
}

/** Uzgadnianie jednej postaci idzie po kolei: dwa naraz dodałyby tę samą zdolność dwa razy. */
const kolejki = new WeakMap();
function poKolei(aktor, praca) {
  const wynik = (kolejki.get(aktor) ?? Promise.resolve()).then(praca)
    .catch(e => console.error(`${SYSTEM_ID} | zdolności postaci`, e));
  kolejki.set(aktor, wynik);
  return wynik;
}

/** Jak poKolei, ale błąd dostaje wywołujący. */
async function poKoleiZBledem(aktor, praca) {
  let blad = null;
  await poKolei(aktor, async () => { try { await praca(); } catch (e) { blad = e; } });
  if (blad) throw blad;
}

/** Poczekaj, aż skończą się zmiany na karcie, które już stoją w kolejce. */
export const poczekajNaKarte = aktor => poKolei(aktor, () => {});

/** Zdolności na karcie zgodne z archetypami, typami i ich poziomem, także na niepowiązanych żetonach tej postaci. */
export async function uzgodnijZdolnosci(aktor) {
  if (aktor.type === "bestia") return;
  await poKolei(aktor, () => uzgodnij(aktor));
  if (aktor.isToken) return;
  for (const t of aktor.getDependentTokens()) {
    if (!t.actorLink && t.actor?.isOwner) await poKolei(t.actor, () => uzgodnij(t.actor));
  }
}

async function uzgodnij(aktor) {
  const oczekiwane = oczekiwaneZdolnosci(archetypyPostaci(aktor), numer => F("EL.Archetyp.poziomN", { numer }));
  const { dodaj, zmien, usun } = roznicaZdolnosci(oczekiwane, aktor.items.filter(i => i.type === "zdolnosc"));
  const dane = z => ({ name: z.nazwa, system: { opis: z.opis, efekty: foundry.utils.deepClone(z.efekty), czasowy: foundry.utils.deepClone(z.czasowy), skrypt: z.skrypt ?? "", warunek: z.warunek ?? "" } });
  if (usun.length) await aktor.deleteEmbeddedDocuments("Item", usun, synchronizacja());
  if (zmien.length) await aktor.updateEmbeddedDocuments("Item", zmien.map(({ id, zdolnosc, wylaczSytuacje }) => {
    const d = { _id: id, ...dane(zdolnosc) };
    if (wylaczSytuacje) d.system.sytuacja = false;
    return d;
  }), synchronizacja());
  if (dodaj.length) {
    await aktor.createEmbeddedDocuments("Item", dodaj.map(z => foundry.utils.mergeObject(dane(z), {
      type: "zdolnosc", img: IKONY_PRZEDMIOTOW.zdolnosc, system: { zrodlo: z.zrodlo, poziom: z.poziom }
    })), synchronizacja());
  }
  await uzgodnijPrzedmiotyPoziomow(aktor);
}

/** Kompendia, w których szukamy przedmiotów z poziomów archetypu i typu (pole `przedmioty`). */
const KOMPENDIA_PRZEDMIOTOW_POZIOMU = ["arkana", "wiara", "dzika-magia", "zaklecia", "okrzyki"];
/** Flaga postaci: klucze przedmiotów z poziomów, które już dostała (rules/rozwoj.mjs → przedmiotyPoziomow). */
const FLAGA_PRZEDMIOTOW_POZIOMU = "przedmiotyPoziomow";
/** Flaga postaci: jednorazowa naprawa `przedmiotyPoziomow` (rules/rozwoj.mjs → naprawDanePrzedmiotow) już zrobiona. */
const FLAGA_NAPRAWY_PRZEDMIOTOW = "przedmiotyPoziomowNaprawione";
/** Flaga przedmiotu: klucz poziomu, z którego go dodano (rules/rozwoj.mjs → przedmiotyPonadPoziom). */
const FLAGA_PRZEDMIOTU_POZIOMU = "przedmiotPoziomu";

/**
 * Przedmioty z osiągniętych poziomów (pole poziomu `przedmioty`): brakujące z kompendiów magii, każdy raz. Przedmiot,
 * który postać już ma (ta sama nazwa), tylko się zapisuje jako dany. Brak w kompendium: ostrzeżenie, a przy następnym
 * uzgadnianiu kolejna próba. Okrzyk z poziomu, którego postać już nie ma, znika, a jego klucz wypada z flagi.
 */
async function uzgodnijPrzedmiotyPoziomow(aktor) {
  const archetypy = archetypyPostaci(aktor);
  let zapisane = aktor.getFlag(SYSTEM_ID, FLAGA_PRZEDMIOTOW_POZIOMU) ?? [];
  const ponad = przedmiotyPonadPoziom(archetypy, aktor.items.map(i => ({ id: i.id, type: i.type, klucz: i.getFlag(SYSTEM_ID, FLAGA_PRZEDMIOTU_POZIOMU) })));
  if (ponad.usun.length) {
    await aktor.deleteEmbeddedDocuments("Item", ponad.usun, synchronizacja());
    zapisane = zapisane.filter(k => !ponad.klucze.includes(k));
    await aktor.setFlag(SYSTEM_ID, FLAGA_PRZEDMIOTOW_POZIOMU, zapisane);
  }
  // Jednorazowa naprawa flagi z czasów, gdy zdolność o tej samej nazwie liczyła się jako przedmiot; potem ręcznie
  // usunięty przedmiot nie wraca.
  const naprawa = !aktor.getFlag(SYSTEM_ID, FLAGA_NAPRAWY_PRZEDMIOTOW);
  const dane = naprawa ? naprawDanePrzedmiotow(zapisane, aktor.items.contents) : zapisane;
  if (naprawa) await aktor.setFlag(SYSTEM_ID, FLAGA_NAPRAWY_PRZEDMIOTOW, true);
  // Zdolność poziomu nosi czasem nazwę przyznawanego przedmiotu („Formuła Bryzara”), więc się nie liczy.
  const posiadane = aktor.items.filter(i => i.type !== "zdolnosc").map(i => i.name);
  const lista = przedmiotyPoziomow(archetypy, { dane, posiadane });
  if (!lista.length) {
    if (dane.length !== zapisane.length) await aktor.setFlag(SYSTEM_ID, FLAGA_PRZEDMIOTOW_POZIOMU, dane);
    return;
  }
  const nowe = [], dodane = [], brak = [];
  const nazwy = new Set();
  for (const p of lista) {
    // Ta sama nazwa z dwóch poziomów: jeden przedmiot.
    if (p.posiada || nazwy.has(p.nazwa.toLocaleLowerCase("pl"))) { dodane.push(p.klucz); continue; }
    const wzor = await znajdzWKompendiach(p.nazwa, KOMPENDIA_PRZEDMIOTOW_POZIOMU);
    if (!wzor) { brak.push(p.nazwa); continue; }
    const d = wzor.toObject();
    delete d._id;
    foundry.utils.setProperty(d, `flags.${SYSTEM_ID}.${FLAGA_PRZEDMIOTU_POZIOMU}`, p.klucz);
    nowe.push(d);
    nazwy.add(p.nazwa.toLocaleLowerCase("pl"));
    dodane.push(p.klucz);
  }
  if (nowe.length) await aktor.createEmbeddedDocuments("Item", nowe, { ...synchronizacja(), eleoraBezPytan: true });
  if (dodane.length) await aktor.setFlag(SYSTEM_ID, FLAGA_PRZEDMIOTOW_POZIOMU, [...dane, ...dodane]);
  if (brak.length) ui.notifications.warn(F("EL.Rozwoj.brakPrzedmiotuPoziomu", { lista: brak.join(", ") }));
}

/**
 * Okrzyki z atutów zgodne z atutami postaci (rules/rozwoj.mjs → okrzykiZAtutow). Brak okrzyku w kompendium: ostrzeżenie.
 * `zmieniony`: id atutu, w którym gracz zmienił pole „okrzyk” (jego stary okrzyk ustępuje nowemu).
 */
export function uzgodnijOkrzyki(aktor, zmieniony = null) {
  return poKolei(aktor, async () => {
    const { dodaj, usun } = okrzykiZAtutow(aktor.items.contents, { zmieniony });
    if (usun.length) await aktor.deleteEmbeddedDocuments("Item", usun, synchronizacja());
    const nowe = [], brak = [];
    for (const { atut, nazwa } of dodaj) {
      const wzor = await znajdzWKompendiach(nazwa, ["okrzyki"])
        ?? game.items.find(i => i.type === "okrzyk" && i.visible && taSamaNazwa(i.name, nazwa));
      if (wzor?.type !== "okrzyk") { brak.push(nazwa); continue; }
      const dane = wzor.toObject();
      delete dane._id;
      dane.system.zrodlo = atut;
      nowe.push(dane);
    }
    if (nowe.length) await aktor.createEmbeddedDocuments("Item", nowe, { ...synchronizacja(), eleoraBezPytan: true });
    if (brak.length) ui.notifications.warn(F("EL.Rozwoj.brakOkrzyku", { lista: brak.join(", ") }));
  });
}

/** Zdolność zmieniona na karcie: zapisz to samo w poziomie jej archetypu albo typu. */
function zapiszWArchetypie(aktor, item, zmiany) {
  return poKolei(aktor, async () => {
    const rodzic = aktor.items.get(item.system.zrodlo);
    if (!rodzic) return;
    const z = {};
    if ("name" in zmiany) z.nazwa = item.name;
    for (const pole of ["opis", "efekty", "czasowy", "skrypt", "warunek"]) if (pole in (zmiany.system ?? {})) z[pole] = foundry.utils.deepClone(item._source.system[pole]);
    const zapis = Object.keys(z).length ? zapiszWPoziomie(rodzic.toObject().system, item.system.poziom, z) : null;
    if (zapis) await rodzic.update({ system: zapis }, synchronizacja());
  });
}

const zapytajOZamiane = (stare, item) => DialogV2.confirm(oknoDialogu({
  window: { title: L(`TYPES.Item.${item.type}`) }, rejectClose: false,
  content: `<p>${F("EL.Rozwoj.zastapic", { stare: foundry.utils.escapeHTML(stare.map(i => i.name).join(", ")), nowe: foundry.utils.escapeHTML(item.name) })}</p>`
}));

/**
 * Gdy aktor ma już taki przedmiot: zapytaj, czy zastąpić. Tak → usuń stare; nie → usuń nowy.
 * `zastap`: gracz już zdecydował (zamiana typu w kreatorze).
 */
async function jedenNaAktorze(aktor, item, pasuje, zastap = false) {
  const stare = aktor.items.filter(i => i.id !== item.id && pasuje(i));
  if (!stare.length) return true;
  if (zastap || await zapytajOZamiane(stare, item)) {
    await aktor.deleteEmbeddedDocuments("Item", stare.map(i => i.id));
    return { stare };
  }
  await item.delete();
  return false;
}

/**
 * Drugie plemię albo stan: zostaje jedno, a to, co dało stare, jest cofnięte. Zwraca listę usuniętych (pustą,
 * gdy to pierwsze) albo false, gdy nowe odpadło. Okna nie blokują karty, więc po każdej odpowiedzi trzeba sprawdzić, co na niej zostało.
 * Opcja `eleoraZastap`: gracz wybrał nowe z listy, więc już zdecydował.
 */
async function zamienPoczatek(aktor, item, opcje) {
  const inneTegoTypu = () => aktor.items.filter(i => i.type === item.type && i.id !== item.id);
  if (!inneTegoTypu().length) return [];
  const zastap = opcje?.eleoraZastap || await zapytajOZamiane(inneTegoTypu(), item);
  if (!aktor.items.has(item.id)) return false;
  if (!zastap) {
    await item.delete(synchronizacja());
    return false;
  }
  const stare = inneTegoTypu();
  await aktor.deleteEmbeddedDocuments("Item", stare.map(i => i.id), synchronizacja());
  for (const s of stare) await cofnijPoczatek(aktor, s);
  return stare;
}

/** Usunięta cecha z wyboru (luborskie pochodzenie Rzeczniaka): w trakcie tworzenia znika też przedmiot wybrany dzięki niej. */
function usunZalezne(aktor, cecha) {
  const z = znacznikPoczatku(cecha);
  return poKolei(aktor, async () => {
    const plemie = z?.opcja && wTworzeniu(aktor) ? aktor.items.get(z.zrodlo) : null;
    const klucze = (plemie?.system.wyborEkwipunku ?? []).filter(w => w.gdy === z.opcja).map(w => kluczWyboru({ rodzaj: "przedmiot", nazwa: w.nazwa }));
    const zalezne = aktor.items.filter(i => znacznikPoczatku(i)?.zrodlo === z?.zrodlo && klucze.includes(znacznikPoczatku(i)?.wybor));
    if (zalezne.length) await aktor.deleteEmbeddedDocuments("Item", zalezne.map(i => i.id));
  });
}

/** Czy postać jest jeszcze tworzona: gracz nie zakończył kreatora i nie zdobył PD na sesjach. */
const wTworzeniu = aktor => !aktor.system.tworzenie.zakonczone && aktor.system.pd.zdobyte <= 0;

/**
 * Cofnij to, co dało usunięte plemię albo stan: umiejętności startowe (jeśli nadal są na poziomie startowym), premie
 * i cechy plemienne. Przedmioty, receptury i sakiewkę tylko w trakcie tworzenia: potem to już używane rzeczy.
 */
function cofnijPoczatek(aktor, item) {
  oknaPoczatku.get(item.uuid)?.close(); // pytanie o usunięte plemię albo stan nie ma już sensu
  return poKolei(aktor, () => cofnij(aktor, item));
}

async function cofnij(aktor, item) {
  const tworzona = wTworzeniu(aktor);
  // Darmowe atuty od stanu rozlicza uzgodnijDarmowe: taki sam może dawać też atut postaci.
  const rzeczy = aktor.items.filter(i => znacznikPoczatku(i)?.zrodlo === item.id && !darmowyAtut(i) && (i.type === "cecha" || tworzona));
  const dalEkwipunek = rzeczy.some(i => TYPY_RZECZY.includes(i.type));
  if (rzeczy.length) await aktor.deleteEmbeddedDocuments("Item", rzeczy.map(i => i.id));
  await uzgodnijDarmowe(aktor);
  // Zasada domowa: zamiany powtórzonej umiejętności zapisane w drugim przedmiocie pary wracają, bo nie ma już powtórzenia.
  // Umiejętność wzięta zamiast powtórzonej cofa się jak startowa usuniętego przedmiotu.
  const zastepcze = [];
  for (const drugi of aktor.items.filter(i => (i.type === "plemie" || i.type === "stan") && i.type !== item.type)) {
    const zapisy = drugi.flags?.[SYSTEM_ID]?.[FLAGA_POWTORZONE];
    const doCofniecia = zamianyDoCofniecia(zapisy, item.system.umiejetnosci);
    if (!doCofniecia.length) continue;
    let lista = drugi.system.umiejetnosci.map(u => ({ umiejetnosc: u.umiejetnosc, poziom: u.poziom }));
    for (const z of doCofniecia) {
      lista = cofnijPowtorzona(lista, z);
      if (z.umiejetnosc) zastepcze.push({ umiejetnosc: z.umiejetnosc, poziom: z.poziom });
    }
    await drugi.update({ "system.umiejetnosci": lista, [`flags.${SYSTEM_ID}.${FLAGA_POWTORZONE}`]: zapisy.filter(z => !doCofniecia.includes(z)) }, synchronizacja());
  }
  const inne = poziomyStartowe(aktor.items.filter(i => i.type !== item.type));
  const um = aktor._source.system.umiejetnosci;
  const zmiany = {};
  // Z sakiewki znika tylko to, co dał stan. Pieniądze dopisane przez gracza zostają.
  if (item.type === "stan" && tworzona && (naliczone(item) || dalEkwipunek)) {
    const atuty = naliczoneAtuty(aktor);
    Object.assign(zmiany, zmianaSakiewki(aktor, sakiewkaPoczatkowa(null, atuty) - sakiewkaPoczatkowa(item.system, atuty)));
  }
  for (const [k, poziom] of Object.entries(cofnijStartowe(um, [...item.system.umiejetnosci, ...zastepcze], inne))) zmiany[`system.umiejetnosci.${k}.poziom`] = poziom;
  // Premia bez nazwy albo ze zmienioną wartością może być własnym bonusem gracza, więc zostaje.
  const premie = (item.system.premie ?? []).filter(p => p.nazwa);
  for (const k of new Set(premie.map(p => p.umiejetnosc))) {
    const bonusy = um[k]?.bonusy ?? [];
    const reszta = bonusy.filter(b => !premie.some(p => p.umiejetnosc === k && p.nazwa === b.nazwa && p.wartosc === b.wartosc));
    if (reszta.length < bonusy.length) zmiany[`system.umiejetnosci.${k}.bonusy`] = reszta;
  }
  if (Object.keys(zmiany).length) await aktor.update(zmiany);
}

/* ---------- Zasada domowa: powtórzona umiejętność startowa ---------- */

/**
 * Powtórzone umiejętności startowe postaci (plemię i stan dają tę samą) z umiejętnościami do wyboru zamiast nich.
 * Zasada domowa, gdy ustawienie świata `powtorzoneStartowe` jest włączone (odpowiedzi graczy, gracze 13,
 * docs/ODPOWIEDZI-GRACZY.md); bez niego pusta lista.
 * @returns {{umiejetnosc: string, poziom: number, wyzszy: number, gdzie: string, opcje: string[]}[]}
 */
export function powtorzoneNaPostaci(aktor) {
  if (!game.settings.get(SYSTEM_ID, "powtorzoneStartowe")) return [];
  const plemie = aktor.items.find(i => i.type === "plemie");
  const stan = aktor.items.find(i => i.type === "stan");
  if (!plemie || !stan) return [];
  const zajete = Object.keys(poziomyStartowe(aktor.items));
  return powtorzoneStartowe(plemie.system.umiejetnosci, stan.system.umiejetnosci)
    .map(w => ({ ...w, opcje: opcjePowtorzonej(w.umiejetnosc, zajete) }));
}

/**
 * Wybór gracza dla powtórzonej umiejętności startowej: `umiejetnosc` (ten sam atrybut, niższy z dwóch poziomów)
 * albo pusta = PD równe kosztowi tego poziomu. Zapis trafia do przedmiotu z niższym poziomem (lista umiejętności
 * startowych i flaga `powtorzone`), więc cofnij() może go odwrócić po usunięciu drugiego przedmiotu.
 * @returns {Promise<boolean>} czy zapisano
 */
export function rozstrzygnijPowtorzonaStartowa(aktor, { zamiast, umiejetnosc = "" }) {
  return poKolei(aktor, async () => {
    const w = powtorzoneNaPostaci(aktor).find(x => x.umiejetnosc === zamiast);
    if (!w || (umiejetnosc && !w.opcje.includes(umiejetnosc))) return false;
    const przedmiot = aktor.items.find(i => i.type === w.gdzie);
    const lista = przedmiot.system.umiejetnosci.map(u => ({ umiejetnosc: u.umiejetnosc, poziom: u.poziom }));
    const { umiejetnosci, zapis } = rozstrzygnijPowtorzona(lista, { zamiast, umiejetnosc, poziom: w.poziom });
    const zapisy = przedmiot.flags?.[SYSTEM_ID]?.[FLAGA_POWTORZONE];
    await przedmiot.update({
      "system.umiejetnosci": umiejetnosci,
      [`flags.${SYSTEM_ID}.${FLAGA_POWTORZONE}`]: [...(Array.isArray(zapisy) ? zapisy : []), zapis]
    }, synchronizacja());
    if (umiejetnosc) {
      const zmiany = podniesUmiejetnosci(aktor, [{ umiejetnosc, poziom: w.poziom }]);
      if (Object.keys(zmiany).length) await aktor.update(zmiany);
    }
    return true;
  });
}

/* ---------- Atuty, które coś dają albo zabierają na początku gry ---------- */

/** Pola `poczatek` atutów, które są już naliczone na karcie. */
const naliczoneAtuty = aktor => aktor.items.filter(i => i.type === "cecha" && naliczone(i)).map(naliczonyPoczatek);

/** Stan, od którego postać dostała ekwipunek i sakiewkę (postać sprzed flagi: poznajemy po rzeczach od stanu), albo null. */
const naliczonyStan = aktor => aktor.items.find(i => i.type === "stan"
  && (naliczone(i) || aktor.items.some(x => TYPY_RZECZY.includes(x.type) && znacznikPoczatku(x)?.zrodlo === i.id))) ?? null;

/** Zmiana sakiewki o podaną liczbę groszy, nie niżej niż do zera. */
function zmianaSakiewki(aktor, ile) {
  if (!ile) return {};
  const { gryfy, grosze } = naSakiewke(Math.max(0, wGroszach(aktor._source.system.sakiewka) + ile));
  return { "system.sakiewka.gryfy": gryfy, "system.sakiewka.grosze": grosze };
}

/** Bez odświeżania okien: w oknie atutu gracz może właśnie wpisywać następne pole. Kartę odświeża potem `aktor.render()`. */
const oznaczNaliczone = (item, wartosc = true, kupione = null) => item.update({
  [`flags.${SYSTEM_ID}.${FLAGA_NALICZONE}`]: wartosc, ...(kupione && { [`flags.${SYSTEM_ID}.${FLAGA_KUPIONE}`]: kupione })
}, { ...synchronizacja(), render: false });

/** Usuń po jednej sztuce każdej z tych rzeczy (z zestawu tyle, ile w nim było). Sztuki ponad to gracz kupił, więc zostają, już bez znacznika. */
async function usunDarmowe(aktor, rzeczy) {
  const zDokupionymi = rzeczy.filter(i => i.system.ilosc > sztukiZestawu(i));
  if (zDokupionymi.length) {
    await aktor.updateEmbeddedDocuments("Item", zDokupionymi.map(i => ({
      _id: i.id, "system.ilosc": i.system.ilosc - sztukiZestawu(i), [`flags.${SYSTEM_ID}.odPoczatku`]: null, [`flags.${SYSTEM_ID}.zestaw`]: null
    })));
  }
  const reszta = rzeczy.filter(i => !zDokupionymi.includes(i));
  if (reszta.length) await aktor.deleteEmbeddedDocuments("Item", reszta.map(i => i.id));
}

/** Rzeczy od stanu i plemienia, które ten atut zabiera. Tego, co gracz wybrał w plemieniu (łuk, trofeum), nie rusza. */
function rzeczyDoZabrania(aktor, poczatek) {
  return aktor.items.filter(i => {
    const z = TYPY_RZECZY.includes(i.type) ? znacznikPoczatku(i) : null;
    const zrodlo = z && !z.wybor ? aktor.items.get(z.zrodlo) : null;
    return ["stan", "plemie"].includes(zrodlo?.type) && [i.name, nazwaZrodlowa(i)].some(nazwa => zabieraRzecz([poczatek], nazwa, zrodlo.type === "stan"));
  });
}

async function poAtucie(aktor, item) {
  if (!maPoczatek(item.system.poczatek)) return;
  if (!wTworzeniu(aktor) && !await zapytajOPoczatekAtutu(aktor, item)) return;
  await poKolei(aktor, () => naliczAtut(aktor, item));
  dokonczPoAtucie(aktor, item);
}

/** Okna z tym, co gracz wybiera dzięki atutowi, po kolei. */
async function oknaPoAtucie(aktor, item) {
  await dokonczDarmowe(aktor, item);
  const plemie = naliczonyPoczatek(item)?.drugiWybor?.trim() ? aktor.items.find(i => i.type === "plemie") : null;
  if (plemie) await dokonczWyborPlemienia(aktor, plemie);
}

/** Te same okna bez czekania: hook ma jeszcze pracę (okrzyk z atutu), a okna mogą długo wisieć. */
function dokonczPoAtucie(aktor, item) {
  oknaPoAtucie(aktor, item).catch(e => console.error(`${SYSTEM_ID} | rozwój postaci`, e));
}

/**
 * Sakiewka, umiejętności i rzeczy z atutu na kartę. W trakcie tworzenia sakiewka zmienia się o różnicę, jaką robi atut,
 * więc potem da się ją cofnąć. U gotowej postaci „ustaw” i „dodaj” dotyczą tego, co ma teraz w sakiewce.
 * `czesc`: atut był już naliczony, a na kartę trafia tylko ta nowa część (odświeżenie z kompendium), `calosc`: całe nowe pole.
 */
async function naliczAtut(aktor, item, { czesc = null, calosc = item.toObject().system.poczatek } = {}) {
  if (!aktor.items.has(item.id) || (naliczone(item) && !czesc)) return;
  const poczatek = czesc ?? calosc;
  const stan = naliczonyStan(aktor);
  const [podstawa, inne] = wTworzeniu(aktor) ? [stan?.system, naliczoneAtuty(aktor)] : [aktor._source.system.sakiewka, []];
  const zmiany = {
    ...zmianaSakiewki(aktor, sakiewkaPoczatkowa(podstawa, [...inne, poczatek]) - sakiewkaPoczatkowa(podstawa, inne)),
    ...podniesUmiejetnosci(aktor, poczatek.umiejetnosci), ...podniesAtrybuty(aktor, poczatek.atrybuty)
  };
  const darmowe = poziomyStartowe(aktor.items);
  const kupione = Object.fromEntries(poczatek.umiejetnosci.map(({ umiejetnosc: k }) => {
    const poziom = aktor._source.system.umiejetnosci[k]?.poziom ?? 0;
    return [k, poziom > (darmowe[k] ?? 0) ? poziom : 0];
  }));
  for (const { atrybut: k } of poczatek.atrybuty) {
    const poziom = aktor._source.system.atrybuty[k]?.wartosc ?? 1;
    kupione[k] = poziom > (darmowe[k] ?? 1) ? poziom : 0;
  }
  // Stan sprzed tej flagi poznajemy po jego rzeczach, a atut może je zaraz wszystkie zabrać.
  if (stan && !naliczone(stan)) await oznaczNaliczone(stan);
  await oznaczNaliczone(item, calosc, kupione);
  // Trening Magiczny: umiejętności stanu (Trening Rycerski) wracają do poziomu z innych źródeł; to, co od atutu, zostaje.
  if (poczatek.bezUmiejetnosciStanu) Object.assign(zmiany, { ...bezUmiejetnosciStanu(aktor), ...zmiany });
  if (Object.keys(zmiany).length) await aktor.update(zmiany);
  await usunDarmowe(aktor, rzeczyDoZabrania(aktor, poczatek));
  await dodajPoNazwie(aktor, poczatek.daje, flagaPoczatku(item.id));
  await dodajSlowa(aktor, item, poczatek.slowa);
  // Trening Magiczny zabiera też darmową Specjalizację w Broni od stanu.
  await uzgodnijDarmowe(aktor);
  aktor.render(false);
}

/* ---------- Darmowe atuty i zaklęcia (rules/darmowe.mjs) ---------- */

/** Słowa Mocy, które atut daje po nazwie (Krąg Żywiołów), bez tych, które postać już zna. */
async function dodajSlowa(aktor, item, nazwy) {
  const nowe = [], brak = [];
  for (const nazwa of niepuste(nazwy)) {
    if (aktor.items.some(i => i.type === "slowo" && taSamaNazwa(i.name, nazwa))) continue;
    const doc = await znajdzWKompendiach(nazwa, ["arkana"]);
    if (doc?.type === "slowo") nowe.push(zFlaga(doc, flagaPoczatku(item.id, `${ZNAK_SLOWA}${nazwa}`))); else brak.push(nazwa);
  }
  if (nowe.length) await aktor.createEmbeddedDocuments("Item", nowe, { eleoraBezPytan: true });
  if (brak.length) ui.notifications.warn(F("EL.Rozwoj.brakEkwipunku", { lista: brak.join(", ") }));
}

/** Usunięte Słowa Mocy, które daje też inny naliczony atut (Krąg Żywiołów), wracają na kartę jako jego. */
async function przywrocSlowa(aktor, usuniete) {
  const nazwy = usuniete.filter(i => i.type === "slowo").map(i => i.name);
  if (!nazwy.length) return;
  for (const atut of aktor.items.filter(i => i.type === "cecha")) {
    await dodajSlowa(aktor, atut, niepuste(naliczonyPoczatek(atut)?.slowa).filter(s => nazwy.some(n => taSamaNazwa(n, s))));
  }
}

/** Darmowy atut skopiowany z innej postaci: bez znacznika i z kosztem sprzed darmowego albo z kompendium. */
export async function zdejmijDarmowy(item) {
  const { koszt: dawny } = znacznikPoczatku(item);
  const uuid = item._stats?.compendiumSource;
  const wzor = Number.isFinite(dawny) || !uuid ? null : await fromUuid(uuid).catch(() => null);
  // Własny wariant pamięta wpis pustego atutu, a ten nie mówi, ile kosztuje wariant.
  const koszt = Number.isFinite(dawny) ? dawny : wzor?.type === "cecha" && !wzor.system.warianty?.trim() ? wzor.system.koszt : null;
  item.updateSource({ [`flags.${SYSTEM_ID}.odPoczatku`]: null, ...(koszt === null ? {} : { "system.koszt": koszt }) });
  if (koszt === null) ui.notifications.info(F("EL.Rozwoj.darmowySkopiowany", { nazwa: item.name }));
}

/**
 * Darmowe atuty na karcie zgodne z tym, co je daje. Wywoływać w kolejce postaci (poKolei). Zbędne zawsze znikają albo
 * znów kosztują PD. Kupiony wcześniej atut staje się darmowy tylko dzięki `zrodlo` (stan albo atut, który właśnie
 * doszedł), żeby gotowa postać nie zmieniała się przy okazji innej zmiany.
 */
async function uzgodnijDarmowe(aktor, zrodlo = null) {
  const { zwolnij, przepisz, przywroc, usun } = darmoweAtuty(aktor.items);
  const znacznik = `flags.${SYSTEM_ID}.odPoczatku`;
  const zmiany = [
    ...przepisz.map(x => ({ _id: x.id, [`${znacznik}.zrodlo`]: x.zrodlo })),
    ...przywroc.map(x => ({ _id: x.id, "system.koszt": x.koszt, [znacznik]: null })),
    ...zwolnij.filter(x => x.zrodla.includes(zrodlo?.id)).map(x => ({
      _id: x.id, "system.koszt": 0, [znacznik]: { zrodlo: zrodlo.id, wybor: `${ZNAK_ATUTU}${x.nazwa}`, opcja: "", koszt: x.koszt }
    }))
  ];
  if (zmiany.length) await aktor.updateEmbeddedDocuments("Item", zmiany);
  if (usun.length) await aktor.deleteEmbeddedDocuments("Item", usun);
}

/** Otwarte pytania o darmowe rzeczy (uuid stanu albo atutu): drugie wywołanie dodałoby to samo jeszcze raz. */
const pytaniaDarmowe = new Set();

/**
 * Darmowe atuty i zaklęcia od stanu albo atutu, po kolei, z oknami tam, gdzie gracz wybiera. Zamknięte okno przerywa;
 * wrócić można z kreatora przyciskiem „Dokończ wybór”. Nie wywoływać w kolejce postaci, bo okna by ją zatrzymały.
 */
export async function dokonczDarmowe(aktor, item) {
  if (pytaniaDarmowe.has(item.uuid)) return ui.notifications.info(L("EL.Rozwoj.oknoOtwarte"));
  pytaniaDarmowe.add(item.uuid);
  try {
    const nieznane = new Set(); // nazwy, których nie ma w kompendium: reszta i tak ma dojść
    while (aktor.items.has(item.id)) {
      // Przy każdym obrocie: gdy okno było otwarte, karta mogła się zmienić.
      await poKolei(aktor, () => aktor.items.has(item.id) ? uzgodnijDarmowe(aktor, item) : null);
      const { atuty, zaklecia } = czekajaceDarmowe(item, aktor.items);
      const nazwa = atuty.find(n => !nieznane.has(n));
      if (!nazwa && !zaklecia) return;
      const wynik = await (nazwa ? dodajDarmowyAtut(aktor, item, nazwa) : wybierzZaklecie(aktor, item));
      if (wynik === null) nieznane.add(nazwa);
      if (wynik !== false) continue;
      if (nazwa && !czekajaceDarmowe(item, aktor.items).atuty.includes(nazwa)) continue; // ten wybór już nie czeka
      // Gotowa postać nie ma już kreatora z przyciskiem „Dokończ wybór”.
      if (aktor.items.has(item.id) && !wTworzeniu(aktor)) ui.notifications.warn(F("EL.Rozwoj.darmoweReczne", { nazwa: item.name }));
      return;
    }
  } finally {
    pytaniaDarmowe.delete(item.uuid);
    aktor.render(false);
  }
}

/**
 * Darmowy atut na kartę zwykłą drogą: pusty atut pyta o wariant, a jego umiejętności startowe nalicza hook.
 * Zwraca false, gdy atut nie doszedł (zamknięte okno), a null, gdy nie ma go w kompendium.
 */
async function dodajDarmowyAtut(aktor, item, nazwa) {
  const doc = await znajdzWKompendiach(nazwa, ["atuty"]) ?? game.items.find(i => i.type === "cecha" && i.visible && taSamaNazwa(i.name, nazwa));
  if (doc?.type !== "cecha") {
    ui.notifications.warn(F("EL.Rozwoj.brakEkwipunku", { lista: nazwa }));
    return null;
  }
  const znacznik = flagaPoczatku(item.id, `${ZNAK_ATUTU}${nazwa}`)[SYSTEM_ID].odPoczatku;
  const nowe = await aktor.createEmbeddedDocuments("Item", [game.items.fromCompendium(doc)], { eleoraZaDarmo: znacznik });
  return nowe.length > 0;
}

/** Zaklęcia do wyboru: z kompendiów i ze świata, bez tych, które postać zna; za wysoki poziom jest tylko dopisany. */
async function listaZaklec(aktor, rodzaje) {
  const znane = new Set(aktor.items.map(i => `${i.type}:${i.name}`));
  const wybrane = Object.keys(ZAKLECIA_POCZATKU).filter(k => !rodzaje?.length || rodzaje.includes(k));
  const listy = await Promise.all(wybrane.map(async rodzaj => {
    const { pack, typ, etykieta } = ZAKLECIA_POCZATKU[rodzaj];
    const lista = await listaWyboru(pack, typ, ["poziom", "rodzajModlitwy", "wymagania"]);
    return lista.filter(x => (rodzaj !== "wezwanie" || RODZAJE_WEZWAN.includes(x.system.rodzajModlitwy)) && !znane.has(`${typ}:${x.nazwa}`)).map(x => {
      const poziom = x.system.poziom ?? 1, zaNiski = zaNiskiAtrybut(rodzaj, poziom, aktor.system.atrybuty);
      return { ...x, poziom, info: [`${L(etykieta)} · ${L("EL.Zaklecie.poziom")} ${poziom}`,
        zaNiski ? F("EL.Poczatek.zaNiskiAtrybut", { nazwa: L(ATRYBUTY[zaNiski].etykieta), poziom }) : "",
        x.system.wymagania ? F("EL.Poczatek.zaklecieWymaga", { wymagania: x.system.wymagania }) : ""].filter(Boolean).join(" · ") };
    });
  }));
  return listy.flat().sort((a, b) => (a.poziom - b.poziom) || a.nazwa.localeCompare(b.nazwa, "pl"));
}

/** Okno z jednym zaklęciem do wyboru („1 z 3”). Zwraca false, gdy nic nie doszło. */
async function wybierzZaklecie(aktor, item) {
  const p = naliczonyPoczatek(item);
  const [nr] = czekajaceZaklecia(item, aktor.items);
  const lista = await listaZaklec(aktor, p.rodzajeZaklec);
  if (!lista.length) {
    ui.notifications.warn(L("EL.Rozwoj.pustaLista"));
    return false;
  }
  const uuid = await oknoListy({ tytul: F("EL.Poczatek.wybierzZaklecie", { nazwa: item.name, nr, ile: p.zaklecia }), lista });
  const doc = uuid ? await fromUuid(uuid) : null;
  if (!doc) return false;
  let dodane = false;
  await poKolei(aktor, async () => {
    // W tym czasie atut mógł zniknąć albo ktoś inny zrobił ten sam wybór.
    if (!aktor.items.has(item.id) || !czekajaceZaklecia(item, aktor.items).includes(nr)) return;
    const dane = foundry.utils.mergeObject(game.items.fromCompendium(doc), { flags: flagaPoczatku(item.id, `${ZNAK_ZAKLECIA}${nr}`) });
    await aktor.createEmbeddedDocuments("Item", [dane], { eleoraBezPytan: true });
    dodane = true;
  });
  return dodane;
}

/** Drugi wybór w plemieniu (Mieszaniec) znika, gdy żaden naliczony atut już go nie daje. */
async function usunDrugiWybor(aktor, nazwa) {
  if (!nazwa?.trim() || naliczoneAtuty(aktor).some(p => taSamaNazwa(p?.drugiWybor, nazwa))) return;
  const plemie = aktor.items.find(i => i.type === "plemie");
  const wybor = plemie?.system.wybory.find(w => taSamaNazwa(w.nazwa, nazwa));
  if (!wybor) return;
  const klucz = kluczWyboru({ rodzaj: "cecha", nazwa: wybor.nazwa, nr: 2 });
  const ids = aktor.items.filter(i => znacznikPoczatku(i)?.zrodlo === plemie.id && znacznikPoczatku(i).wybor === klucz).map(i => i.id);
  if (ids.length) await aktor.deleteEmbeddedDocuments("Item", ids);
}

/** Stan postaci (każdy, także sprzed flagi naliczenia) albo null. */
const stanPostaci = aktor => aktor.items.find(i => i.type === "stan") ?? null;

/** Zmiany, które cofają umiejętności stanu do poziomów z pozostałych źródeł (liczone, gdy atut jest już naliczony). */
function bezUmiejetnosciStanu(aktor) {
  const stan = stanPostaci(aktor);
  if (!stan) return {};
  const cofniete = cofnijStartowe(aktor._source.system.umiejetnosci, stan.system.umiejetnosci, poziomyStartowe(aktor.items));
  return Object.fromEntries(Object.entries(cofniete).map(([k, poziom]) => [`system.umiejetnosci.${k}.poziom`, poziom]));
}

/** Czy któryś naliczony atut zabiera umiejętności stanu. */
const zabraneUmiejetnosciStanu = aktor => naliczoneAtuty(aktor).some(p => p?.bezUmiejetnosciStanu);

async function dodajPoNazwie(aktor, nazwy, flags) {
  const { znalezione, brak } = await przedmiotyPoNazwie(nazwy, flags);
  if (znalezione.length) await aktor.createEmbeddedDocuments("Item", znalezione, { eleoraBezPytan: true });
  if (brak.length) ui.notifications.warn(F("EL.Rozwoj.brakEkwipunku", { lista: brak.join(", ") }));
}

/** Zdania o tym, co pole `poczatek` atutu zmieni na karcie (HTML). Pusta lista: niczego nie zmienia. */
function zdaniaPoczatku(aktor, p) {
  const E = foundry.utils.escapeHTML;
  const kwota = wGroszach(p), daje = p.daje.filter(Boolean), traci = rzeczyDoZabrania(aktor, p).map(i => i.name);
  const wiersze = [];
  if (p.sakiewka === "ustaw") wiersze.push(F("EL.Poczatek.pytanie.ustaw", { ile: formatCeny(Math.max(0, kwota)) }));
  else if (p.sakiewka === "dodaj" && kwota) wiersze.push(F(`EL.Poczatek.pytanie.${kwota > 0 ? "dodaj" : "zabierz"}`, { ile: formatCeny(Math.abs(kwota)) }));
  if (p.umiejetnosci.length) wiersze.push(F("EL.Poczatek.pytanie.umiejetnosci", { lista: E(opisUmiejetnosci(p.umiejetnosci)) }));
  if (daje.length) wiersze.push(F("EL.Poczatek.pytanie.daje", { lista: E(daje.join(", ")) }));
  if (traci.length) wiersze.push(F("EL.Poczatek.pytanie.traci", { lista: E(traci.join(", ")) }));
  const lista = (klucz, nazwy) => { if (nazwy.length) wiersze.push(F(`EL.Poczatek.pytanie.${klucz}`, { lista: E(nazwy.join(", ")) })); };
  lista("atrybuty", p.atrybuty.map(a => `${L(ATRYBUTY[a.atrybut]?.etykieta ?? a.atrybut)} ${a.poziom}`));
  lista("atuty", niepuste(p.atuty));
  lista("traciAtuty", aktor.items.filter(i => darmowyAtut(i) && aktor.items.get(znacznikPoczatku(i).zrodlo)?.type === "stan"
    && niepuste(p.zabieraAtuty).some(n => znacznikPoczatku(i).wybor === `${ZNAK_ATUTU}${n}`)).map(i => i.name));
  lista("slowa", niepuste(p.slowa));
  if (p.zaklecia) wiersze.push(F("EL.Poczatek.pytanie.zaklecia", { ile: p.zaklecia }));
  if (p.drugiWybor.trim()) wiersze.push(F("EL.Poczatek.pytanie.drugiWybor", { nazwa: E(p.drugiWybor) }));
  const stan = p.bezUmiejetnosciStanu ? stanPostaci(aktor) : null;
  if (stan?.system.umiejetnosci.length) wiersze.push(F("EL.Poczatek.pytanie.umiejetnosciStanu", { lista: E(opisUmiejetnosci(stan.system.umiejetnosci)) }));
  return wiersze;
}

/** Okno z tym, co atut zmieni na karcie gotowej postaci. Bez pytania, gdy niczego na niej nie zmienia. */
async function zapytajOPoczatekAtutu(aktor, item) {
  const wiersze = zdaniaPoczatku(aktor, item.system.poczatek);
  if (!wiersze.length) return false;
  return DialogV2.confirm(oknoDialogu({
    window: { title: item.name }, rejectClose: false,
    content: `<p>${L("EL.Poczatek.pytanie.wstep")}</p><ul>${wiersze.map(w => `<li>${w}</li>`).join("")}</ul>`
  }));
}

/** To, co atut już dał, jako zwykły obiekt; starsza karta ma we fladze samo „tak”. Null: niczego nie dał. */
const danyPoczatek = item => !naliczone(item) ? null
  : typeof item.flags[SYSTEM_ID][FLAGA_NALICZONE] === "object" ? foundry.utils.deepClone(item.flags[SYSTEM_ID][FLAGA_NALICZONE]) : item.toObject().system.poczatek;

/** Atuty stanu z kompendium zapisane jak pole `poczatek`, żeby stan i atut porównywać tak samo. */
const jakPoczatek = (item, wartosc) => item.type === "stan" ? { atuty: wartosc } : wartosc;

/** Gotowa postać, która ma atut z początkiem gry, ale nic od niego nie dostała: gracz odmówił w oknie z pytaniem. */
const odmowionyPoczatek = (aktor, item) => item.type === "cecha" && !wTworzeniu(aktor) && !naliczone(item) && maPoczatek(item.system.poczatek);

/**
 * Co zmieni odświeżenie pola początku gry (`poczatek` atutu, `atuty` stanu) z kompendium. Nic nie zapisuje.
 * @returns {{zdania: string[], atuty: string[]}}  zdania w HTML i nazwy atutów, które postać dostanie bez kosztu PD
 */
export function opiszZmianePoczatku(aktor, item, nowy) {
  if (odmowionyPoczatek(aktor, item)) return { zdania: [L("EL.Odswiez.odmowiony")], atuty: [] };
  const { dodaj, odpada } = roznicaPoczatku(item.type === "stan" ? { atuty: item.system.atuty } : danyPoczatek(item), jakPoczatek(item, nowy));
  // Dojdzie też to, co atut albo stan miał dać już wcześniej, a na karcie tego nie ma (zamknięte okno, usunięty atut).
  const czeka = item.type === "stan" || naliczone(item) ? czekajaceDarmowe(item, aktor.items) : { atuty: [], zaklecia: 0 };
  dodaj.atuty.push(...czeka.atuty.filter(n => ![...dodaj.atuty, ...odpada.atuty].some(x => taSamaNazwa(x, n))));
  dodaj.zaklecia = Math.max(0, dodaj.zaklecia + czeka.zaklecia - odpada.zaklecia);
  // Atut, który postać ma już bez kosztu od czegoś innego, niczego nie doda.
  const zabrane = item.type === "stan" ? naliczoneAtuty(aktor).flatMap(p => niepuste(p.zabieraAtuty)) : [];
  dodaj.atuty = dodaj.atuty.filter(n => !zabrane.some(z => taSamaNazwa(z, n)) && !aktor.items.some(i => darmowyAtut(i) && taSamaNazwa(i.name, n)));
  // Pieniądze przelicza tylko postać, która jest jeszcze tworzona.
  const zmianaPieniedzy = item.type === "cecha" && wTworzeniu(aktor) && ["sakiewka", "gryfy", "grosze"].some(k => danyPoczatek(item)?.[k] !== nowy[k]);
  if (zmianaPieniedzy) Object.assign(dodaj, { sakiewka: nowy.sakiewka, gryfy: nowy.gryfy, grosze: nowy.grosze });
  const zdania = zdaniaPoczatku(aktor, dodaj);
  const traci = [...odpada.atuty, ...odpada.slowa, ...odpada.daje, ...niepuste([odpada.drugiWybor]), ...odpada.umiejetnosci.map(u => nazwaUmiejetnosci(u.umiejetnosc)), ...odpada.atrybuty.map(a => L(ATRYBUTY[a.atrybut]?.etykieta ?? a.atrybut))];
  if (traci.length) zdania.push(F("EL.Odswiez.odpada", { lista: foundry.utils.escapeHTML(traci.join(", ")) }));
  return { zdania: zdania.length ? zdania : [L("EL.Odswiez.samZapis")], atuty: dodaj.atuty };
}

/**
 * Pole początku gry z kompendium na kartę, razem ze skutkami i oknami wyboru. Tworzona postać przelicza się od nowa,
 * a gotowa dostaje tylko to, co doszło: bez pieniędzy i bez drugiej sztuki tego, co już ma od atutu.
 */
export async function odswiezPoczatek(aktor, item, nowy) {
  if (!aktor.items.has(item.id)) return;
  if (item.type === "stan") {
    await item.update({ "system.atuty": nowy }, synchronizacja());
    return dokonczDarmowe(aktor, item);
  }
  const tworzona = wTworzeniu(aktor), odmowa = odmowionyPoczatek(aktor, item), dawny = danyPoczatek(item);
  const zapiszPole = pole => item.update({ "system.poczatek": pole }, synchronizacja());
  await poKoleiZBledem(aktor, async () => {
    if (!aktor.items.has(item.id)) return;
    // Starsza flaga bez kopii pola: po zmianie pola nie byłoby wiadomo, co atut dał.
    if (dawny) await oznaczNaliczone(item, dawny);
    if (tworzona || odmowa) return zapiszPole(nowy);
    const { dodaj, odpada } = roznicaPoczatku(dawny, nowy);
    try {
      if (maPoczatek(odpada)) {
        await oznaczNaliczone(item, bezCzesci(dawny, odpada));
        await cofnijSkutki(aktor, item, odpada, { zmiana: true });
      }
      await naliczAtut(aktor, item, { czesc: dodaj, calosc: nowy });
    } catch (e) {
      // Pole i flaga zostają dawne, więc pozycja wróci na listę i można spróbować jeszcze raz.
      await oznaczNaliczone(item, dawny ?? false);
      throw e;
    }
    await zapiszPole(nowy);
  });
  if (odmowa || !aktor.items.has(item.id)) return;
  if (tworzona) await poZmianieAtutu(aktor, item, { zOknami: false });
  if (naliczone(item)) await oknaPoAtucie(aktor, item);
}

/**
 * Atut zmieniony w swoim oknie na karcie tworzonej postaci (np. własny atut z kreatora): cofnij stare skutki i nalicz nowe.
 * `zOknami: false`: okna wyboru otwiera wywołujący.
 */
async function poZmianieAtutu(aktor, item, { zOknami = true } = {}) {
  let zmieniony = false;
  await poKolei(aktor, async () => {
    if (!aktor.items.has(item.id) || !wTworzeniu(aktor)) return;
    const stary = naliczonyPoczatek(item), nowy = item.toObject().system.poczatek;
    if (stary && foundry.utils.equals(stary, nowy)) return; // kilka zmian naraz: naliczyła je już pierwsza
    if (stary) {
      await oznaczNaliczone(item, false);
      await cofnijSkutki(aktor, item, stary, { zmiana: true });
    }
    if (maPoczatek(nowy)) await naliczAtut(aktor, item);
    // Zostają darmowe atuty i zaklęcia, które atut daje dalej, więc gracz nie wybiera ich drugi raz.
    await uzgodnijDarmowe(aktor);
    const zbedne = zbedneZaklecia(item, aktor.items).map(id => aktor.items.get(id));
    if (zbedne.length) await aktor.deleteEmbeddedDocuments("Item", zbedne.map(i => i.id));
    await przywrocSlowa(aktor, zbedne);
    await usunDrugiWybor(aktor, stary?.drugiWybor);
    aktor.render(false);
    zmieniony = true;
  });
  if (zOknami && zmieniony && aktor.items.has(item.id) && naliczone(item)) dokonczPoAtucie(aktor, item);
}

/**
 * Usunięty atut: umiejętności i atrybuty startowe wracają zawsze, bo bez atutu kosztowałyby PD, a atuty od niego znikają.
 * W trakcie tworzenia wraca też sakiewka i to, co atut zabrał, a znikają rzeczy i zaklęcia od niego.
 */
async function cofnijAtut(aktor, item) {
  const poczatek = naliczonyPoczatek(item);
  await poKolei(aktor, () => cofnijSkutki(aktor, item, poczatek));
  // Bez Treningu Magicznego Szlachcic znów wybiera Specjalizację w Broni.
  const stan = niepuste(poczatek?.zabieraAtuty).length ? stanPostaci(aktor) : null;
  if (!stan) return;
  if (wTworzeniu(aktor)) return dokonczDarmowe(aktor, stan);
  const { atuty } = czekajaceDarmowe(stan, aktor.items);
  if (atuty.length) ui.notifications.warn(F("EL.Rozwoj.darmoweWracaja", { nazwa: stan.name, lista: atuty.join(", ") }));
}

/** `zmiana`: atut zostaje na karcie i zaraz naliczy się od nowa, więc jego atuty i zaklęcia rozlicza poZmianieAtutu. */
async function cofnijSkutki(aktor, item, poczatek, { zmiana = false } = {}) {
  const cofniete = cofnijStartowe(aktor._source.system.umiejetnosci, poczatek.umiejetnosci,
    poziomyStartowe(aktor.items), item.flags?.[SYSTEM_ID]?.[FLAGA_KUPIONE]);
  const zmiany = Object.fromEntries(Object.entries(cofniete).map(([k, poziom]) => [`system.umiejetnosci.${k}.poziom`, poziom]));
  const atrybuty = cofnijAtrybuty(aktor._source.system.atrybuty, poczatek.atrybuty, poziomyStartowe(aktor.items), item.flags?.[SYSTEM_ID]?.[FLAGA_KUPIONE]);
  for (const [k, poziom] of Object.entries(atrybuty)) zmiany[`system.atrybuty.${k}.wartosc`] = poziom;
  // Bez Treningu Magicznego umiejętności stanu znów są darmowe: wracają do poziomów od stanu (niższych nie obniża).
  const stanUm = stanPostaci(aktor);
  if (poczatek.bezUmiejetnosciStanu && stanUm && !zabraneUmiejetnosciStanu(aktor)) {
    for (const u of stanUm.system.umiejetnosci) {
      const klucz = `system.umiejetnosci.${u.umiejetnosc}.poziom`;
      if ((zmiany[klucz] ?? aktor._source.system.umiejetnosci[u.umiejetnosc]?.poziom ?? 0) < u.poziom) zmiany[klucz] = u.poziom;
    }
  }
  const tworzona = wTworzeniu(aktor), stan = naliczonyStan(aktor), inne = naliczoneAtuty(aktor);
  if (tworzona) Object.assign(zmiany, zmianaSakiewki(aktor, sakiewkaPoczatkowa(stan?.system, inne) - sakiewkaPoczatkowa(stan?.system, [...inne, poczatek])));
  if (Object.keys(zmiany).length) await aktor.update(zmiany);
  if (!zmiana) {
    await uzgodnijDarmowe(aktor);
    await usunDrugiWybor(aktor, poczatek.drugiWybor);
  }
  if (!tworzona) return;
  const zostaje = i => zmiana && !TYPY_RZECZY.includes(i.type);
  const znikaja = aktor.items.filter(i => znacznikPoczatku(i)?.zrodlo === item.id && !darmowyAtut(i) && !zostaje(i));
  await usunDarmowe(aktor, znikaja);
  await przywrocSlowa(aktor, znikaja);
  for (const zrodlo of [stan, aktor.items.find(i => i.type === "plemie")].filter(Boolean)) {
    const naKarcie = nazwyZrodlowe(aktor.items.filter(i => znacznikPoczatku(i)?.zrodlo === zrodlo.id && !znacznikPoczatku(i).wybor));
    await dodajPoNazwie(aktor, doPrzywrocenia(zrodlo.system.ekwipunek, naKarcie, poczatek, inne, zrodlo.type === "stan"), flagaPoczatku(zrodlo.id));
  }
}

/* ---------- Plemię i stan ---------- */

const nazwaUmiejetnosci = k => L(UMIEJETNOSCI[k]?.etykieta ?? k);
export const opisUmiejetnosci = lista => lista.map(u => `${nazwaUmiejetnosci(u.umiejetnosc)} ${u.poziom}`).join(", ");

async function poPlemieniu(aktor, item, opcje) {
  if (!await zamienPoczatek(aktor, item, opcje)) return;
  await zastosujPlemie(aktor, item);
  await dokonczWyborPlemienia(aktor, item);
}

/** Podniesienie umiejętności do poziomów startowych (nie obniża). Zwraca zmiany do zapisania w aktorze. */
function podniesUmiejetnosci(aktor, lista) {
  const um = aktor.system.umiejetnosci;
  return Object.fromEntries(lista.filter(u => um[u.umiejetnosc]?.poziom < u.poziom)
    .map(u => [`system.umiejetnosci.${u.umiejetnosc}.poziom`, u.poziom]));
}

/** Tak samo atrybuty startowe z atutu. */
function podniesAtrybuty(aktor, lista) {
  const atrybuty = aktor._source.system.atrybuty;
  return Object.fromEntries((lista ?? []).filter(a => atrybuty[a.atrybut]?.wartosc < a.poziom)
    .map(a => [`system.atrybuty.${a.atrybut}.wartosc`, a.poziom]));
}

/** Umiejętności startowe plemienia, nazwane premie bez powtórzeń, cechy plemienne, przedmioty i receptury. */
export function zastosujPlemie(aktor, item) {
  return poKolei(aktor, async () => {
    if (!aktor.items.has(item.id)) return;
    await ustawUmiejetnosciPlemienia(aktor, item);
    const { cechy, recepturyPoziom } = item.system;
    const { znalezione, brak } = await przedmiotyPoNazwie(bezZabranych(aktor, item), flagaPoczatku(item.id));
    const receptury = recepturyPoziom ? await recepturyPoziomu(aktor, recepturyPoziom, flagaPoczatku(item.id)) : [];
    const nowe = [...cechy.filter(c => c.nazwa).map(c => cechaPlemienna(c, flagaPoczatku(item.id))), ...znalezione, ...receptury];
    if (nowe.length) await aktor.createEmbeddedDocuments("Item", nowe, { eleoraBezPytan: true });
    if (brak.length) ui.notifications.warn(F("EL.Rozwoj.brakEkwipunku", { lista: brak.join(", ") }));
    // Kości Brawury (Leorianie: „rozpoczynają każdy tydzień z trzema”): postać zaczyna z pełnym limitem.
    const brawura = kosciBrawuryPlemienia(item.system);
    if (brawura > (Number(aktor.system.heroizm?.brawura) || 0)) await aktor.update({ "system.heroizm.brawura": brawura });
  });
}

/** Ile Kości Brawury daje plemię (efekty `statystyka: brawura`); 0 = żadnych. */
export const kosciBrawuryPlemienia = (plemie = {}) => (plemie.efekty ?? [])
  .filter(e => e.rodzaj === "statystyka" && e.cel === "brawura" && e.zawsze !== false)
  .reduce((a, e) => a + (Number(e.wartosc) || 0), 0);

/** Nazwy rzeczy od stanu albo plemienia bez tych, które zabierają atuty postaci. */
const bezZabranych = (aktor, zrodlo) => zrodlo.system.ekwipunek.filter(nazwa => !zabieraRzecz(naliczoneAtuty(aktor), nazwa, zrodlo.type === "stan"));

/** Cecha plemienna na kartę; nie kosztuje PD. Opcja wyboru (pochodzenie) przenosi swoje efekty. */
const cechaPlemienna = ({ nazwa, opis, efekty = [] }, flags) => ({
  name: nazwa, type: "cecha", img: IKONY_PRZEDMIOTOW.plemie, system: { opis, rodzaj: "plemienna", koszt: 0, efekty: foundry.utils.deepClone(efekty) }, flags
});

/** Kopia przedmiotu z kompendium ze znacznikiem, od czego postać ją ma. */
const zFlaga = (doc, flags) => foundry.utils.mergeObject(doc.toObject(), { flags });

async function przedmiotyPoNazwie(nazwy, flags, kompendia = KOMPENDIA_EKWIPUNKU) {
  const znalezione = [], brak = [];
  for (const nazwa of nazwy.filter(Boolean)) {
    const doc = await znajdzWKompendiach(nazwa, kompendia);
    if (!doc) { brak.push(nazwa); continue; }
    const dane = zFlaga(doc, flags);
    // Zestaw Podróżny: postać dostaje od razu Plecak i rzeczy w nim.
    znalezione.push(...(await rozpakowanyZestaw(dane) ?? [dane]));
  }
  return { znalezione, brak };
}

/**
 * Dane rzeczy z zestawu (rules/miejsca.mjs → rozlozZestaw): po nazwie z kompendium i kopie z własnego pakietu. Null: to nie zestaw albo brakuje którejś rzeczy;
 * wtedy zestaw zostaje na karcie taki, jaki jest, a `brak` (gdy podany) dostaje nazwy brakujących.
 */
export async function rozpakowanyZestaw(dane, brak = []) {
  if (!czyZestaw(dane)) return null;
  const rzeczy = [];
  for (const nazwa of zawartoscZestawu(dane)) {
    const doc = await znajdzWKompendiach(nazwa);
    if (!doc) brak.push(nazwa);
    else {
      const rzecz = doc.toObject();
      delete rzecz._id;
      rzeczy.push(rzecz);
    }
  }
  rzeczy.push(...kopiePakietu(dane).map(rzeczZPakietu));
  return brak.length ? null : rozlozZestaw(dane, rzeczy, foundry.utils.randomID());
}

/** Receptury z kompendium na tym poziomie, bez tych, które postać już ma. `ilosc: 0`: zna je, ale nie ma gotowych sztuk. */
async function recepturyPoziomu(aktor, poziom, flags) {
  const pack = kompendium("receptury");
  if (!pack) return [];
  const znane = new Set(aktor.items.filter(i => i.type === "receptura").map(i => i.name));
  const indeks = await pack.getIndex({ fields: ["system.poziom"] });
  const nowe = indeks.filter(e => e.type === "receptura" && e.system?.poziom === poziom && !znane.has(e.name));
  const dokumenty = await Promise.all(nowe.map(e => pack.getDocument(e._id)));
  return dokumenty.map(d => foundry.utils.mergeObject(zFlaga(d, flags), { "system.ilosc": 0 }));
}

/**
 * Pytania o to, co gracz wybiera w plemieniu (pochodzenie, łuk, trofeum), po kolei. Zamknięte okno przerywa;
 * wrócić można z kreatora przyciskiem „Dokończ wybór”.
 */
export async function dokonczWyborPlemienia(aktor, item) {
  if (oknaPoczatku.has(item.uuid)) return oknaPoczatku.get(item.uuid)?.bringToFront();
  oknaPoczatku.set(item.uuid, null);
  try {
    while (aktor.items.has(item.id)) {
      const [wybor] = czekajaceWybory(item, aktor.items);
      if (!wybor) return;
      const opcja = await zapytajOWybor(item, wybor);
      oknaPoczatku.set(item.uuid, null); // to okno jest już zamknięte
      if (!opcja || !await dodajWybrane(aktor, item, wybor, opcja)) return;
    }
  } finally { oknaPoczatku.delete(item.uuid); }
}

/** Okno z opcjami i ich opisami; zwraca nazwę wybranej opcji albo null. */
async function zapytajOWybor(item, wybor) {
  const czysty = html => foundry.utils.cleanHTML(html ?? "");
  const opcje = await Promise.all(wybor.opcje.map(async o => {
    const doc = wybor.rodzaj === "przedmiot" ? await znajdzWKompendiach(o.nazwa, KOMPENDIA_WYBORU) : null;
    return { nazwa: o.nazwa, img: doc?.img, opis: czysty(doc?.system.opis ?? o.opis) };
  }));
  if (!item.parent?.items.has(item.id)) return null;
  return DialogV2.prompt(oknoDialogu({
    window: { title: `${item.name}: ${wybor.nr ? F("EL.Rozwoj.drugiWybor", { nazwa: wybor.nazwa }) : wybor.nazwa}` },
    classes: ["eleora", "eleora-okno-wyboru"],
    position: { width: 480 },
    content: await foundry.applications.handlebars.renderTemplate(`systems/${SYSTEM_ID}/templates/okna/wybor-plemienia.hbs`, { opcje, opis: czysty(wybor.opis) }),
    rejectClose: false,
    render: (ev, okno) => { oknaPoczatku.set(item.uuid, okno); },
    ok: { label: L("EL.Rozwoj.wybierz.ok"), icon: "fa-solid fa-check", callback: (ev, przycisk) => przycisk.form.elements.wybor.value }
  }));
}

/** Wybrana cecha albo przedmiot na kartę. Zwraca false, gdy nic nie doszło (nie ma go w kompendium, plemię zniknęło). */
async function dodajWybrane(aktor, item, wybor, opcja) {
  const flags = flagaPoczatku(item.id, kluczWyboru(wybor), opcja);
  let dodane = false;
  await poKolei(aktor, async () => {
    // W tym czasie inna osoba mogła zmienić plemię albo zrobić ten sam wybór.
    if (!aktor.items.has(item.id) || !czekajaceWybory(item, aktor.items).some(w => kluczWyboru(w) === kluczWyboru(wybor))) return;
    const { znalezione, brak } = wybor.rodzaj === "cecha"
      ? { znalezione: [cechaPlemienna(wybor.opcje.find(o => o.nazwa === opcja), flags)], brak: [] }
      : await przedmiotyPoNazwie([opcja], flags, KOMPENDIA_WYBORU);
    // Trofeum z narodzin: działa zawsze i nie wlicza się do noszonych.
    for (const z of znalezione) if (z.type === "przedmiot") z.system.stale = true;
    // Atut z wyboru (Brawurowy Popis z Lwiej Brawury) jest darmowy: nie kosztuje PD.
    for (const z of znalezione) if (z.type === "cecha") z.system.koszt = 0;
    if (brak.length) return ui.notifications.warn(F("EL.Rozwoj.brakEkwipunku", { lista: opcja }));
    await aktor.createEmbeddedDocuments("Item", znalezione, { eleoraBezPytan: true });
    // Kości Brawury z wybranej cechy (Lwia Brawura Rzeczniaka): postać zaczyna z pełnym limitem, jak przy plemieniu.
    const brawura = Math.max(0, ...znalezione.map(z => kosciBrawuryPlemienia(z.system)));
    if (brawura > (Number(aktor.system.heroizm?.brawura) || 0)) await aktor.update({ "system.heroizm.brawura": brawura });
    dodane = true;
  });
  return dodane;
}

async function ustawUmiejetnosciPlemienia(aktor, item) {
  const um = aktor.system.umiejetnosci;
  const zmiany = podniesUmiejetnosci(aktor, item.system.umiejetnosci);
  const premie = {};
  for (const p of item.system.premie) {
    if (!um[p.umiejetnosc]) continue;
    const bonusy = premie[p.umiejetnosc] ??= foundry.utils.deepClone(aktor._source.system.umiejetnosci[p.umiejetnosc].bonusy);
    if (!bonusy.some(b => b.nazwa === p.nazwa)) bonusy.push({ nazwa: p.nazwa, wartosc: p.wartosc });
  }
  for (const [k, bonusy] of Object.entries(premie)) zmiany[`system.umiejetnosci.${k}.bonusy`] = bonusy;
  if (Object.keys(zmiany).length) await aktor.update(zmiany);
}

async function poStanie(aktor, item, opcje) {
  const stare = await zamienPoczatek(aktor, item, opcje);
  if (stare) await zapytajOPoczatekStanu(aktor, item, !stare.length || bezRzeczyStanu(aktor, [item, ...stare]));
}

/** Postać ma w sakiewce tylko pieniądze od atutów i (poza rzeczami od nich) żadnej rzeczy z ekwipunku tych stanów, więc nic od nich jeszcze nie dostała. */
export function bezRzeczyStanu(aktor, stany) {
  const odAtutu = i => aktor.items.get(znacznikPoczatku(i)?.zrodlo)?.type === "cecha";
  return wGroszach(aktor.system.sakiewka) === sakiewkaPoczatkowa(null, naliczoneAtuty(aktor))
    && !aktor.items.some(i => !odAtutu(i) && stany.some(s => s.system.ekwipunek.includes(nazwaZrodlowa(i))));
}

/** Otwarte pytania o plemiona i stany (uuid → okno): drugie okno dodałoby to samo jeszcze raz. */
const oknaPoczatku = new Map();

/**
 * Okno z tym, co daje stan: umiejętności (w tym jedna do wyboru), ekwipunek i sakiewka.
 * `zEkwipunkiem`: czy pole z ekwipunkiem i sakiewką jest na początku zaznaczone.
 */
export async function zapytajOPoczatekStanu(aktor, item, zEkwipunkiem) {
  if (oknaPoczatku.has(item.uuid)) return oknaPoczatku.get(item.uuid)?.bringToFront();
  oknaPoczatku.set(item.uuid, null);
  let zastosowany = false;
  try { zastosowany = await pytajOPoczatekStanu(aktor, item, zEkwipunkiem); } finally { oknaPoczatku.delete(item.uuid); }
  if (zastosowany) await dokonczDarmowe(aktor, item);
}

/** Zwraca true, gdy stan został zastosowany. */
async function pytajOPoczatekStanu(aktor, item, zEkwipunkiem) {
  const s = item.system, { wyborPoziom } = s;
  const maEkwipunek = s.ekwipunek.length || s.gryfy || s.grosze;
  const { atuty } = czekajaceDarmowe(item, aktor.items);
  if (!maEkwipunek && !s.umiejetnosci.length && !s.wyborPoziom && !atuty.length) return;
  const E = foundry.utils.escapeHTML;
  const czesci = [`<p>${L("EL.Rozwoj.poczatekStanu")}</p>`];
  // Atut zabiera umiejętności stanu (Trening Magiczny): bez listy i bez wyboru umiejętności.
  const bezUm = zabraneUmiejetnosciStanu(aktor);
  if (bezUm && !maEkwipunek && !atuty.length) return;
  if (bezUm) czesci.push(`<p>${L("EL.Rozwoj.umiejetnosciStanuZabrane")}</p>`);
  else if (s.umiejetnosci.length) czesci.push(`<p>${F("EL.Rozwoj.umiejetnosciStanu", { lista: E(opisUmiejetnosci(s.umiejetnosci)) })}</p>`);
  if (s.wyborPoziom && !bezUm) {
    const doWyboru = (s.wyborUmiejetnosci.length ? s.wyborUmiejetnosci : Object.keys(UMIEJETNOSCI))
      .filter(k => UMIEJETNOSCI[k] && !s.umiejetnosci.some(u => u.umiejetnosc === k))
      .map(k => ({ k, nazwa: nazwaUmiejetnosci(k) })).sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"));
    const pozycje = doWyboru.map(o => `<option value="${o.k}">${E(o.nazwa)}</option>`).join("");
    czesci.push(`<p><label>${F("EL.Rozwoj.wybierzUmiejetnosc", { poziom: s.wyborPoziom })} <select name="umiejetnosc">${pozycje}</select></label></p>`);
  }
  if (atuty.length) czesci.push(`<p>${F("EL.Rozwoj.atutyStanu", { lista: E(atuty.join(", ")) })}</p>`);
  if (maEkwipunek) {
    // Przy zmianie stanu postać ma już rzeczy i pieniądze: domyślnie ich nie ruszamy.
    const sakiewka = naSakiewke(sakiewkaPoczatkowa(s, naliczoneAtuty(aktor)));
    czesci.push(`<p><label><input type="checkbox" name="ekwipunek" ${zEkwipunkiem ? "checked" : ""}> ${
      F("EL.Rozwoj.ekwipunekStanu", { lista: E(bezZabranych(aktor, item).join(", ")) || "—", ...sakiewka })}</label></p>`);
  }
  const odp = await DialogV2.confirm(oknoDialogu({
    window: { title: item.name }, content: czesci.join(""), rejectClose: false,
    render: (ev, okno) => { oknaPoczatku.set(item.uuid, okno); },
    yes: { callback: (ev, przycisk) => ({
      wybrana: przycisk.form.elements.umiejetnosc?.value ?? "", ekwipunek: !!przycisk.form.elements.ekwipunek?.checked
    }) }
  }));
  // Inna osoba mogła w tym czasie dodać to samo: wybór umiejętności jest już wtedy wykorzystany.
  if (odp && aktor.items.has(item.id) && item.system.wyborPoziom === wyborPoziom) {
    await zastosujStan(aktor, item, odp);
    return true;
  }
}

/**
 * Umiejętności startowe stanu, startowy ekwipunek z kompendiów (po nazwie) i sakiewka. Brakujące pozycje zgłasza
 * ostrzeżeniem. `wybrana` to umiejętność wybrana przez gracza: zapisuje się w stanie, żeby nie kosztowała PD,
 * a wybór jest wtedy wykorzystany (`wyborPoziom: 0`). `ekwipunek: false` nie rusza rzeczy ani sakiewki.
 */
export async function zastosujStan(aktor, item, { wybrana = "", ekwipunek = true } = {}) {
  if (wybrana) {
    const umiejetnosci = [...item.toObject().system.umiejetnosci, { umiejetnosc: wybrana, poziom: item.system.wyborPoziom }];
    await item.update({ "system.umiejetnosci": umiejetnosci, "system.wyborPoziom": 0 });
  }
  const s = item.system;
  // Trening Magiczny na karcie: stan nie daje umiejętności.
  const zmiany = zabraneUmiejetnosciStanu(aktor) ? {} : podniesUmiejetnosci(aktor, s.umiejetnosci);
  if (Object.keys(zmiany).length) await aktor.update(zmiany);
  if (!ekwipunek || (!s.ekwipunek.length && !s.gryfy && !s.grosze)) return;
  await poKolei(aktor, async () => {
    if (!aktor.items.has(item.id)) return;
    await oznaczNaliczone(item);
    const { gryfy, grosze } = naSakiewke(sakiewkaPoczatkowa(s, naliczoneAtuty(aktor)));
    await aktor.update({ "system.sakiewka.gryfy": gryfy, "system.sakiewka.grosze": grosze });
    await dodajPoNazwie(aktor, bezZabranych(aktor, item), flagaPoczatku(item.id));
  });
}

/** Rzeczy z przedmiotów świata, które użytkownik widzi. */
const rzeczySwiata = () => game.items.filter(i => TYPY_RZECZY.includes(i.type) && i.visible);

/** Nazwy rzeczy, które stan, plemię albo atut może dać: z kompendiów i z przedmiotów świata. */
export function nazwyRzeczy() {
  const zKompendiow = KOMPENDIA_EKWIPUNKU.flatMap(k => kompendium(k)?.index.filter(e => TYPY_RZECZY.includes(e.type)) ?? []);
  return [...new Set([...zKompendiow, ...rzeczySwiata()].map(i => i.name))].sort((a, b) => a.localeCompare(b, "pl"));
}

/** Nazwy atutów do podpowiedzi w oknie stanu i atutu. */
export function nazwyAtutow() {
  const lista = [...(kompendium("atuty")?.index.filter(e => e.type === "cecha") ?? []), ...game.items.filter(i => i.type === "cecha" && i.visible)];
  return [...new Set(lista.map(i => i.name))].sort((a, b) => a.localeCompare(b, "pl"));
}

/** Przedmiot o tej nazwie z kompendiów; rzecz z ekwipunku może też być tylko w przedmiotach świata. */
export async function znajdzWKompendiach(nazwa, kompendia = KOMPENDIA_EKWIPUNKU) {
  for (const k of kompendia) {
    const pack = kompendium(k);
    const wpis = pack?.index.find(e => taSamaNazwa(e.name, nazwa));
    if (wpis) return pack.getDocument(wpis._id);
  }
  return kompendia.includes("przedmioty") ? rzeczySwiata().find(i => taSamaNazwa(i.name, nazwa)) ?? null : null;
}

async function poTypie(aktor, item, opcje) {
  const wynik = await jedenNaAktorze(aktor, item, i => i.type === "typ" && i.system.archetyp === item.system.archetyp,
    opcje?.eleoraZastap);
  if (!wynik) return;
  // Zmiana typu w tym samym archetypie: poziom zostaje (poziom archetypu i typu jest wspólny).
  const stary = wynik.stare?.[0];
  if (stary && stary.system.poziom > item.system.poziom) await item.update({ "system.poziom": stary.system.poziom });
  const nazwa = item.system.archetyp;
  if (!nazwa || aktor.items.some(i => i.type === "archetyp" && i.name === nazwa)) return;
  const archetyp = await znajdzWKompendiach(nazwa, ["archetypy"])
    ?? game.items.find(i => i.type === "archetyp" && i.visible && i.name === nazwa);
  if (archetyp?.type === "archetyp") await aktor.createEmbeddedDocuments("Item", [archetyp.toObject()], { eleoraBezPytan: true });
  else ui.notifications.info(F("EL.Rozwoj.brakArchetypu", { nazwa }));
}

/**
 * Archetypy postaci do karty: dla każdego typu jego archetyp (Item o nazwie z pola „archetyp”) i wspólny poziom.
 * Archetyp bez typu też jest na liście (poziom 0: trzeba jeszcze dodać typ).
 */
export function archetypyPostaci(aktor) {
  const items = aktor.items.contents.sort((a, b) => (a.sort - b.sort) || a.name.localeCompare(b.name));
  const archetypy = items.filter(i => i.type === "archetyp");
  const typy = items.filter(i => i.type === "typ");
  const wynik = typy.map(typ => ({ typ, archetyp: archetypy.find(a => a.name === typ.system.archetyp) ?? null, poziom: typ.system.poziom }));
  for (const a of archetypy) if (!wynik.some(w => w.archetyp === a)) wynik.push({ typ: null, archetyp: a, poziom: 0 });
  return wynik;
}

/**
 * Przedmioty do wyboru: z kompendium i z przedmiotów świata, które użytkownik widzi.
 * @param {string} nazwa    kompendium (bez nazwy pakietu)
 * @param {string} typ      typ przedmiotu
 * @param {string[]} pola   potrzebne pola `system`, np. ["koszt"]
 * @returns {Promise<{uuid: string, nazwa: string, img: string, system: object, swiat?: boolean}[]>}
 */
export async function listaWyboru(nazwa, typ, pola = []) {
  const pack = kompendium(nazwa);
  const indeks = pack ? await pack.getIndex({ fields: pola.map(p => `system.${p}`) }) : [];
  return [
    ...[...indeks].filter(e => e.type === typ).map(e => ({ uuid: e.uuid, nazwa: e.name, img: e.img, system: e.system ?? {} })),
    ...game.items.filter(i => i.type === typ && i.visible).map(i => ({ uuid: i.uuid, nazwa: i.name, img: i.img, system: i.system, swiat: true }))
  ];
}

/** Plemiona albo stany do wyboru: stany od najtańszego, plemiona alfabetycznie. */
export async function listaPoczatku(typ) {
  const lista = (await listaWyboru("plemiona", typ, ["koszt", "umiejetnosci", "wyborPoziom", "limitGryfow", "ekwipunek", "atuty", "wybory", "wyborEkwipunku", "recepturyPoziom"])).map(x => ({ ...x, koszt: x.system.koszt ?? 0 }));
  return lista.sort((a, b) => (a.koszt - b.koszt) || a.nazwa.localeCompare(b.nazwa, "pl"));
}

/**
 * Przedmiot wybrany z listy trafia na kartę. Zastępuje poprzedni bez pytania; resztą zajmuje się hook createItem.
 */
export async function dodajZListy(aktor, uuid) {
  const item = uuid ? await fromUuid(uuid) : null;
  if (item) await aktor.createEmbeddedDocuments("Item", [game.items.fromCompendium(item)], { eleoraZastap: true });
}

/** Wynik okna z listą, gdy użytkownik woli stworzyć własny wpis. */
export const WLASNY_WPIS = "wlasny";

/** Od tylu pozycji okno z listą ma pole „Szukaj”. */
const LISTA_Z_SZUKANIEM = 11;

/**
 * Okno z listą przedmiotów do wyboru.
 * @param {{uuid: string, nazwa: string, img: string, info?: string, slowa?: string, swiat?: boolean}[]} lista  `slowa`: dodatkowy tekst dla pola „Szukaj”
 * @param {boolean} [wlasny]  czy pokazać przycisk „Stwórz własny wpis”
 * @param {string} [etykietaWlasnego]  inny napis na tym przycisku
 * @returns {Promise<string|null>}  uuid wybranego, WLASNY_WPIS albo null po zamknięciu okna
 */
export async function oknoListy({ tytul, lista, wlasny = false, etykietaWlasnego = "EL.Rozwoj.wybierz.wlasny" }) {
  const szukanie = lista.length >= LISTA_Z_SZUKANIEM;
  return DialogV2.wait(oknoDialogu({
    window: { title: tytul },
    classes: ["eleora", "eleora-okno-wyboru"],
    position: { width: 380 },
    content: await foundry.applications.handlebars.renderTemplate(`systems/${SYSTEM_ID}/templates/okna/wybor.hbs`, { lista, szukanie }),
    rejectClose: false,
    buttons: [
      { action: "ok", label: L("EL.Rozwoj.wybierz.ok"), icon: "fa-solid fa-check", default: true,
        callback: (ev, przycisk) => przycisk.form.elements.wybor.value },
      // Typ „button”: Enter w polu „Szukaj” ma wybierać z listy, a nie tworzyć pusty wpis.
      ...(wlasny ? [{ action: WLASNY_WPIS, type: "button", label: L(etykietaWlasnego), icon: "fa-solid fa-plus" }] : [])
    ],
    render: (ev, okno) => {
      for (const a of okno.element.querySelectorAll("[data-opis]")) {
        a.addEventListener("click", async e => {
          e.preventDefault(); // klik w ikonę nie zaznacza pozycji
          (await fromUuid(a.dataset.opis))?.sheet.render(true);
        });
      }
      const pole = okno.element.querySelector(".eleora-szukaj");
      pole?.addEventListener("input", () => filtrujListe(okno.element, pole.value));
    }
  }));
}

/** Ukryj pozycje, które nie pasują do frazy. Zaznaczona jest zawsze widoczna; gdy nie ma żadnej, nie da się wybrać. */
function filtrujListe(okno, fraza) {
  const wiersze = [...okno.querySelectorAll("[data-szukany]")];
  for (const w of wiersze) w.hidden = !pasujeDoFrazy(w.dataset.szukany, fraza);
  const widoczne = wiersze.filter(w => !w.hidden).map(w => w.querySelector("input"));
  if (!widoczne.some(r => r.checked)) {
    for (const w of wiersze) w.querySelector("input").checked = false;
    if (widoczne.length) widoczne[0].checked = true;
  }
  okno.querySelector(".nic-nie-pasuje").hidden = widoczne.length > 0;
  okno.querySelector("button[data-action='ok']").disabled = !widoczne.length;
}

/**
 * Okno z listą plemion albo stanów: z kompendium „Plemiona i Stany” i z przedmiotów świata, które gracz widzi.
 * Wybrany przedmiot trafia na kartę i zastępuje poprzedni; resztą zajmuje się hook createItem.
 * @param {Actor} aktor
 * @param {"plemie"|"stan"} typ
 */
export async function wybierzZListy(aktor, typ) {
  const lista = await listaPoczatku(typ);
  if (!lista.length) return ui.notifications.warn(L("EL.Rozwoj.pustaLista"));
  const uuid = await oknoListy({
    tytul: L(`EL.Rozwoj.wybierz.${typ}`), lista: typ === "stan" ? lista.map(x => ({ ...x, info: `${x.koszt} PD` })) : lista
  });
  return dodajZListy(aktor, uuid);
}

/** Krótka informacja przy pozycji listy: cena, koszt w PD, rodzaj i poziom… */
export function infoNaLiscie(typ, s) {
  switch (typ) {
    case "cecha": return s.koszt ? `${grupaCechy(s.rodzaj) === "negatywne" ? "+" : ""}${Math.abs(s.koszt)} PD` : "";
    case "receptura": return `${L(RODZAJE_RECEPTUR[s.rodzaj]?.etykieta ?? "EL.Receptura.rodzaj.inne")} · ${L("EL.Zaklecie.poziom")} ${s.poziom ?? 1}`;
    case "zaklecie": return [s.typMagii, `${L("EL.Zaklecie.poziom")} ${s.poziom ?? 1}`].filter(Boolean).join(" · ");
    case "okrzyk": return s.umiejetnosc ? nazwaUmiejetnosci(s.umiejetnosc) : "";
    case "modlitwa": case "litania": return `${L("EL.Zaklecie.poziom")} ${s.poziom ?? 1}`;
    case "piesn": return `${L("EL.Piesn.trudnosc")} ${s.trudnosc ?? 1}`;
    case "emanacja": return [s.emocja ? L(`EL.Emocje.${s.emocja}`) : "", `${L("EL.Zaklecie.poziom")} ${s.poziom ?? 1}`].filter(Boolean).join(" · ");
    case "typ": return s.archetyp ?? "";
    default: return s.cena ?? "";
  }
}

/**
 * „+” na karcie: lista z kompendium i ze świata, a wybrany przedmiot trafia na kartę.
 * @param {Actor} aktor
 * @param {string} typ         typ przedmiotu (klucz KOMPENDIA_DO_WYBORU)
 * @param {string} [rodzaj]    tylko cechy tego rodzaju
 * @param {string} [pomin]     zamiast `rodzaj`: wszystkie cechy oprócz tego rodzaju (karta bestii)
 * @param {string} [miejsce]   sekcja ekwipunku, do której trafi przedmiot
 * @param {string} [archetyp]  tylko typy tego archetypu
 * @returns {Promise<boolean>}  true, gdy trzeba stworzyć własny wpis (taka decyzja albo pusta lista)
 */
export async function wybierzPrzedmiot(aktor, typ, { rodzaj, pomin, miejsce, archetyp } = {}) {
  const { pack, pola, poleRodzaju } = KOMPENDIA_DO_WYBORU[typ];
  // Indeks kompendium ma tylko to, co zapisano w pliku; cecha bez rodzaju jest pozytywna (data/items.mjs).
  const pasujeRodzaj = r => pomin ? r !== pomin : !rodzaj || r === rodzaj;
  const wszystkie = await listaWyboru(pack, typ, pola);
  // Atuty: pusty atut zamiast swoich wariantów (pyta o wariant przy dodaniu); bestia nie dostaje pytania, więc ma same warianty.
  const atuty = typ !== "cecha" ? wszystkie : aktor.type === "bestia" ? wszystkie.filter(x => !czyPusty(x)) : ukryjWarianty(wszystkie);
  const lista = atuty
    .filter(x => (typ !== "cecha" || pasujeRodzaj(x.system.rodzaj ?? "pozytywna")) && (!archetyp || x.system.archetyp === archetyp)
      // Modlitwy z „+” przy Inwokacjach, Błogosławieństwach albo Przekleństwach: tylko ten rodzaj.
      && (!poleRodzaju || !rodzaj || x.system[poleRodzaju] === rodzaj))
    .map(x => ({
      ...x, info: typ === "cecha" && czyPusty(x) ? kosztGrupy(wariantyPustego(wszystkie, x)) : infoNaLiscie(typ, x.system),
      slowa: typ === "receptura" ? x.system.rodzaj : ""
    }))
    .sort((a, b) => a.nazwa.localeCompare(b.nazwa, "pl"));
  if (!lista.length) return true;
  const uuid = await oknoListy({ tytul: L(`EL.Rozwoj.wybierz.${typ}`), lista, wlasny: true });
  if (uuid === WLASNY_WPIS) return true;
  const item = uuid ? await fromUuid(uuid) : null;
  if (item) {
    const dane = game.items.fromCompendium(item);
    if (miejsce) dane.system.miejsce = miejsce;
    await aktor.createEmbeddedDocuments("Item", [dane]);
  }
  return false;
}
