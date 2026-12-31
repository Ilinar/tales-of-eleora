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
import { fileURLToPath } from "node:url";
import { compilePack } from "@foundryvtt/foundryvtt-cli";
import { RODZAJE_RECEPTUR, RODZAJE_CECH, GRUPY_SLOW, FOLDER_FORMUL, FOLDERY_WIARY, EMOCJE, FOLDER_PIESNI } from "../module/config.mjs";
import { czyPusty, czyWariant } from "../module/rules/warianty.mjs";
import { id, rozbierz, dokument, GRUPY_BESTII } from "./pola.mjs";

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
  receptury: "receptury", okrzyki: "okrzyki", akcje: "akcje", arkana: "arkana", wiara: "wiara",
  "dzika-magia": "dzika-magia", tabele: "tabele"
};
/** Foldery w kompendium dla całych folderów treści (podfoldery archetypów dostają folder automatycznie). */
const FOLDER_W_KOMPENDIUM = { plemiona: "Plemiona", stany: "Stany" };
/** Nazwy folderów w kompendium dla podfolderów treści (domyślnie nazwa podfolderu). */
const NAZWY_PODFOLDEROW = {
  ...Object.fromEntries(Object.values(RODZAJE_RECEPTUR).map(r => [`receptury/${r.folder}`, r.nazwaFolderu])),
  "atuty/szkoly-fechtunku": "Szkoły Fechtunku",
  // Broń i przedmioty: podfoldery według części rozdziału o ekwipunku na stronie zasad.
  "bron/niezwykla": "Niezwykła Broń",
  "bron/artefakty": "Artefakty",
  "przedmioty/artefakty": "Artefakty",
  "przedmioty/wierzchowce": "Wierzchowce",
  "przedmioty/pojazdy": "Pojazdy",
  ...Object.fromEntries(Object.entries(GRUPY_SLOW).map(([k, g]) => [`arkana/${k}`, g.nazwaFolderu])),
  [`arkana/${FOLDER_FORMUL.folder}`]: FOLDER_FORMUL.nazwaFolderu,
  ...Object.fromEntries(Object.entries(FOLDERY_WIARY).map(([k, f]) => [`wiara/${k}`, f.nazwaFolderu])),
  ...Object.fromEntries(Object.entries(EMOCJE).map(([k, e]) => [`dzika-magia/${k}`, e.nazwaFolderu])),
  [`dzika-magia/${FOLDER_PIESNI.folder}`]: FOLDER_PIESNI.nazwaFolderu
};
/** Nazwa folderu w kompendium dla podfolderu treści (np. arkana/slowa-alokacji → „Słowa Alokacji”). */
export const nazwaPodfolderu = (folder, podfolder) => NAZWY_PODFOLDEROW[`${folder}/${podfolder}`] ?? podfolder;
const JEZYK = JSON.parse(fs.readFileSync(path.join(KORZEN, "lang", "pl.json"), "utf8"));

/**
 * Folder atutu w kompendium: podfolder treści (Szkoły Fechtunku) albo rodzaj („Cechy pozytywne”, „Zdolności bojowe”…,
 * nazwy z lang/pl.json). Pliki zostają w content/atuty, bo identyfikator wpisu pochodzi ze ścieżki pliku.
 * @returns {{klucz: string, nazwa: string}}  klucz daje stały identyfikator folderu
 */
export function folderAtutu(rodzaj, podfolder = null, jezyk = JEZYK) {
  if (podfolder) return { klucz: `atuty/${podfolder}`, nazwa: NAZWY_PODFOLDEROW[`atuty/${podfolder}`] ?? podfolder };
  const etykieta = RODZAJE_CECH[rodzaj]?.split(".").reduce((o, k) => o?.[k], jezyk);
  return { klucz: `atuty/rodzaj/${rodzaj}`, nazwa: typeof etykieta === "string" ? etykieta : rodzaj };
}

/**
 * Folder bestii w kompendium: grupa Księgi Bestii z podfolderu content/bestiariusz/<grupa> (GRUPY_BESTII), a dla pliku
 * w katalogu głównym (Wilk) z pola „typBestii”, gdy to nazwa grupy. Pliki zostają tam, gdzie są, bo identyfikator
 * bestii w świecie pochodzi ze ścieżki pliku.
 * @returns {{klucz: string, nazwa: string}|null}  null: bez folderu
 */
export function folderBestii(podfolder, typBestii = "") {
  if (podfolder) return { klucz: `bestiariusz/${podfolder}`, nazwa: GRUPY_BESTII[podfolder] ?? podfolder };
  const grupa = Object.keys(GRUPY_BESTII).find(k => GRUPY_BESTII[k] === typBestii);
  return grupa ? { klucz: `bestiariusz/${grupa}`, nazwa: GRUPY_BESTII[grupa] } : null;
}

/** Folder w kompendium (dokument Folder) o stałym identyfikatorze; `typ`: rodzaj dokumentów kompendium, `nadrzedny`: id folderu wyżej. */
function folderKompendium(klucz, nazwa, typ = "Item", nadrzedny = null) {
  const _id = id(`folder:${klucz}`);
  return { _id, _key: `!folders!${_id}`, name: nazwa, type: typ, sorting: "a", folder: nadrzedny, sort: 0, color: null, flags: {} };
}

/**
 * Pusty atut (pole `warianty`, rules/warianty.mjs) i jego warianty trafiają do podfolderu grupy w folderze rodzaju
 * pustego atutu. Identyfikatory wpisów się nie zmieniają, bo pochodzą ze ścieżki pliku. Błąd, gdy pusty atut ma mniej
 * niż dwa warianty (literówka w `warianty`).
 * @param {object[]} atuty  dokumenty kompendium atutów
 * @param {Map<string, object>} foldery  foldery tego kompendium (uzupełniane)
 * @param {string[]} bledy
 */
export function grupujWarianty(atuty, foldery, bledy) {
  for (const pusty of atuty.filter(d => czyPusty({ system: d.system }))) {
    const przedrostek = pusty.system.warianty.trim();
    const warianty = atuty.filter(d => !czyPusty({ system: d.system }) && czyWariant(d.name, przedrostek));
    if (warianty.length < 2) bledy.push(`atut „${pusty.name}”: „warianty: ${przedrostek}” pasuje do ${warianty.length} atutów, a powinien do co najmniej dwóch`);
    const rodzaj = folderAtutu(pusty.system.rodzaj ?? "pozytywna");
    const nadrzedny = folderKompendium(rodzaj.klucz, rodzaj.nazwa);
    if (!foldery.has(nadrzedny._id)) foldery.set(nadrzedny._id, nadrzedny);
    const f = folderKompendium(`${rodzaj.klucz}/${przedrostek}`, pusty.name, "Item", nadrzedny._id);
    foldery.set(f._id, f);
    for (const d of [pusty, ...warianty]) d.folder = f._id;
  }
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
  for (const osadzone of [d.items, d.pages, d.effects, d.results]) for (const o of osadzone ?? []) dopiszStaty(o);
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
        const d = dokument(wzgledna, rozbierz(fs.readFileSync(plik, "utf8")));
        let f = glowny;
        if (folder.name === "bestiariusz") {
          // Bestie: folder według grupy Księgi Bestii.
          const grupa = folderBestii(podfolder, d.system.bestia?.typ);
          const mapa = (foldery[pakiet] ??= new Map());
          f = grupa && folderKompendium(grupa.klucz, grupa.nazwa, "Actor");
          if (f) { if (mapa.has(f._id)) f = mapa.get(f._id); else mapa.set(f._id, f); }
        } else if (folder.name === "atuty") {
          // Atuty: folder według rodzaju albo podfolderu (Szkoły Fechtunku).
          const { klucz, nazwa } = folderAtutu(d.system.rodzaj, podfolder);
          const mapa = (foldery[pakiet] ??= new Map());
          f = folderKompendium(klucz, nazwa);
          if (mapa.has(f._id)) f = mapa.get(f._id); else mapa.set(f._id, f);
        } else if (podfolder) {
          // Podfolder (np. archetypy/mag) → folder w kompendium nazwany jak archetyp z „_archetyp.md”.
          f = folderKompendium(`${folder.name}/${podfolder}`, nazwaPodfolderu(folder.name, podfolder));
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
  if (dokumenty.atuty) grupujWarianty(dokumenty.atuty, (foldery.atuty ??= new Map()), bledy);
  sprawdzTypy(dokumenty.archetypy ?? [], bledy);
  sprawdzEkwipunek(dokumenty, bledy);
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

/**
 * Ekwipunek plemienia, stanu i atutu trafia na postać po nazwie, więc każda nazwa musi być w treści. Opcja wyboru
 * w plemieniu może być też atutem (darmowy Brawurowy Popis). Tak samo darmowe atuty stanu i atutu, Słowa Mocy z atutu
 * oraz wybór w plemieniu, który atut powtarza (Mieszaniec).
 */
function sprawdzEkwipunek(dokumenty, bledy) {
  const nazwy = new Set(["przedmioty", "bron", "pancerze"].flatMap(p => (dokumenty[p] ?? []).map(d => d.name)));
  const atuty = new Set((dokumenty.atuty ?? []).map(d => d.name));
  const slowa = new Set((dokumenty.arkana ?? []).filter(d => d.type === "slowo").map(d => d.name));
  const wybory = (dokumenty.plemiona ?? []).flatMap(d => d.system.wybory ?? []);
  for (const d of [...(dokumenty.plemiona ?? []), ...(dokumenty.atuty ?? [])]) {
    const { ekwipunek = [], wyborEkwipunku = [], poczatek = {} } = d.system;
    for (const n of [...ekwipunek, ...(poczatek.daje ?? []), ...(poczatek.zabiera ?? [])]) {
      if (!nazwy.has(n)) bledy.push(`„${d.name}”: nie ma przedmiotu, broni ani pancerza o nazwie „${n}”`);
    }
    for (const n of [...(d.system.atuty ?? []), ...(poczatek.atuty ?? []), ...(poczatek.zabieraAtuty ?? [])]) {
      if (!atuty.has(n)) bledy.push(`„${d.name}”: nie ma atutu o nazwie „${n}”`);
    }
    for (const n of poczatek.slowa ?? []) if (!slowa.has(n)) bledy.push(`„${d.name}”: nie ma Słowa Mocy o nazwie „${n}”`);
    if (poczatek.drugiWybor) {
      const wybor = wybory.find(w => w.nazwa === poczatek.drugiWybor);
      if (!wybor) bledy.push(`„${d.name}”: żadne plemię nie ma wyboru „${poczatek.drugiWybor}”`);
      for (const n of poczatek.bezOpcji ?? []) if (wybor && !wybor.opcje.some(o => o.nazwa === n)) bledy.push(`„${d.name}”: wybór „${wybor.nazwa}” nie ma opcji „${n}”`);
    }
    for (const n of wyborEkwipunku.flatMap(w => w.opcje)) {
      if (!nazwy.has(n) && !atuty.has(n)) bledy.push(`„${d.name}”: nie ma przedmiotu, broni, pancerza ani atutu o nazwie „${n}”`);
    }
  }
}

// Uruchomione jako skrypt buduje kompendia; zaimportowane (testy) tylko udostępnia folderAtutu i folderBestii.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(e => { console.error(e); process.exit(1); });
