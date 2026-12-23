/**
 * Magia ze strony zasad (https://talesofeleora.com/postac/) → szkielety plików treści. Czyta stronę z internetu albo
 * zapisany plik HTML i wyciąga wpisy jednej formy magii: nazwę, poziom, grupę i opis słowo w słowo. Efekty (pole
 * „czasowy”) uzupełnia potem człowiek. Istniejących plików NIGDY nie nadpisuje.
 *
 * Formy są w FORMY niżej: każda ma funkcję, która ze strony robi listę wpisów { typ, nazwa, grupa, plik, naglowek,
 * opis }, i katalog docelowy. Na razie jest forma „arkana” (Słowa Mocy i Formuły, content/arkana/<grupa>/); Wiarę,
 * Emanacje i Pieśni dopisuje się jako kolejne pozycje FORMY, bez zmiany reszty narzędzia.
 *
 * Użycie:
 *   npm run magia-ze-strony -- --forma arkana --lista                         lista wpisów, ich plików i błędów
 *   npm run magia-ze-strony -- --forma arkana --grupa slowa-alokacji          szkielety jednej grupy (klucz albo nazwa)
 *   npm run magia-ze-strony -- --forma arkana --nazwy "Uderzenie,Pocisk"      szkielety wybranych wpisów
 * Opcje: --plik <strona.html> (zamiast pobierania), --cel <katalog> (zamiast content/<forma>, np. do próby).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { rozbierz, dokument } from "./pola.mjs";
import { nazwaPliku } from "./import-tresci.mjs";
import { blokNaMarkdown, tekst } from "./atuty-ze-strony.mjs";
import { GRUPY_SLOW, FOLDER_FORMUL, RODZAJE_ZAKLEC } from "../module/config.mjs";
import { parsujBudowe, normalizuj } from "../module/rules/arkana.mjs";

const KORZEN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ADRES = "https://talesofeleora.com/postac/";

const jednaLinia = s => String(s ?? "").replace(/\s+/g, " ").trim();

/** Wszystkie bloki strony po kolei: nagłówki, akapity, listy i cytaty (cytat rozbity na akapity), z miejscem w HTML. */
function bloki(html) {
  return [...html.matchAll(/<(h[1-6]|p|ul|ol|blockquote)\b([^>]*)>([\s\S]*?)<\/\1>/gi)].flatMap(m => {
    const znacznik = m[1].toLowerCase(), klasy = /class="([^"]*)"/i.exec(m[2])?.[1] ?? "";
    // Twarda spacja jak zwykła: inaczej „<strong>Wzmocnienie:&nbsp;</strong>” daje „**Wzmocnienie: **”.
    const html = m[3].replace(/&nbsp;|&#160;|\u00a0/g, " ");
    if (znacznik !== "blockquote") return [{ znacznik, klasy, html, poz: m.index }];
    return [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map(a => ({ znacznik: "p", klasy: "", html: a[1], poz: m.index }));
  });
}
const czyNaglowek = b => /^h\d$/.test(b.znacznik);
const tekstBloku = b => jednaLinia(tekst(b.html));

/* ---------- Arkana ---------- */

/** Nagłówek grupy na stronie (po normalizuj) → klucz GRUPY_SLOW. „Projekcje Wzrostu” to wstęp do Słów Wzrostu. */
const NAGLOWKI_GRUP = {
  ...Object.fromEntries(Object.entries(GRUPY_SLOW).map(([k, g]) => [normalizuj(g.nazwaFolderu), k])),
  "projekcje wzrostu": "slowa-wzrostu"
};
/** Grupy, których słów nie przenosimy (pytanie do autora). */
const POMIJANE_GRUPY = ["inne do usuniecia!"];
/** Grupy słów inkantowanych bez formuły. */
const GRUPY_POZA_FORMULA = ["slowa-rozkazu"];

/** „Rodzaj: Zaklęcie Destrukcji” → „destrukcji”; „Słowo Formy” i „Słowo Żywiołów” nie są rodzajem zaklęcia. */
function rodzajZaklecia(t) {
  const m = /Rodzaj:\s*(Zaklęcie|Słowo)\s+([^\s–-]+)/i.exec(t);
  if (!m) return "";
  const k = normalizuj(m[2]);
  if (/^slowo$/i.test(normalizuj(m[1])) && k !== "wzrostu") return "";
  return RODZAJE_ZAKLEC.includes(k) ? k : "";
}

/** Dane słowa z tekstu „Rodzaj: … Poziom: 3 Trudność: …” (nagłówek h4, h5 pod nim albo pierwszy akapit). */
function daneSlowa(t) {
  const poziom = /Poziom:\s*(\d+)/i.exec(t);
  if (!poziom) return null;
  const trudnosc = /Trudność:\s*([^\n]+)/i.exec(t)?.[1]?.trim() ?? "";
  return {
    poziom: Number(poziom[1]), rodzajZaklecia: rodzajZaklecia(t),
    trudnosc: /^\d+$/.test(trudnosc) ? Number(trudnosc) : 0,
    spor: /sporny/i.test(trudnosc) && /obron/i.test(trudnosc) ? "obrona" : "",
    trudnoscTekst: trudnosc
  };
}

/** Słowo: { typ, nazwa, grupa, plik, naglowek, opis, uwagiWpisu }. */
function noweSlowo(nazwa, grupa, dane) {
  const naglowek = { typ: "slowo", nazwa };
  if (dane.rodzajZaklecia) naglowek.rodzajZaklecia = dane.rodzajZaklecia;
  naglowek.poziom = dane.poziom;
  if (dane.trudnosc && dane.trudnosc !== dane.poziom) naglowek.trudnosc = dane.trudnosc;
  if (dane.spor) naglowek.spor = dane.spor;
  if (GRUPY_POZA_FORMULA.includes(grupa)) naglowek.pozaFormula = true;
  return { typ: "slowo", nazwa, grupa, plik: `${grupa}/${nazwaPliku(nazwa)}.md`, naglowek, opis: [], dane };
}

/** Odchylenie (Na Kogoś, Na Miejsce): opis mówi o znoszeniu zaklęcia i rzucie 1k8. */
const maOdchylenie = opis => /1k8/i.test(opis) && /zniesieni|znosi/i.test(opis);

/**
 * Słowa Mocy z części „Magia Arkanów” (do „Magia Wiary”) i Słowa Intencji bractw z opisów typów Maga
 * („Przemiana (Słowo Intencji)”).
 */
function slowaArkanow(lista, uwagi) {
  const slowa = [];
  const start = lista.findIndex(b => czyNaglowek(b) && /part-title/.test(b.klasy) && /^Magia Arkanów$/i.test(tekstBloku(b)));
  if (start < 0) throw new Error("nie ma na stronie części „Magia Arkanów” (<h3 class=\"part-title\">Magia Arkanów)");
  let koniec = lista.findIndex((b, i) => i > start && czyNaglowek(b) && /part-title/.test(b.klasy) && /^Magia Wiary$/i.test(tekstBloku(b)));
  if (koniec < 0) koniec = lista.length;
  let grupa = null, slowo = null, pomijana = false;
  for (let i = start; i < koniec; i++) {
    const b = lista[i];
    if (czyNaglowek(b)) {
      const t = tekstBloku(b);
      const k = normalizuj(t);
      if (NAGLOWKI_GRUP[k]) { grupa = NAGLOWKI_GRUP[k]; pomijana = false; slowo = null; continue; }
      if (POMIJANE_GRUPY.includes(k)) { pomijana = true; slowo = null; uwagi.push(`pominięta część „${t}” (pytanie do autora)`); continue; }
      // Słowo: nagłówek h4, a jego dane w nim samym („Powietrze Rodzaj: … Poziom: 1”), w h5 pod nim albo w akapicie.
      if (b.znacznik === "h4" && grupa && !pomijana) {
        const [nazwa, ...reszta] = tekst(b.html).split("\n").map(jednaLinia).filter(Boolean);
        // Między nazwą a poziomem bywa akapit „Wymagania: Typ – …” (Dłoń Bryzara, Przez Wodę).
        let dane = daneSlowa(reszta.join("\n"));
        let wymagania = "", j = i + 1;
        for (; !dane && j <= i + 2 && lista[j] && ["h5", "p"].includes(lista[j].znacznik); j++) {
          const t2 = tekst(lista[j].html);
          const w = /^Wymagania:\s*([\s\S]*)$/i.exec(t2);
          if (w) { wymagania = jednaLinia(w[1]); continue; }
          dane = daneSlowa(t2);
          if (!dane) break;
        }
        if (dane) {
          slowo = noweSlowo(nazwa, grupa, dane);
          if (wymagania) slowo.naglowek.wymagania = wymagania;
          slowa.push(slowo);
          i = Math.max(i, j - 1);
          continue;
        }
      }
      // Inny nagłówek (np. „Poziom 1” w Projekcjach Transformacji, „Słowa Konarów”): zamyka słowo.
      slowo = null;
      continue;
    }
    if (!slowo) continue;
    const md = blokNaMarkdown(b);
    if (md) slowo.opis.push(md);
  }
  // Słowa Intencji bractw (opisy typów Maga, przed częścią „Magia Arkanów”).
  for (let i = 0; i < start; i++) {
    const b = lista[i];
    const m = b.znacznik === "h4" && /^(.+?)\s*\(Słowo (Intencji|Projekcji)\)$/i.exec(tekstBloku(b));
    if (!m) continue;
    const nazwa = m[1];
    if (slowa.some(s => normalizuj(s.nazwa) === normalizuj(nazwa))) continue; // Dłoń Bryzara jest też w Projekcjach Formy
    if (/projekcji/i.test(m[2])) { uwagi.push(`„${nazwa}” (Słowo Projekcji z opisu typu) nie ma grupy: dopisz je ręcznie`); continue; }
    const nastepny = lista[i + 1];
    const dane = nastepny ? daneSlowa(tekst(nastepny.html)) : null;
    if (!dane) { uwagi.push(`„${nazwa}”: nie znalazłem poziomu pod nagłówkiem`); continue; }
    const s = noweSlowo(nazwa, "intencje-bractw", dane);
    for (let j = i + 2; j < lista.length && !czyNaglowek(lista[j]); j++) {
      const md = blokNaMarkdown(lista[j]);
      if (md) s.opis.push(md);
    }
    slowa.push(s);
  }
  for (const s of slowa) {
    if (maOdchylenie(s.opis.join("\n"))) s.naglowek.odchylenie = true;
    if (!s.opis.length) uwagi.push(`„${s.nazwa}” (${s.grupa}): nie ma opisu`);
    if (s.dane.trudnoscTekst && !s.dane.trudnosc && !s.dane.spor) uwagi.push(`„${s.nazwa}”: nieznana Trudność „${s.dane.trudnoscTekst}”`);
  }
  return slowa;
}

/** Linia, która wygląda jak budowa formuły („Intencja > Projekcja > Alokacja”) i daje się przeczytać. */
function czyBudowa(t) {
  if (!/[>›]/.test(t) || t.length > 120) return false;
  const { miejsca, bledy } = parsujBudowe(t);
  return miejsca.length >= 2 && !bledy.length;
}

/**
 * Formuły: każda linia z budową na stronie. Nazwa z nagłówka („Poziom 5 – Wolna Formuła”) albo z tekstu nad budową
 * („Formuły Welesa” → „Formuła Welesa”, „Podstawowej Formuły” → „Podstawowa Formuła”); wymagania z typu (nagłówek
 * h2 nad budową) i poziomu („Poziom N – …”).
 */
function formulyArkanow(lista, uwagi) {
  const formuly = [];
  let typ = "", poziom = 0, archetyp = "", naglowek = "", przed = [];
  const nowyNaglowek = t => { naglowek = t; przed = []; };
  for (const b of lista) {
    if (czyNaglowek(b)) {
      const t = tekstBloku(b);
      if (b.znacznik === "h2" && !/part-title/.test(b.klasy)) { typ = t; poziom = 0; }
      if (/part-title/.test(b.klasy) && b.znacznik === "h3") { archetyp = t; typ = ""; poziom = 0; }
      const p = /^Poziom\s+(\d+)\s*[–-]/i.exec(t);
      if (p) poziom = Number(p[1]);
      nowyNaglowek(t);
      continue;
    }
    // Akapit zaczęty pogrubioną nazwą formuły działa jak nagłówek („**Formuła Dziewanny**<br>…”).
    const pogrubione = /^\s*<(strong|b)>([\s\S]*?)<\/\1>/i.exec(b.html);
    if (pogrubione && /^Formuł/i.test(jednaLinia(tekst(pogrubione[2])))) {
      nowyNaglowek(jednaLinia(tekst(pogrubione[2])));
      const reszta = { ...b, html: b.html.slice(pogrubione[0].length) };
      const md = blokNaMarkdown(reszta);
      if (md) przed.push({ t: tekstBloku(reszta), md });
      continue;
    }
    const t = tekstBloku(b);
    if (!czyBudowa(t)) { przed.push({ t, md: blokNaMarkdown(b) }); continue; }
    const tekstPrzed = przed.map(x => x.t).join(" ");
    let nazwa = /Formuł/i.test(naglowek) ? naglowek.replace(/^Poziom\s+\d+\s*[–-]\s*/i, "") : "";
    if (!nazwa && /Podstawow\S*\s+Formuł/i.test(tekstPrzed)) nazwa = "Podstawowa Formuła";
    if (!nazwa) {
      const wszystkie = [...tekstPrzed.matchAll(/Formu[łl]\S*\s+([A-ZŁŚŻŹĆ][a-ząęółśżźćń]+)/g)];
      if (wszystkie.length) nazwa = `Formuła ${wszystkie.at(-1)[1]}`;
    }
    if (!nazwa) { uwagi.push(`budowa „${t}” bez nazwy formuły (nagłówek „${naglowek}”): dopisz ją ręcznie`); continue; }
    const kto = typ ? `Typ – ${typ}${poziom ? `, poziom ${poziom}` : ""}` : archetyp ? `Archetyp – ${archetyp}` : "";
    const h = { typ: "formula", nazwa };
    if (kto) h.wymagania = kto;
    h.budowa = parsujBudowe(t).miejsca.length ? t.split(/\s*([>›])\s*/).filter(x => x && !/^[>›]$/.test(x)).join(" > ") : t;
    if (/przerwać w dowolnym miejscu/i.test(tekstPrzed)) h.przerwanie = true;
    // Wymagania archetypu („Wymagania: Zdolność – …”) nie dotyczą formuły.
    const opis = przed.filter(x => x.md && !/^Wymagania:/i.test(x.t)).map(x => x.md);
    formuly.push({ typ: "formula", nazwa, grupa: FOLDER_FORMUL.folder, plik: `${FOLDER_FORMUL.folder}/${nazwaPliku(nazwa)}.md`, naglowek: h,
      opis, zrodlo: `Postać, ${typ ? `typ ${typ}` : `archetyp ${archetyp}`}` });
    przed = [];
  }
  return formuly;
}

/**
 * Słowa Mocy i Formuły Arkanów w kolejności strony.
 * @param {string} html  cała strona „Postać”
 * @returns {{wpisy: object[], uwagi: string[]}}
 */
export function wyciagnijArkana(html) {
  const uwagi = [];
  const lista = bloki(html);
  const wpisy = [...formulyArkanow(lista, uwagi), ...slowaArkanow(lista, uwagi)];
  const pliki = new Map();
  for (const x of wpisy) {
    if (pliki.has(x.plik)) uwagi.push(`„${x.nazwa}” i „${pliki.get(x.plik)}” dają ten sam plik ${x.plik}`);
    pliki.set(x.plik, x.nazwa);
  }
  return { wpisy, uwagi };
}

/** Formy magii, które narzędzie umie wyciągnąć: funkcja i katalog w content/ (folder kompendium). */
export const FORMY = {
  arkana: { wyciagnij: wyciagnijArkana, katalog: "arkana", zrodlo: "Postać, część „Magia Arkanów”" }
};

/** Treść pliku: nagłówek (z komentarzem, skąd pochodzi) i opis. */
export function plikWpisu(x, forma = "arkana") {
  const { naglowek } = x;
  const dump = yaml.dump(naglowek, { lineWidth: -1, quotingType: "\"", noRefs: true });
  const co = x.typ === "formula" ? "Formuła" : "Słowo Mocy";
  const opis = [...x.opis, `Źródło: ${x.zrodlo ?? FORMY[forma].zrodlo}.`].join("\n\n");
  const co2 = x.typ === "formula" ? "sprawdź budowę, wymagania i opis" : "dopisz efekty w polu „czasowy”";
  return `---\n# ${co} ze strony zasad. Szkielet z narzędzia magia-ze-strony: ${co2}.\n${dump}---\n${opis}\n`;
}

/** Błąd budowania szkieletu albo null. */
export function bladWpisu(x, forma = "arkana") {
  try {
    dokument(`${FORMY[forma].katalog}/${x.plik}`, rozbierz(plikWpisu(x, forma)));
    return null;
  } catch (e) {
    return e.message;
  }
}

/**
 * Pliki i wpisy, które już są w katalogu: ścieżki i pary „folder|nazwa” (ta sama nazwa bywa w dwóch grupach,
 * np. Wygaszenie w Intencjach Destrukcji i w Słowach Formuły).
 */
export function istniejace(katalog) {
  const pliki = new Set(), nazwy = new Set();
  if (!fs.existsSync(katalog)) return { pliki, nazwy };
  for (const w of fs.readdirSync(katalog, { withFileTypes: true, recursive: true })) {
    if (!w.isFile() || !w.name.endsWith(".md")) continue;
    const pelna = path.join(w.parentPath, w.name);
    const wzgledna = path.relative(katalog, pelna).replace(/\\/g, "/");
    pliki.add(wzgledna);
    try { const n = rozbierz(fs.readFileSync(pelna, "utf8")).naglowek?.nazwa; if (n) nazwy.add(`${path.posix.dirname(wzgledna)}|${nazwaPliku(n)}`); } catch { /* zgłosi build-packs */ }
  }
  return { pliki, nazwy };
}

export const jest = (x, { pliki, nazwy }) => pliki.has(x.plik) || nazwy.has(`${x.grupa}|${nazwaPliku(x.nazwa)}`);

/**
 * Zapisuje szkielety wybranych wpisów. Istniejących nie rusza.
 * @returns {{zapisane: string[], pominiete: string[], bledy: string[]}}
 */
export function zapisz(wpisy, katalog, forma = "arkana") {
  const stan = istniejace(katalog);
  const r = { zapisane: [], pominiete: [], bledy: [] };
  for (const x of wpisy) {
    if (jest(x, stan)) { r.pominiete.push(`${x.nazwa}: już jest (${x.plik})`); continue; }
    const cel = path.join(katalog, x.plik);
    fs.mkdirSync(path.dirname(cel), { recursive: true });
    fs.writeFileSync(cel, plikWpisu(x, forma), { flag: "wx" });
    stan.pliki.add(x.plik);
    stan.nazwy.add(`${x.grupa}|${nazwaPliku(x.nazwa)}`);
    r.zapisane.push(x.plik);
    const blad = bladWpisu(x, forma);
    if (blad) r.bledy.push(`${x.plik}: ${blad}`);
  }
  return r;
}

/** Wpisy pasujące do --grupa (klucz folderu albo nazwa grupy) i --nazwy (bez wielkości liter i polskich znaków). */
export function wybierz(wpisy, { grupy = [], nazwy = [] } = {}) {
  const g = new Set(grupy.map(nazwaPliku)), n = new Set(nazwy.map(nazwaPliku));
  const nazwaGrupy = k => GRUPY_SLOW[k]?.nazwaFolderu ?? (k === FOLDER_FORMUL.folder ? FOLDER_FORMUL.nazwaFolderu : k);
  return wpisy.filter(x => (!g.size || g.has(x.grupa) || g.has(nazwaPliku(nazwaGrupy(x.grupa)))) && (!n.size || n.has(nazwaPliku(x.nazwa))));
}

async function main() {
  const arg = process.argv.slice(2);
  const wartosc = nazwa => { const i = arg.indexOf(nazwa); return i < 0 ? null : arg[i + 1] ?? ""; };
  const znane = ["--forma", "--plik", "--cel", "--grupa", "--nazwy", "--lista"];
  const nieznana = arg.find(a => a.startsWith("--") && !znane.includes(a));
  const lista = arg.includes("--lista");
  const forma = wartosc("--forma") ?? "arkana";
  const grupy = (wartosc("--grupa") ?? "").split(",").map(s => s.trim()).filter(Boolean);
  const nazwy = (wartosc("--nazwy") ?? "").split(",").map(s => s.trim()).filter(Boolean);
  if (nieznana || !FORMY[forma] || (!lista && !grupy.length && !nazwy.length)) {
    if (nieznana) console.error(`Nieznana opcja ${nieznana}.`);
    if (!FORMY[forma]) console.error(`Nieznana forma „${forma}”. Narzędzie zna: ${Object.keys(FORMY).join(", ")}.`);
    console.error("Użycie: npm run magia-ze-strony -- [--forma arkana] [--plik strona.html] [--cel katalog] (--lista | --grupa <klucz> | --nazwy \"A,B\")");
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
  const { wpisy, uwagi } = FORMY[forma].wyciagnij(html);
  const katalog = path.resolve(wartosc("--cel") ?? path.join(KORZEN, "content", FORMY[forma].katalog));
  const wybrane = wybierz(wpisy, { grupy, nazwy });
  const brak = nazwy.filter(n => !wybrane.some(x => nazwaPliku(x.nazwa) === nazwaPliku(n)));
  if (brak.length) console.error(`Nie ma na stronie: ${brak.join(", ")}`);
  if (grupy.length && !wybrane.length) console.error(`Nic nie pasuje do grupy ${grupy.join(", ")}. Grupy: ${[...new Set(wpisy.map(x => x.grupa))].join(", ")}`);

  if (lista) {
    const stan = istniejace(katalog);
    const ile = {}, bledy = [];
    for (const x of wybrane) {
      ile[x.grupa] = (ile[x.grupa] ?? 0) + 1;
      const blad = bladWpisu(x, forma);
      if (blad) bledy.push(`${x.nazwa} (${x.plik}): ${blad}`);
      console.log([jest(x, stan) ? "jest" : "nowy", x.grupa, x.nazwa, x.plik, blad ? "BŁĄD" : "ok"].join("\t"));
    }
    console.log(`\nRazem ${wybrane.length}: ${Object.entries(ile).map(([k, v]) => `${k} ${v}`).join(", ")}`);
    if (bledy.length) console.log(`\nSzkielety, których budowanie nie przyjmie (${bledy.length}):\n- ${bledy.join("\n- ")}`);
    if (uwagi.length) console.log(`\nUwagi:\n- ${uwagi.join("\n- ")}`);
    return;
  }
  const r = zapisz(wybrane, katalog, forma);
  if (r.zapisane.length) console.log(`Zapisane (${r.zapisane.length}):\n- ${r.zapisane.join("\n- ")}\n`);
  if (r.pominiete.length) console.log(`Pominięte (${r.pominiete.length}):\n- ${r.pominiete.join("\n- ")}\n`);
  if (r.bledy.length) console.log(`Do poprawy przed budowaniem (${r.bledy.length}):\n- ${r.bledy.join("\n- ")}\n`);
  if (r.zapisane.length) console.log("Uzupełnij efekty (pole „czasowy”) i dopisek „W Foundry: …”, potem uruchom npm run build-packs.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
