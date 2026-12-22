/**
 * Bestie ze strony zasad (https://talesofeleora.com/x-ksiega-bestii-i-ziol/, część „Spis Bestii”) → szkielety plików
 * content/bestiariusz/<grupa>/<bestia>.md. Czyta stronę z internetu albo zapisany plik HTML i wyciąga z każdej bestii
 * blok statystyk, opis, Cechy i Akcje Dodatkowe (opisy słowo w słowo). Istniejących plików NIGDY nie nadpisuje: pomija
 * bestię, gdy jest już plik o tej ścieżce albo plik z tym samym polem „nazwa” (np. Wilk w content/bestiariusz/wilk.md).
 *
 * Użycie:
 *   npm run bestie-ze-strony -- --lista                      lista bestii, ich plików i wynik kontroli „sprawdz”
 *   npm run bestie-ze-strony -- --grupa Gady                 szkielety jednej grupy (nazwa jak na stronie albo w pliku)
 *   npm run bestie-ze-strony -- --nazwy "Hiena,Bazyliszek"   szkielety wybranych bestii
 * Opcje: --plik <strona.html> (zamiast pobierania), --cel <katalog> (zamiast content/bestiariusz, np. do próby).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { parsujKoszt } from "../module/rules/zdolnosci.mjs";
import { rozbierz, dokument } from "./pola.mjs";
import { nazwaPliku } from "./import-tresci.mjs";
import { blokNaMarkdown, tekst } from "./atuty-ze-strony.mjs";

const KORZEN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BESTIARIUSZ = path.join(KORZEN, "content", "bestiariusz");
const ADRES = "https://talesofeleora.com/x-ksiega-bestii-i-ziol/";

/** Bestie, które są już w treści pod inną ścieżką niż <grupa>/<bestia>.md (ścieżka daje identyfikator w świecie). */
export const INNE_SCIEZKI = { "Wilk": "wilk.md" };

/** Ikony szkieletów (używane już w treści). Portret bestii zostaje domyślny, wybiera go partia treści. */
const IKONA_CECHY = "icons/svg/combat.svg";
const IKONA_AKCJI = "icons/creatures/abilities/fangs-teeth-bite.webp";

/** Nazwa w bloku statystyk → pole. */
const POLA_BLOKU = {
  "typ": "typ", "występowanie": "wystepowanie", "siła": "sila", "zręczność": "zrecznosc", "krzepa": "krzepa", "wola": "wola",
  "charyzma": "charyzma", "intelekt": "intelekt", "intuicja": "intuicja", "trudność": "trudnosc", "obrażenia": "obrazenia",
  "atak": "atak", "obrona": "obrona", "pancerz": "pancerz", "odporność": "odpornosc", "ruch": "ruch", "życie": "zycie",
  "akcje": "akcje", "reakcje": "reakcje", "poziom umiejętności": "poziomUmiejetnosci"
};
const ATRYBUTY_BLOKU = ["sila", "zrecznosc", "krzepa", "wola", "charyzma", "intelekt", "intuicja"];
const SPRAWDZANE_BLOKU = ["atak", "obrazenia", "obrona", "pancerz", "odpornosc", "ruch", "zycie", "poziomUmiejetnosci"];

const jednaLinia = s => String(s ?? "").replace(/\s+/g, " ").trim();

/** Bloki części „Spis Bestii”: nagłówki, akapity, listy i cytaty po kolei. */
function bloki(html) {
  const start = html.search(/<h2[^>]*class="part-title"[^>]*>\s*Spis Bestii\s*</i);
  if (start < 0) throw new Error("nie ma na stronie części „Spis Bestii” (<h2 class=\"part-title\">Spis Bestii)");
  const reszta = html.slice(start);
  const koniec = reszta.search(/<nav\b[^>]*class="prevnext"|<\/main>/i);
  const czesc = koniec < 0 ? reszta : reszta.slice(0, koniec);
  return [...czesc.matchAll(/<(h[1-6]|p|ul|ol|blockquote)\b([^>]*)>([\s\S]*?)<\/\1>/gi)]
    .flatMap(m => {
      const znacznik = m[1].toLowerCase(), klasy = /class="([^"]*)"/i.exec(m[2])?.[1] ?? "";
      // Cytat (ramka akcji) rozbity na akapity: jeden cytat bywa kilkoma akcjami (Hiena: Schwytanie i Rozszarpanie).
      if (znacznik !== "blockquote") return [{ znacznik, klasy, html: m[3] }];
      return [...m[3].matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(a => ({ znacznik: "p", klasy: "", html: a[1] }));
    });
}

/**
 * Ramka akcji na początku akapitu (także w cytacie): „<strong>Nazwa</strong> (koszt)<br>opis” albo z nawiasem
 * w pogrubieniu: „<strong>Nazwa (koszt)<br></strong>opis”.
 */
function ramkaAkcji(b) {
  if (b.znacznik !== "p") return null;
  // Nazwa w dwóch pogrubieniach („<strong>Bycza</strong> <strong>Szarża…”).
  const html = b.html.replace(/<\/strong>(\s|&nbsp;|&#160;)*<strong>/gi, " ");
  const poza = /^\s*<(strong|b)>([\s\S]*?)<\/\1>(?:\s|&nbsp;|&#160;)*\(([^)<]+)\)\s*(?:<br\s*\/?>)?([\s\S]*)$/i.exec(html);
  const w = /^\s*<(strong|b)>([^<(]+?)(?:\s|&nbsp;|&#160;)*\(([^)<]+)\)\s*(?:<br\s*\/?>\s*)*<\/\1>\s*(?:<br\s*\/?>)?([\s\S]*)$/i.exec(html);
  const m = poza ?? w;
  if (!m) return null;
  const koszt = jednaLinia(tekst(m[3]));
  if (!parsujKoszt(koszt)) return null;
  const opis = blokNaMarkdown({ znacznik: "p", html: m[4] });
  return { nazwa: jednaLinia(tekst(m[2])), koszt, opis: opis ? [opis] : [] };
}

/** Liczba z bloku: „3” → 3, puste → null, inne → tekst (zgłaszany w uwagach). */
function wartoscBloku(t) {
  const s = jednaLinia(t);
  if (!s || /^[-–—]$/.test(s)) return null;
  return /^-?\d+$/.test(s) ? Number(s) : s;
}

/** „reakcja” → „Reakcja”, „akcja Ataku” → „Akcja Ataku”. */
const wielka = s => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Bestie w kolejności strony.
 * @param {string} html  cała strona albo jej część z <h2 class="part-title">Spis Bestii
 * @returns {{bestie: object[], uwagi: string[]}}  bestia: { nazwa, grupa, blok: {pole: liczba|tekst|null},
 *   opis: string[], cechy: [{nazwa, opis: string[]}], akcje: [{nazwa, koszt, opis: string[]}], plik }
 */
export function wyciagnijBestie(html) {
  const bestie = [], uwagi = [];
  let grupa = null, bestia = null, ostatnia = null;
  const nowa = nazwa => {
    bestia = { nazwa, grupa, blok: {}, opis: [], cechy: [], akcje: [] };
    ostatnia = null;
    bestie.push(bestia);
  };
  for (const b of bloki(html)) {
    const poziom = /^h(\d)$/.exec(b.znacznik)?.[1];
    if (poziom) {
      const t = jednaLinia(tekst(b.html)).replace(/:$/, "");
      if (/part-title/.test(b.klasy)) {
        // Grupa („Gady”); nagłówek części („Spis Bestii”) tylko zamyka poprzednią bestię.
        if (Number(poziom) === 3) grupa = t;
        bestia = null;
        continue;
      }
      if (!t) continue;
      // „Cechy:” i „Akcje Dodatkowe:” (zwykle h3, czasem h4) tylko zamykają poprzednią cechę.
      if (/^(Cechy|Akcje Dodatkowe)$/i.test(t)) { ostatnia = null; continue; }
      if (Number(poziom) === 2) { nowa(t); continue; }
      if (Number(poziom) === 3) { nowa(t); continue; } // bestia pod nagłówkiem h3 (Utopiec)
      if (!bestia) continue;
      // h4 i niższe: cecha.
      ostatnia = { nazwa: t, opis: [] };
      bestia.cechy.push(ostatnia);
      continue;
    }
    if (!bestia) continue;
    if (/statystyki-bestii/.test(b.klasy)) {
      for (const linia of tekst(b.html).split("\n")) {
        const m = /^([^:]+):\s*(.*)$/.exec(linia.trim());
        if (!m) continue;
        const pole = POLA_BLOKU[jednaLinia(m[1]).toLowerCase()];
        if (!pole) { uwagi.push(`„${bestia.nazwa}”: nieznane pole bloku „${m[1]}”`); continue; }
        bestia.blok[pole] = ["typ", "wystepowanie"].includes(pole) ? jednaLinia(m[2]) : wartoscBloku(m[2]);
      }
      continue;
    }
    const ramka = ramkaAkcji(b);
    if (ramka) {
      ostatnia = { nazwa: ramka.nazwa, koszt: ramka.koszt, opis: ramka.opis };
      bestia.akcje.push(ostatnia);
      continue;
    }
    const md = blokNaMarkdown(b);
    if (!md) continue;
    if (ostatnia) {
      // Krótki akapit bez kropki po opisie wygląda na nagłówek cechy, którego strona nie oznaczyła.
      if (ostatnia.opis.length && md.length <= 40 && !/[.!?]$/.test(md)) uwagi.push(`„${bestia.nazwa}”: luźny akapit „${md.slice(0, 40)}” dołączony do „${ostatnia.nazwa}”`);
      ostatnia.opis.push(md);
    }
    else bestia.opis.push(md);
  }
  for (const x of bestie) {
    const slug = nazwaPliku(x.grupa ?? "bez-grupy");
    x.plik = INNE_SCIEZKI[x.nazwa] ?? `${slug}/${nazwaPliku(x.nazwa)}.md`;
    for (const [pole, v] of Object.entries(x.blok)) {
      if (typeof v === "string" && !["typ", "wystepowanie"].includes(pole)) uwagi.push(`„${x.nazwa}”: w bloku „${pole}” stoi „${v}”, a nie liczba`);
    }
    if (!Object.keys(x.blok).length) uwagi.push(`„${x.nazwa}”: nie ma bloku statystyk`);
    for (const c of [...x.cechy, ...x.akcje]) if (!c.opis.length) uwagi.push(`„${x.nazwa}”: „${c.nazwa}” nie ma opisu`);
  }
  const pliki = new Map();
  for (const x of bestie) {
    if (pliki.has(x.plik)) uwagi.push(`„${x.nazwa}” i „${pliki.get(x.plik)}” dają ten sam plik ${x.plik}`);
    pliki.set(x.plik, x.nazwa);
  }
  return { bestie, uwagi };
}

/** Treść pliku content/bestiariusz w formacie content/bestiariusz/wilk.md. */
export function plikBestii(x) {
  const blok = x.blok;
  const liczba = (k, domyslna = 0) => typeof blok[k] === "number" ? blok[k] : domyslna;
  const atrybuty = Object.fromEntries(ATRYBUTY_BLOKU.filter(k => typeof blok[k] === "number").map(k => [k, blok[k]]));
  const sprawdz = Object.fromEntries(SPRAWDZANE_BLOKU.filter(k => typeof blok[k] === "number").map(k => [k, blok[k]]));
  const naglowek = {
    typ: "bestia", nazwa: x.nazwa,
    typBestii: blok.typ || x.grupa || "", wystepowanie: blok.wystepowanie ?? "", trudnosc: liczba("trudnosc"),
    ...(Object.keys(atrybuty).length && { atrybuty }),
    akcje: liczba("akcje", 2), reakcje: liczba("reakcje", 1), pancerz: liczba("pancerz"), odpornosc: liczba("odpornosc"),
    ...(Object.keys(sprawdz).length && { sprawdz })
  };
  const cechy = [
    ...x.cechy.map(c => ({ nazwa: c.nazwa, rodzaj: "bojowa", img: IKONA_CECHY, opis: c.opis.join("\n\n") })),
    ...x.akcje.map(a => ({
      nazwa: a.nazwa, rodzaj: "akcja", kosztAkcji: a.koszt, img: IKONA_AKCJI,
      opis: [`**${wielka(a.koszt)}.** ${a.opis[0] ?? ""}`.trim(), ...a.opis.slice(1)].join("\n\n")
    }))
  ];
  if (cechy.length) naglowek.cechy = cechy;
  const dump = yaml.dump(naglowek, { lineWidth: -1, quotingType: "\"", noRefs: true });
  const opis = [...x.opis, `Źródło: Księga Bestii, sekcja ${x.grupa}.`].join("\n\n");
  return `---\n# Bestia z Księgi Bestii (sekcja ${x.grupa}). Szkielet z narzędzia bestie-ze-strony: dopisz efekty cech.\n${dump}---\n${opis}\n`;
}

/** Błąd budowania (kontrola „sprawdz” i pola) dla szkieletu albo null. */
export function bladBestii(x) {
  try {
    dokument(`bestiariusz/${x.plik}`, rozbierz(plikBestii(x)));
    return null;
  } catch (e) {
    return e.message;
  }
}

/** Pliki i nazwy bestii, które już są w katalogu (z podfolderami). */
export function istniejaceBestie(katalog = BESTIARIUSZ) {
  const pliki = new Set(), nazwy = new Set();
  if (!fs.existsSync(katalog)) return { pliki, nazwy };
  for (const w of fs.readdirSync(katalog, { withFileTypes: true, recursive: true })) {
    if (!w.isFile() || !w.name.endsWith(".md")) continue;
    const pelna = path.join(w.parentPath, w.name);
    pliki.add(path.relative(katalog, pelna).replace(/\\/g, "/"));
    try { const n = rozbierz(fs.readFileSync(pelna, "utf8")).naglowek?.nazwa; if (n) nazwy.add(nazwaPliku(n)); } catch { /* zgłosi build-packs */ }
  }
  return { pliki, nazwy };
}

export const jest = (x, { pliki, nazwy }) => pliki.has(x.plik) || nazwy.has(nazwaPliku(x.nazwa));

/**
 * Zapisuje szkielety wybranych bestii. Istniejących nie rusza.
 * @returns {{zapisane: string[], pominiete: string[], bledy: string[]}}  bledy: zapisane pliki, których budowanie nie przyjmie
 */
export function zapiszBestie(bestie, katalog = BESTIARIUSZ) {
  const stan = istniejaceBestie(katalog);
  const r = { zapisane: [], pominiete: [], bledy: [] };
  for (const x of bestie) {
    if (jest(x, stan)) { r.pominiete.push(`${x.nazwa}: już jest`); continue; }
    const cel = path.join(katalog, x.plik);
    if (fs.existsSync(cel)) { r.pominiete.push(`${x.nazwa}: plik ${x.plik} już jest`); continue; }
    fs.mkdirSync(path.dirname(cel), { recursive: true });
    fs.writeFileSync(cel, plikBestii(x), { flag: "wx" });
    stan.pliki.add(x.plik);
    stan.nazwy.add(nazwaPliku(x.nazwa));
    r.zapisane.push(x.plik);
    const blad = bladBestii(x);
    if (blad) r.bledy.push(`${x.plik}: ${blad}`);
  }
  return r;
}

/** Bestie pasujące do --grupa i --nazwy (bez wielkości liter i polskich znaków). */
export function wybierz(bestie, { grupy = [], nazwy = [] } = {}) {
  const g = new Set(grupy.map(nazwaPliku)), n = new Set(nazwy.map(nazwaPliku));
  return bestie.filter(x => (!g.size || g.has(nazwaPliku(x.grupa ?? ""))) && (!n.size || n.has(nazwaPliku(x.nazwa))));
}

async function main() {
  const arg = process.argv.slice(2);
  const wartosc = nazwa => { const i = arg.indexOf(nazwa); return i < 0 ? null : arg[i + 1] ?? ""; };
  const znane = ["--plik", "--cel", "--grupa", "--nazwy", "--lista"];
  const nieznana = arg.find(a => a.startsWith("--") && !znane.includes(a));
  const lista = arg.includes("--lista");
  const grupy = (wartosc("--grupa") ?? "").split(",").map(s => s.trim()).filter(Boolean);
  const nazwy = (wartosc("--nazwy") ?? "").split(",").map(s => s.trim()).filter(Boolean);
  if (nieznana || (!lista && !grupy.length && !nazwy.length)) {
    if (nieznana) console.error(`Nieznana opcja ${nieznana}.`);
    console.error("Użycie: npm run bestie-ze-strony -- [--plik strona.html] [--cel katalog] (--lista | --grupa <nazwa> | --nazwy \"A,B\")");
    process.exit(1);
  }
  const plik = wartosc("--plik");
  let html;
  try {
    if (plik) html = fs.readFileSync(plik, "utf8");
    else {
      const odp = await fetch(ADRES);
      if (!odp.ok) throw new Error(`serwer odpowiedział ${odp.status}`);
      html = await odp.text();
    }
  } catch (e) {
    console.error(`Nie udało się wczytać ${plik ?? ADRES}: ${e.message}`);
    process.exit(1);
  }
  const { bestie, uwagi } = wyciagnijBestie(html);
  const katalog = path.resolve(wartosc("--cel") ?? BESTIARIUSZ);
  const wybrane = wybierz(bestie, { grupy, nazwy });
  const znaneGrupy = [...new Set(bestie.map(x => x.grupa))];
  const bezGrupy = grupy.filter(g => !znaneGrupy.some(x => nazwaPliku(x) === nazwaPliku(g)));
  if (bezGrupy.length) console.error(`Nie ma na stronie grupy: ${bezGrupy.join(", ")}. Grupy: ${znaneGrupy.join(", ")}`);
  const brak = nazwy.filter(n => !wybrane.some(x => nazwaPliku(x.nazwa) === nazwaPliku(n)));
  if (brak.length) console.error(`Nie ma na stronie: ${brak.join(", ")}`);

  if (lista) {
    const stan = istniejaceBestie(katalog);
    const ile = {}, bledy = [];
    for (const x of wybrane) {
      ile[x.grupa] = (ile[x.grupa] ?? 0) + 1;
      const blad = bladBestii(x);
      if (blad) bledy.push(`${x.nazwa} (${x.plik}): ${blad}`);
      console.log([jest(x, stan) ? "jest" : "nowa", x.grupa, x.nazwa, x.plik, blad ? "BŁĄD" : "ok"].join("\t"));
    }
    console.log(`\nRazem ${wybrane.length}: ${Object.entries(ile).map(([k, v]) => `${k} ${v}`).join(", ")}`);
    if (bledy.length) console.log(`\nSzkielety, których budowanie nie przyjmie (${bledy.length}):\n- ${bledy.join("\n- ")}`);
    if (uwagi.length) console.log(`\nUwagi:\n- ${uwagi.join("\n- ")}`);
    return;
  }
  const r = zapiszBestie(wybrane, katalog);
  if (r.zapisane.length) console.log(`Zapisane (${r.zapisane.length}):\n- ${r.zapisane.join("\n- ")}\n`);
  if (r.pominiete.length) console.log(`Pominięte (${r.pominiete.length}):\n- ${r.pominiete.join("\n- ")}\n`);
  if (r.bledy.length) console.log(`Do poprawy przed budowaniem (${r.bledy.length}):\n- ${r.bledy.join("\n- ")}\n`);
  if (r.zapisane.length) console.log("Uzupełnij efekty cech i dopisek „W Foundry: …”, potem uruchom npm run build-packs.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
