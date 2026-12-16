/**
 * Buduje kompendia z plików treści: content/<pakiet>/*.md → packs/<pakiet>.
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
import { ATRYBUTY, UMIEJETNOSCI, TYPY_OBRAZEN, RODZAJE_BRONI, RODZAJE_CECH, MIEJSCA_PRZEDMIOTU } from "../module/config.mjs";

const KORZEN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TRESC = path.join(KORZEN, "content");
const ZRODLA = path.join(KORZEN, "build", "packs-src");
const PAKIETY = path.join(KORZEN, "packs");

/** Folder w content/ → nazwa pakietu z system.json. */
const PAKIET_FOLDERU = { bron: "bron", pancerze: "pancerze", przedmioty: "przedmioty", cechy: "przedmioty", zasady: "zasady" };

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
    rodzaje: lista(RODZAJE_BRONI), progStanu: liczba, zasieg: tekst, amunicja: liczba, modStaly: liczba,
    reakcje: tekst, cena: tekst, ciezar: liczba, improwizowana: { typ: "tak/nie" }
  },
  pancerz: { obrona: liczba, pancerz: liczba, odpornosc: liczba, ciezar: liczba, cena: tekst },
  tarcza: { zaslona: liczba, parowanie: liczba, ciezar: liczba, cena: tekst },
  przedmiot: { miejsce: wybor(MIEJSCA_PRZEDMIOTU), ilosc: liczba, splendor: liczba, ciezar: liczba, cena: tekst },
  cecha: { rodzaj: wybor(RODZAJE_CECH) },
  dziennik: {}
};

/** Stały identyfikator z nazwy pliku (ten sam przy każdym budowaniu, więc linki do pozycji nie pękają). */
const id = s => crypto.createHash("sha1").update(s).digest("base64").replace(/[^a-zA-Z0-9]/g, "").slice(0, 16);

/** Prosty Markdown → HTML: akapity, **pogrubienie**, *kursywa*, nagłówki #, listy „- ”. HTML przechodzi bez zmian. */
export function markdown(md) {
  const inline = s => s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>");
  return md.trim().split(/\n\s*\n/).filter(Boolean).map(blok => {
    const linie = blok.split("\n");
    if (linie.every(l => /^\s*[-*] /.test(l))) return `<ul>${linie.map(l => `<li>${inline(l.replace(/^\s*[-*] /, ""))}</li>`).join("")}</ul>`;
    const h = /^(#{1,4}) (.*)$/.exec(blok);
    if (h && linie.length === 1) return `<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`;
    if (/^\s*</.test(blok)) return blok;
    return `<p>${inline(linie.join("<br>"))}</p>`;
  }).join("\n");
}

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
    case "tak/nie":
      if (typeof wartosc !== "boolean") throw new Error(`pole „${klucz}” musi mieć wartość true albo false`);
      return wartosc;
    case "wybor":
      if (def.pusty && wartosc === "") return "";
      if (!def.opcje.includes(wartosc)) throw new Error(`pole „${klucz}”: nieznana wartość „${wartosc}”. Dozwolone: ${def.opcje.join(", ")}`);
      return wartosc;
    case "lista": {
      if (!Array.isArray(wartosc)) throw new Error(`pole „${klucz}” musi być listą w nawiasach [ ], np. [kolna, sieczna]`);
      const zle = wartosc.filter(v => !def.opcje.includes(v));
      if (zle.length) throw new Error(`pole „${klucz}”: nieznane wartości ${zle.join(", ")}. Dozwolone: ${def.opcje.join(", ")}`);
      return wartosc;
    }
  }
}

/** Plik treści → dokument Foundry (Item albo JournalEntry). */
function dokument(plik, { naglowek, opis }) {
  const { typ, nazwa, img, ...reszta } = naglowek;
  if (!typ || !(typ in POLA)) throw new Error(`pole „typ” musi być jednym z: ${Object.keys(POLA).join(", ")}`);
  if (!nazwa) throw new Error("brak pola „nazwa”");
  const _id = id(path.relative(TRESC, plik).replace(/\\/g, "/"));
  const html = markdown(opis);

  if (typ === "dziennik") {
    const pid = id(_id + "-strona");
    return {
      _id, _key: `!journal!${_id}`, name: nazwa, pages: [{
        _id: pid, _key: `!journal.pages!${_id}.${pid}`, name: nazwa, type: "text", text: { content: html, format: 1 }
      }]
    };
  }
  const system = { opis: html };
  for (const [k, v] of Object.entries(reszta)) {
    const def = POLA[typ][k];
    if (!def) throw new Error(`nieznane pole „${k}” dla typu „${typ}”. Dozwolone: ${Object.keys(POLA[typ]).join(", ")}`);
    system[def.pole ?? k] = sprawdzPole(k, def, v);
  }
  return { _id, _key: `!items!${_id}`, name: nazwa, type: typ, img: img ?? "icons/svg/item-bag.svg", system };
}

async function main() {
  const bledy = [];
  const dokumenty = {};
  for (const folder of fs.readdirSync(TRESC, { withFileTypes: true }).filter(d => d.isDirectory())) {
    const pakiet = PAKIET_FOLDERU[folder.name];
    if (!pakiet) { bledy.push(`content/${folder.name}: nieznany folder. Dozwolone: ${Object.keys(PAKIET_FOLDERU).join(", ")}`); continue; }
    for (const nazwa of fs.readdirSync(path.join(TRESC, folder.name)).filter(f => f.endsWith(".md"))) {
      const plik = path.join(TRESC, folder.name, nazwa);
      try {
        (dokumenty[pakiet] ??= []).push(dokument(plik, wczytaj(plik)));
      } catch (e) {
        bledy.push(`content/${folder.name}/${nazwa}: ${e.message}`);
      }
    }
  }
  if (bledy.length) {
    console.error(`Znaleziono błędy (${bledy.length}), kompendia NIE zostały zbudowane:\n- ${bledy.join("\n- ")}`);
    process.exit(1);
  }

  fs.rmSync(ZRODLA, { recursive: true, force: true });
  for (const [pakiet, lista] of Object.entries(dokumenty)) {
    const dir = path.join(ZRODLA, pakiet);
    fs.mkdirSync(dir, { recursive: true });
    for (const d of lista) fs.writeFileSync(path.join(dir, `${d._id}.json`), JSON.stringify(d, null, 2));
    fs.rmSync(path.join(PAKIETY, pakiet), { recursive: true, force: true });
    await compilePack(dir, path.join(PAKIETY, pakiet), { log: false });
    console.log(`${pakiet}: ${lista.length} pozycji`);
  }
}

main().catch(e => { console.error(e); process.exit(1); });
