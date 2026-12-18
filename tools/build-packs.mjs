/**
 * Buduje kompendia z plików treści: content/<folder>/*.md → packs/<kompendium> (kompendia systemu: akcje, zasady)
 * albo core/packs/<kompendium> (kompendia modułu z treścią zasad, core/module.json).
 * Każdy plik to nagłówek YAML (między liniami „---”) i opis w Markdown.
 * Błędy są zgłaszane po polsku z nazwą pliku; przy błędzie nic nie jest budowane.
 *
 * Użycie: npm run build-packs
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { compilePack } from "@foundryvtt/foundryvtt-cli";
import { markdown, podzielPoziomy } from "./markdown.mjs";
import { policzPochodneBestii } from "../module/rules/pochodne.mjs";
import {
  ATRYBUTY, UMIEJETNOSCI, TYPY_OBRAZEN, RODZAJE_BRONI, RODZAJE_CECH, MIEJSCA_PRZEDMIOTU, EFEKTY_ATUTOW, IKONY_PRZEDMIOTOW,
  RODZAJE_RECEPTUR, WYWOLANIA, WARUNKI_ATAKU, KATEGORIE_PANCERZA
} from "../module/config.mjs";
import { parsujKoszt } from "../module/rules/zdolnosci.mjs";

const KORZEN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TRESC = path.join(KORZEN, "content");
const ZRODLA = path.join(KORZEN, "build", "packs-src");
/** Moduł z treścią zasad: jego kompendia trafiają do core/packs, kompendia systemu do packs. */
const MODUL = path.join(KORZEN, "core");

/**
 * Wersja Foundry, w której schemacie zapisujemy dokumenty (_stats.coreVersion). Dokument bez tej metki Foundry uznaje
 * za stary i przy pierwszym starcie świata przerabia go swoimi migracjami. Podbij przy przejściu na nową generację
 * Foundry (razem z compatibility.verified w system.json), gdy sprawdzisz, że kompendia działają.
 */
const WERSJA_FOUNDRY = "14.368";
const SYSTEM = JSON.parse(fs.readFileSync(path.join(KORZEN, "system.json"), "utf8"));
const MANIFEST_MODULU = JSON.parse(fs.readFileSync(path.join(MODUL, "module.json"), "utf8"));
/** Nazwa kompendium → katalog, do którego je budujemy (według tego, który manifest je deklaruje). */
const KATALOG_KOMPENDIUM = Object.fromEntries([
  ...SYSTEM.packs.map(p => [p.name, path.join(KORZEN, p.path)]),
  ...MANIFEST_MODULU.packs.map(p => [p.name, path.join(MODUL, p.path)])
]);

const powtorzone = MANIFEST_MODULU.packs.filter(p => SYSTEM.packs.some(s => s.name === p.name)).map(p => p.name);
if (powtorzone.length) {
  console.error(`Kompendia zadeklarowane i w system.json, i w core/module.json: ${powtorzone.join(", ")}`);
  process.exit(1);
}

/** Folder w content/ → nazwa kompendium z system.json albo core/module.json. */
const PAKIET_FOLDERU = {
  bron: "bron", pancerze: "pancerze", przedmioty: "przedmioty", cechy: "przedmioty", atuty: "atuty", zasady: "zasady", bestiariusz: "bestiariusz",
  archetypy: "archetypy", plemiona: "plemiona", stany: "plemiona", zaklecia: "zaklecia",
  receptury: "receptury", okrzyki: "okrzyki", akcje: "akcje"
};
/** Foldery w kompendium dla całych folderów treści (podfoldery archetypów dostają folder automatycznie). */
const FOLDER_W_KOMPENDIUM = { plemiona: "Plemiona", stany: "Stany" };
/** Nazwy folderów w kompendium dla podfolderów treści (domyślnie nazwa podfolderu). */
const NAZWY_PODFOLDEROW = Object.fromEntries(Object.values(RODZAJE_RECEPTUR).map(r => [`receptury/${r.folder}`, r.nazwaFolderu]));

const liczba = { typ: "liczba" };
const tekst = { typ: "tekst" };
const wybor = opcje => ({ typ: "wybor", opcje: Object.keys(opcje) });
const lista = opcje => ({ typ: "lista", opcje: Object.keys(opcje) });

/** Dozwolone pola nagłówka dla każdego typu (poza typ/nazwa/img). Klucz w YAML → pole w system. */
const POLA = {
  bron: {
    kategoria: { typ: "wybor", opcje: ["lekka", "ciezka", "dystansowa"] },
    umiejetnosc: { ...wybor(UMIEJETNOSCI), pusty: true }, atrybut: wybor(ATRYBUTY),
    obrazenia: liczba, typObrazen: { ...wybor(TYPY_OBRAZEN), pole: "typ" },
    drugiTyp: { ...wybor(TYPY_OBRAZEN), pusty: true }, drugieObrazenia: liczba,
    rodzaje: lista(RODZAJE_BRONI), progStanu: liczba, poziomStanu: liczba, penetracjaMod: liczba, nadwyzkaPenetracji: liczba, zasieg: tekst, amunicja: liczba, przeladowanie: liczba, progZaciecia: liczba, modStaly: liczba,
    reakcje: tekst, cena: tekst, ciezar: liczba, improwizowana: { typ: "tak/nie" }
  },
  pancerz: { kategoria: { ...wybor(KATEGORIE_PANCERZA), pusty: true }, obrona: liczba, pancerz: liczba, odpornosc: liczba, ciezar: liczba, cena: tekst },
  tarcza: { zaslona: liczba, parowanie: liczba, ciezar: liczba, cena: tekst },
  przedmiot: { miejsce: wybor(MIEJSCA_PRZEDMIOTU), ilosc: liczba, splendor: liczba, ciezar: liczba, cena: tekst },
  cecha: { rodzaj: wybor(RODZAJE_CECH), koszt: liczba, wymagania: tekst, efekty: { typ: "efekty" } },
  archetyp: { wymagania: tekst, efekty: { typ: "efekty", poziomy: true } },
  typ: { archetyp: { ...tekst, wymagane: true }, wymagania: tekst, efekty: { typ: "efekty", poziomy: true } },
  plemie: { jezyki: tekst, umiejetnosci: { typ: "umiejetnosci" }, premie: { typ: "premie" }, efekty: { typ: "efekty", plemie: true } },
  stan: { koszt: liczba, gryfy: liczba, grosze: liczba, limitGryfow: liczba, ekwipunek: { typ: "nazwy" },
    umiejetnosci: { typ: "umiejetnosci" }, wyborPoziom: liczba, wyborUmiejetnosci: lista(UMIEJETNOSCI) },
  zaklecie: { typMagii: tekst, poziom: liczba, trudnosc: liczba, wzmocnienia: liczba, mod: liczba },
  receptura: { rodzaj: wybor(RODZAJE_RECEPTUR), poziom: liczba, zatrucie: liczba, ilosc: liczba, cena: tekst },
  okrzyk: {
    atrybut: wybor(ATRYBUTY), umiejetnosc: { ...wybor(UMIEJETNOSCI), pusty: true },
    wymagane: liczba, auto: liczba, przeciw: { typ: "wybor", opcje: ["hart"], pusty: true }
  },
  akcja: { koszt: { typ: "koszt", wymagane: true }, wywolanie: { ...wybor(WYWOLANIA), pusty: true } },
  dziennik: {},
  bestia: {} // pola bestii sprawdza dokumentBestii() niżej
};

/**
 * Pola nagłówka bestii (content/bestiariusz/*.md). Wzór: content/bestiariusz/wilk.md.
 * - atrybuty: sila, zrecznosc, krzepa, wola, charyzma, intelekt, intuicja (brakujące = 0);
 * - typBestii, wystepowanie (tekst), trudnosc, akcje, reakcje, pancerz, odpornosc (liczby);
 * - premie: lista { umiejetnosc, nazwa, wartosc } – nazwane premie do zaznaczenia w oknie testu;
 * - cechy: lista { nazwa, rodzaj, opis, img } – rodzaj „akcja” trafia do Akcji dodatkowych;
 * - sprawdz: opcjonalne wartości z bloku w podręczniku (atak, obrazenia, obrona, ruch, zycie, poziomUmiejetnosci).
 *   Budowanie liczy je samo i zgłasza błąd, gdy coś się nie zgadza (łapie literówki w atrybutach).
 */
const POLA_BESTII = ["typBestii", "wystepowanie", "trudnosc", "atrybuty", "akcje", "reakcje", "pancerz", "odpornosc", "premie", "cechy", "sprawdz"];
const SPRAWDZANE = {
  atak: s => s.bestia.atak, obrazenia: s => s.bestia.obrazenia, obrona: s => s.obrona.wartosc,
  ruch: s => s.ruch.wartosc, zycie: s => s.zdrowie.max, poziomUmiejetnosci: s => s.bestia.poziomUmiejetnosci
};

/** Stały identyfikator z nazwy pliku (ten sam przy każdym budowaniu, więc linki do pozycji nie pękają). */
const id = s => crypto.createHash("sha1").update(s).digest("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 16);

export { markdown };

function wczytaj(plik) {
  const tekstPliku = fs.readFileSync(plik, "utf8").replace(/^﻿/, "").replace(/\r\n/g, "\n");
  const m = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(tekstPliku);
  if (!m) throw new Error("brak nagłówka: plik musi zaczynać się linią „---”, potem pola, potem znowu „---”");
  let naglowek;
  try { naglowek = yaml.load(m[1]) ?? {}; } catch (e) { throw new Error(`błąd w nagłówku (linia ${e.mark?.line + 2}): ${e.reason}`); }
  return { naglowek, opis: m[2] };
}

function sprawdzPole(klucz, def, wartosc) {
  if (wartosc === null || wartosc === undefined) return def.typ === "liczba" ? 0 : "";
  switch (def.typ) {
    case "liczba":
      if (typeof wartosc !== "number" || !isFinite(wartosc)) throw new Error(`pole „${klucz}” musi być liczbą (jest: ${JSON.stringify(wartosc)})`);
      return wartosc;
    case "tekst": return String(wartosc);
    case "koszt":
      if (!parsujKoszt(wartosc)) throw new Error(`pole „${klucz}”: „${wartosc}” to nie koszt. Wzór: „akcja”, „akcja Ruchu”, „reakcja”, „reakcja Ataku Okazyjnego”, „akcja lub reakcja Ataku”, „darmowa akcja”`);
      return String(wartosc);
    case "tak/nie":
      if (typeof wartosc !== "boolean") throw new Error(`pole „${klucz}” musi mieć wartość true albo false`);
      return wartosc;
    case "wybor":
      if (def.pusty && wartosc === "") return "";
      if (!def.opcje.includes(wartosc)) throw new Error(`pole „${klucz}”: nieznana wartość „${wartosc}”. Dozwolone: ${def.opcje.join(", ")}`);
      return wartosc;
    case "efekty": return sprawdzEfekty(wartosc, def);
    case "umiejetnosci": {
      // „umiejetnosci:” i pod spodem wcięte „  plywanie: 1” → [{ umiejetnosc, poziom }]
      if (typeof wartosc !== "object" || Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi mieć pod sobą wcięte wiersze, np. „  plywanie: 1”`);
      return Object.entries(wartosc).map(([u, poziom]) => {
        if (!UMIEJETNOSCI[u]) throw new Error(`${klucz}: nieznana umiejętność „${u}”. Dozwolone: ${Object.keys(UMIEJETNOSCI).join(", ")}`);
        return { umiejetnosc: u, poziom: sprawdzPole(`${klucz}.${u}`, liczba, poziom) };
      });
    }
    case "premie": {
      // lista { umiejetnosc, nazwa, wartosc }: premie do zaznaczenia w oknie testu
      if (!Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi być listą: każda pozycja zaczyna się od „- umiejetnosc: …”`);
      return wartosc.map((p, i) => {
        const gdzie = `${klucz}, pozycja ${i + 1}`;
        if (!UMIEJETNOSCI[p?.umiejetnosc]) throw new Error(`${gdzie}: nieznana umiejętność „${p?.umiejetnosc}”. Dozwolone: ${Object.keys(UMIEJETNOSCI).join(", ")}`);
        if (!p.nazwa) throw new Error(`${gdzie}: brak „nazwa”`);
        return { umiejetnosc: p.umiejetnosc, nazwa: String(p.nazwa), wartosc: sprawdzPole(`${gdzie}: wartosc`, liczba, p.wartosc ?? 1) };
      });
    }
    case "nazwy":
      if (!Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi być listą w nawiasach [ ], np. ["Nóż", "Zestaw Podróżny"]`);
      return wartosc.map(String);
    case "lista": {
      if (!Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi być listą w nawiasach [ ], np. [kolna, sieczna]`);
      const zle = wartosc.filter(v => !def.opcje.includes(v));
      if (zle.length) throw new Error(`pole „${klucz}”: nieznane wartości ${zle.join(", ")}. Dozwolone: ${def.opcje.join(", ")}`);
      return wartosc;
    }
  }
}

/**
 * Efekty atutu, archetypu, typu albo plemienia (punkty zaczepienia, config.EFEKTY_ATUTOW). Każda pozycja listy ma
 * jeden klucz rodzaju z celem, np. „- statystyka: pancerz” + „wartosc: 1”. Reakcja: „- reakcja: Nazwa reakcji” + „opis: …”.
 * Pola dodatkowe: wartosc (liczba), naPoziom (atrybut, przy statystyka i pula), typ (typ obrażeń, tylko obrazenia),
 * zawsze (true/false: false = do zaznaczenia w oknie rzutu), atrybut (nowy atrybut, tylko zamiana),
 * atak (rodzaj ataku, tylko bron), odPoziomu (1–10, tylko archetyp i typ).
 * @param {object[]} lista
 * @param {{poziomy?: boolean, plemie?: boolean}} [def]  poziomy: archetyp albo typ (wolno „odPoziomu”);
 *   poziomy albo plemie: bez „reakcja” (reakcję opisuje się ramką w treści, trafia sama na listę akcji)
 */
const POLA_EFEKTU = ["wartosc", "naPoziom", "typ", "zawsze", "opis", "atrybut", "atak", "odPoziomu"];
function sprawdzEfekty(lista, def = {}) {
  if (!Array.isArray(lista)) throw new Error("pole „efekty” musi być listą: każda pozycja zaczyna się od „- ”, np. „- statystyka: pancerz”");
  return lista.map((e, i) => {
    const gdzie = `efekty, pozycja ${i + 1}`;
    if (!e || typeof e !== "object") throw new Error(`${gdzie}: zapis musi wyglądać np. tak: „- pula: atak” i pod spodem „  wartosc: 1”`);
    const rodzaje = Object.keys(e).filter(k => k in EFEKTY_ATUTOW);
    if (rodzaje.length !== 1) throw new Error(`${gdzie}: podaj dokładnie jeden rodzaj efektu: ${Object.keys(EFEKTY_ATUTOW).join(", ")}`);
    const rodzaj = rodzaje[0];
    const zle = Object.keys(e).filter(k => k !== rodzaj && !POLA_EFEKTU.includes(k));
    if (zle.length) throw new Error(`${gdzie}: nieznane pole „${zle[0]}”. Dozwolone: ${POLA_EFEKTU.join(", ")}`);
    const wynik = { rodzaj, cel: "", wartosc: 1, naPoziom: "", typ: "", zawsze: true, nazwa: "", opis: "", atrybut: "", atak: "" };
    if (rodzaj === "reakcja" && (def.poziomy || def.plemie)) {
      throw new Error(`${gdzie}: „reakcja” działa tylko w atucie. Tu opisz reakcję w treści ramką „> **Nazwa** (reakcja)”, a sama trafi na listę akcji`);
    }
    const cele = EFEKTY_ATUTOW[rodzaj].cele;
    if (cele) {
      if (!cele.includes(e[rodzaj])) throw new Error(`${gdzie}: „${rodzaj}: ${e[rodzaj]}” – nieznany cel. Dozwolone: ${cele.join(", ")}`);
      wynik.cel = e[rodzaj];
    } else {
      if (!e[rodzaj]) throw new Error(`${gdzie}: podaj nazwę reakcji, np. „- reakcja: Okrzyk”`);
      wynik.nazwa = String(e[rodzaj]);
    }
    if (e.wartosc !== undefined) wynik.wartosc = sprawdzPole(`${gdzie}: wartosc`, liczba, e.wartosc);
    if (e.zawsze !== undefined) wynik.zawsze = sprawdzPole(`${gdzie}: zawsze`, { typ: "tak/nie" }, e.zawsze);
    if (e.opis !== undefined) wynik.opis = String(e.opis);
    if (e.naPoziom !== undefined) {
      if (rodzaj !== "statystyka" && rodzaj !== "pula") throw new Error(`${gdzie}: „naPoziom” działa tylko przy „statystyka” i „pula”`);
      wynik.naPoziom = sprawdzPole(`${gdzie}: naPoziom`, wybor(ATRYBUTY), e.naPoziom);
    }
    if (rodzaj === "obrazenia") {
      if (e.typ === undefined) throw new Error(`${gdzie}: przy „obrazenia” podaj „typ” (${Object.keys(TYPY_OBRAZEN).join(", ")})`);
      wynik.typ = sprawdzPole(`${gdzie}: typ`, wybor(TYPY_OBRAZEN), e.typ);
    } else if (e.typ !== undefined) throw new Error(`${gdzie}: „typ” działa tylko przy „obrazenia”`);
    if (rodzaj === "zamiana") {
      // Zamiana atrybutu: „- zamiana: walkaWrecz” + „atrybut: zrecznosc”.
      if (e.atrybut === undefined) throw new Error(`${gdzie}: przy „zamiana” podaj „atrybut”, którym testujesz umiejętność (${Object.keys(ATRYBUTY).join(", ")})`);
      wynik.atrybut = sprawdzPole(`${gdzie}: atrybut`, wybor(ATRYBUTY), e.atrybut);
      if (UMIEJETNOSCI[wynik.cel]?.atrybut === wynik.atrybut) throw new Error(`${gdzie}: „${wynik.cel}” już jest testowana atrybutem „${wynik.atrybut}”. Podaj inny atrybut`);
      // Okno rzutu dolicza tylko różnicę pul, a modyfikator grupy i kary stanów zostają ze starego atrybutu.
      // Dlatego na razie zamiana tylko w tej samej grupie (fizyczny albo psychiczny).
      const stary = UMIEJETNOSCI[wynik.cel]?.atrybut;
      if (stary && ATRYBUTY[stary].grupa !== ATRYBUTY[wynik.atrybut].grupa) throw new Error(`${gdzie}: zamiana „${stary}” na „${wynik.atrybut}” zmienia grupę atrybutu (fizyczny/psychiczny); system obsługuje na razie tylko zamianę w tej samej grupie`);
    } else if (e.atrybut !== undefined) throw new Error(`${gdzie}: „atrybut” działa tylko przy „zamiana”`);
    if (e.atak !== undefined) {
      if (rodzaj !== "bron") throw new Error(`${gdzie}: „atak” działa tylko przy „bron”`);
      wynik.atak = sprawdzPole(`${gdzie}: atak`, { typ: "wybor", opcje: WARUNKI_ATAKU }, e.atak);
    }
    if (e.odPoziomu !== undefined) {
      if (!def.poziomy) throw new Error(`${gdzie}: „odPoziomu” działa tylko w archetypie i typie (atut i plemię nie mają poziomów)`);
      const od = e.odPoziomu;
      if (!Number.isInteger(od) || od < 1 || od > 10) throw new Error(`${gdzie}: „odPoziomu” musi być liczbą całkowitą od 1 do 10 (jest: ${JSON.stringify(od)})`);
      wynik.odPoziomu = od;
    }
    return wynik;
  });
}

/** Efekty archetypu i typu trafiają do zdolności na poziomie „odPoziomu” (bez niego: na poziomie 1). */
function efektyDoPoziomow(system) {
  for (const { odPoziomu = 1, ...efekt } of system.efekty ?? []) system.poziomy[odPoziomu - 1].efekty.push(efekt);
  delete system.efekty;
  for (const [i, p] of system.poziomy.entries()) {
    if (p.efekty.length && !p.nazwa) throw new Error(`efekt na poziomie ${i + 1}, ale w treści nie ma zdolności z tego poziomu („## Poziom ${i + 1} – Nazwa”)`);
  }
}

const liczbaBestii = (klucz, v, domyslna = 0) => v === undefined || v === null ? domyslna : sprawdzPole(klucz, liczba, v);

/** Nagłówek bestii → aktor typu „bestia” z cechami jako przedmiotami wbudowanymi. */
function dokumentBestii(_id, nazwa, img, reszta, html) {
  const nieznane = Object.keys(reszta).filter(k => !POLA_BESTII.includes(k));
  if (nieznane.length) throw new Error(`nieznane pole „${nieznane[0]}” dla typu „bestia”. Dozwolone: ${POLA_BESTII.join(", ")}`);

  const atr = reszta.atrybuty ?? {};
  if (typeof atr !== "object" || Array.isArray(atr)) throw new Error("pole „atrybuty” musi mieć pod sobą wcięte wiersze, np. „  sila: 3”");
  const zle = Object.keys(atr).filter(k => !(k in ATRYBUTY));
  if (zle.length) throw new Error(`atrybuty: nieznany atrybut „${zle[0]}”. Dozwolone: ${Object.keys(ATRYBUTY).join(", ")}`);
  const atrybuty = Object.fromEntries(Object.keys(ATRYBUTY).map(k => [k, { wartosc: liczbaBestii(`atrybuty.${k}`, atr[k]), mod: 0 }]));

  const umiejetnosci = {};
  for (const [i, p] of (reszta.premie ?? []).entries()) {
    const gdzie = `premie, pozycja ${i + 1}`;
    if (!UMIEJETNOSCI[p?.umiejetnosc]) throw new Error(`${gdzie}: nieznana umiejętność „${p?.umiejetnosc}”. Dozwolone: ${Object.keys(UMIEJETNOSCI).join(", ")}`);
    if (!p.nazwa) throw new Error(`${gdzie}: brak „nazwa”`);
    const u = umiejetnosci[p.umiejetnosc] ??= { poziom: 0, bonus: 0, bonusy: [] };
    u.bonusy.push({ nazwa: String(p.nazwa), wartosc: liczbaBestii(`${gdzie}: wartosc`, p.wartosc) });
  }

  const system = {
    atrybuty, opis: { tekst: html },
    zdrowie: { sposob: "bestia" }, ruch: { sposob: "krzepa", atrybut: "", bonusy: [] },
    pancerz: { mod: liczbaBestii("pancerz", reszta.pancerz) },
    odpornosc: { mod: liczbaBestii("odpornosc", reszta.odpornosc) },
    bestia: {
      typ: String(reszta.typBestii ?? ""), wystepowanie: String(reszta.wystepowanie ?? ""),
      trudnosc: liczbaBestii("trudnosc", reszta.trudnosc),
      akcje: liczbaBestii("akcje", reszta.akcje, 2), reakcje: liczbaBestii("reakcje", reszta.reakcje, 1),
      modAtaku: 0, modObrazen: 0
    }
  };
  if (Object.keys(umiejetnosci).length) system.umiejetnosci = umiejetnosci;

  // Kontrola z podręcznikiem: policz tak, jak policzy Foundry, i porównaj z blokiem.
  if (reszta.sprawdz) {
    const s = przykladowyStanBestii(system);
    for (const [k, oczekiwane] of Object.entries(reszta.sprawdz)) {
      if (!SPRAWDZANE[k]) throw new Error(`sprawdz: nieznane pole „${k}”. Dozwolone: ${Object.keys(SPRAWDZANE).join(", ")}`);
      const wyliczone = SPRAWDZANE[k](s);
      if (wyliczone !== oczekiwane) throw new Error(`sprawdz.${k}: w podręczniku ${oczekiwane}, a z atrybutów wychodzi ${wyliczone}. Sprawdź atrybuty, pancerz i wartość w podręczniku`);
    }
  }

  const items = (reszta.cechy ?? []).map((c, i) => {
    const gdzie = `cechy, pozycja ${i + 1}`;
    if (!c?.nazwa) throw new Error(`${gdzie}: brak „nazwa”`);
    const rodzaj = c.rodzaj ?? "bojowa";
    if (!(rodzaj in RODZAJE_CECH)) throw new Error(`${gdzie} („${c.nazwa}”): nieznany rodzaj „${rodzaj}”. Dozwolone: ${Object.keys(RODZAJE_CECH).join(", ")}`);
    const iid = id(`${_id}-cecha-${c.nazwa}`);
    return {
      _id: iid, _key: `!actors.items!${_id}.${iid}`, name: String(c.nazwa), type: "cecha",
      img: c.img ?? "icons/svg/item-bag.svg", system: { opis: markdown(String(c.opis ?? "")), rodzaj }
    };
  });

  return {
    _id, _key: `!actors!${_id}`, name: nazwa, type: "bestia", img: img ?? "icons/svg/mystery-man.svg", system, items,
    prototypeToken: {
      name: nazwa, actorLink: false, appendNumber: true, disposition: -1, displayName: 20, displayBars: 20,
      bar1: { attribute: "zdrowie" }, bar2: { attribute: null }, texture: { src: img ?? "icons/svg/mystery-man.svg" }
    }
  };
}

/** Pełny `system` bestii z wartościami domyślnymi, policzony jak w Foundry (do kontroli „sprawdz”). */
function przykladowyStanBestii(system) {
  const bonusy = () => [];
  const s = {
    atrybuty: structuredClone(system.atrybuty),
    umiejetnosci: Object.fromEntries(Object.keys(UMIEJETNOSCI).map(k => [k, { poziom: 0, bonus: 0, bonusy: [] }])),
    zdrowie: { fizyczne: 0, obuchowe: 0, sposob: "bestia", atrybuty: [], bonusy: bonusy(), mutacje1: 0, mutacje2: 0 },
    zatrucie: { atrybuty: [], bonusy: bonusy() },
    pancerz: { mod: system.pancerz.mod }, odpornosc: { mod: system.odpornosc.mod }, obrona: { mod: 0 },
    zaslona: { podstawa: 1, mod: 0, atrybuty: [], bonusy: bonusy() },
    parowanie: { podstawa: 1, mod: 0, atrybuty: [], bonusy: bonusy() },
    unik: { atrybut: "zrecznosc", mod: 0, atrybuty: [], bonusy: bonusy() },
    ruch: { sposob: "krzepa", atrybut: "", bonusy: bonusy() },
    ciezar: { wlasny: 0, mod: 0 }, splendor: { bazowy: 0 }, heroizm: { wartosc: 0 },
    pd: { start: 0, bonus: 0, przychody: [], rozchody: [] },
    akcje: { wartosc: 0 }, reakcje: { wartosc: 0 },
    bestia: structuredClone(system.bestia)
  };
  return policzPochodneBestii(s);
}

/** Plik treści → dokument Foundry (Item, Actor albo JournalEntry). */
function dokument(plik, { naglowek, opis }) {
  const { typ, nazwa, img, ...reszta } = naglowek;
  if (!typ || !(typ in POLA)) throw new Error(`pole „typ” musi być jednym z: ${Object.keys(POLA).join(", ")}`);
  if (!nazwa) throw new Error("brak pola „nazwa”");
  const _id = id(path.relative(TRESC, plik).replace(/\\/g, "/"));
  const html = markdown(opis);

  if (typ === "bestia") return dokumentBestii(_id, nazwa, img, reszta, html);

  if (typ === "dziennik") {
    const pid = id(_id + "-strona");
    return {
      _id, _key: `!journal!${_id}`, name: nazwa, pages: [{
        _id: pid, _key: `!journal.pages!${_id}.${pid}`, name: nazwa, type: "text", text: { content: html, format: 1 }
      }]
    };
  }
  const system = { opis: html };
  // Archetyp i typ: opis dzielony na poziomy („## Poziom 3 – Nazwa”) i drogi („## Droga – Nazwa”).
  if (typ === "archetyp" || typ === "typ") {
    const { opis: o, poziomy, drogi } = podzielPoziomy(opis);
    Object.assign(system, { opis: o, poziomy: poziomy.map(p => ({ ...p, efekty: [] })) });
    if (typ === "typ") system.drogi = drogi;
    else if (drogi.length) throw new Error("drogi („## Droga – …”) może mieć tylko typ, nie archetyp");
  }
  for (const [k, v] of Object.entries(reszta)) {
    const def = POLA[typ][k];
    if (!def) throw new Error(`nieznane pole „${k}” dla typu „${typ}”. Dozwolone: ${Object.keys(POLA[typ]).join(", ")}`);
    system[def.pole ?? k] = sprawdzPole(k, def, v);
  }
  for (const [k, def] of Object.entries(POLA[typ])) {
    if (def.wymagane && !system[k]) throw new Error(`brak pola „${k}”`);
  }
  if (typ === "archetyp" || typ === "typ") efektyDoPoziomow(system);
  return { _id, _key: `!items!${_id}`, name: nazwa, type: typ, img: img ?? IKONY_PRZEDMIOTOW[typ] ?? "icons/svg/item-bag.svg", system };
}

/** Folder w kompendium (dokument Folder) o stałym identyfikatorze. */
function folderKompendium(klucz, nazwa) {
  const _id = id(`folder:${klucz}`);
  return { _id, _key: `!folders!${_id}`, name: nazwa, type: "Item", sorting: "a", folder: null, sort: 0, color: null, flags: {} };
}

/**
 * Metka wersji (_stats) dla dokumentu i jego dokumentów osadzonych (cechy bestii, strony dziennika), żeby Foundry
 * nie migrował kompendium. Czasy puste, więc kolejne budowania dają te same pliki.
 */
function dopiszStaty(d) {
  d._stats = {
    coreVersion: WERSJA_FOUNDRY, systemId: SYSTEM.id, systemVersion: SYSTEM.version,
    createdTime: null, modifiedTime: null, lastModifiedBy: null
  };
  for (const osadzone of [d.items, d.pages, d.effects]) for (const o of osadzone ?? []) dopiszStaty(o);
}

/** Pliki .md folderu treści razem z podfolderami: [{ plik, podfolder }]. */
function plikiTresci(dir, podfolder = null) {
  const wynik = [];
  for (const w of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (w.isDirectory()) wynik.push(...plikiTresci(path.join(dir, w.name), w.name));
    else if (w.name.endsWith(".md")) wynik.push({ plik: path.join(dir, w.name), podfolder });
  }
  return wynik;
}

async function main() {
  const bledy = [];
  const dokumenty = {};
  const foldery = {};
  for (const folder of fs.readdirSync(TRESC, { withFileTypes: true }).filter(d => d.isDirectory())) {
    const pakiet = PAKIET_FOLDERU[folder.name];
    if (!pakiet) { bledy.push(`content/${folder.name}: nieznany folder. Dozwolone: ${Object.keys(PAKIET_FOLDERU).join(", ")}`); continue; }
    const glowny = FOLDER_W_KOMPENDIUM[folder.name] ? folderKompendium(folder.name, FOLDER_W_KOMPENDIUM[folder.name]) : null;
    if (glowny) (foldery[pakiet] ??= new Map()).set(glowny._id, glowny);
    for (const { plik, podfolder } of plikiTresci(path.join(TRESC, folder.name))) {
      const wzgledna = path.relative(TRESC, plik).replace(/\\/g, "/");
      try {
        const tresc = wczytaj(plik);
        const d = dokument(plik, tresc);
        let f = glowny;
        if (podfolder) {
          // Podfolder (np. archetypy/mag) → folder w kompendium nazwany jak archetyp z „_archetyp.md”.
          f = folderKompendium(`${folder.name}/${podfolder}`, NAZWY_PODFOLDEROW[`${folder.name}/${podfolder}`] ?? podfolder);
          const mapa = (foldery[pakiet] ??= new Map());
          if (mapa.has(f._id)) f = mapa.get(f._id); else mapa.set(f._id, f);
          if (d.type === "archetyp") f.name = d.name;
        }
        if (f) d.folder = f._id;
        (dokumenty[pakiet] ??= []).push(d);
      } catch (e) {
        bledy.push(`content/${wzgledna}: ${e.message}`);
      }
    }
  }
  sprawdzTypy(dokumenty.archetypy ?? [], bledy);
  if (bledy.length) {
    console.error(`Znaleziono błędy (${bledy.length}), kompendia NIE zostały zbudowane:\n- ${bledy.join("\n- ")}`);
    process.exit(1);
  }

  // Każde zadeklarowane kompendium powstaje, także puste (np. Zaklęcia, zanim autor doda treść).
  for (const nazwa of Object.keys(KATALOG_KOMPENDIUM)) dokumenty[nazwa] ??= [];
  const bezManifestu = Object.keys(dokumenty).filter(n => !KATALOG_KOMPENDIUM[n]);
  if (bezManifestu.length) {
    console.error(`Kompendia bez wpisu w system.json ani core/module.json: ${bezManifestu.join(", ")}`);
    process.exit(1);
  }
  fs.rmSync(ZRODLA, { recursive: true, force: true });
  // Całe katalogi od nowa, żeby nie zostały kompendia przeniesione do innego pakietu.
  for (const dir of [path.join(KORZEN, "packs"), path.join(MODUL, "packs")]) fs.rmSync(dir, { recursive: true, force: true });
  for (const [pakiet, lista] of Object.entries(dokumenty)) {
    const dir = path.join(ZRODLA, pakiet);
    fs.mkdirSync(dir, { recursive: true });
    for (const d of [...(foldery[pakiet]?.values() ?? []), ...lista]) dopiszStaty(d);
    for (const d of [...(foldery[pakiet]?.values() ?? []), ...lista]) fs.writeFileSync(path.join(dir, `${d._id}.json`), JSON.stringify(d, null, 2));
    await compilePack(dir, KATALOG_KOMPENDIUM[pakiet], { log: false });
    console.log(`${pakiet}: ${lista.length} pozycji`);
  }
}

/** Każdy typ musi wskazywać archetyp, który istnieje w treści. */
function sprawdzTypy(lista, bledy) {
  const archetypy = new Set(lista.filter(d => d.type === "archetyp").map(d => d.name));
  for (const d of lista.filter(d => d.type === "typ")) {
    if (!archetypy.has(d.system.archetyp)) bledy.push(`typ „${d.name}”: nie ma archetypu „${d.system.archetyp}”. Archetypy: ${[...archetypy].join(", ")}`);
  }
}

main().catch(e => { console.error(e); process.exit(1); });
