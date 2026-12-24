/**
 * Magia ze strony zasad (https://talesofeleora.com/postac/) → szkielety plików treści. Czyta stronę z internetu albo
 * zapisany plik HTML i wyciąga wpisy jednej formy magii: nazwę, poziom, grupę i opis słowo w słowo. Efekty (pole
 * „czasowy”) uzupełnia potem człowiek. Istniejących plików NIGDY nie nadpisuje.
 *
 * Formy są w FORMY niżej: każda ma funkcję, która ze strony robi listę wpisów { typ, nazwa, grupa, plik, naglowek,
 * opis }, i katalog docelowy. Są formy „arkana” (Słowa Mocy i Formuły, content/arkana/<grupa>/), „wiara” (Inwokacje,
 * Wezwania i Litanie, content/wiara/<folder>/), „emanacje” (Emanacje Dzikiej Magii, content/dzika-magia/<emocja>/)
 * „tabele” (tabele Wybuchu Mocy, content/tabele/) i „piesni” (Pieśni Barda, content/dzika-magia/piesni-barda/).
 *
 * Użycie:
 *   npm run magia-ze-strony -- --forma arkana --lista                         lista wpisów, ich plików i błędów
 *   npm run magia-ze-strony -- --forma arkana --grupa slowa-alokacji          szkielety jednej grupy (klucz albo nazwa)
 *   npm run magia-ze-strony -- --forma arkana --nazwy "Uderzenie,Pocisk"      szkielety wybranych wpisów
 *   npm run magia-ze-strony -- --forma wiara --grupa blogoslawienstwa         Wezwania jednego folderu content/wiara/
 *   npm run magia-ze-strony -- --forma emanacje --grupa gniew                  Emanacje jednej emocji
 *   npm run magia-ze-strony -- --forma tabele --lista                          tabele Wybuchu Mocy
 *   npm run magia-ze-strony -- --forma piesni --lista                          Pieśni Barda
 * Opcje: --plik <strona.html> (zamiast pobierania), --cel <katalog> (zamiast content/<forma>, np. do próby).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { rozbierz, dokument } from "./pola.mjs";
import { nazwaPliku } from "./import-tresci.mjs";
import { blokNaMarkdown, tekst } from "./atuty-ze-strony.mjs";
import { GRUPY_SLOW, FOLDER_FORMUL, RODZAJE_ZAKLEC, FOLDERY_WIARY, EMOCJE, EMOCJE_PODSTAWOWE, FOLDER_PIESNI } from "../module/config.mjs";
import { parsujBudowe, normalizuj } from "../module/rules/arkana.mjs";

const KORZEN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ADRES = "https://talesofeleora.com/postac/";

const jednaLinia = s => String(s ?? "").replace(/\s+/g, " ").trim();

/**
 * Wszystkie bloki strony po kolei: nagłówki, akapity, listy i cytaty (cytat rozbity na akapity), z miejscem w HTML.
 * Akapit z cytatu ma `cytat: true`. `naglowkiWCytatach`: nagłówki w cytacie też są blokami (Inwokacja Bojowa leży
 * w cytacie razem z nagłówkiem); Arkana tego nie używają, żeby nie zmienić swoich wpisów.
 */
function bloki(html, { naglowkiWCytatach = false } = {}) {
  return [...html.matchAll(/<(h[1-6]|p|ul|ol|blockquote)\b([^>]*)>([\s\S]*?)<\/\1>/gi)].flatMap(m => {
    const znacznik = m[1].toLowerCase(), klasy = /class="([^"]*)"/i.exec(m[2])?.[1] ?? "";
    // Twarda spacja jak zwykła: inaczej „<strong>Wzmocnienie:&nbsp;</strong>” daje „**Wzmocnienie: **”.
    const html = m[3].replace(/&nbsp;|&#160;|\u00a0/g, " ");
    if (znacznik !== "blockquote") return [{ znacznik, klasy, html, poz: m.index }];
    const wnetrze = naglowkiWCytatach ? /<(h[1-6]|p)\b[^>]*>([\s\S]*?)<\/\1>/gi : /<(p)\b[^>]*>([\s\S]*?)<\/p>/gi;
    return [...html.matchAll(wnetrze)].map(a => ({ znacznik: a[1].toLowerCase(), klasy: "", html: a[2], poz: m.index, cytat: a[1].toLowerCase() === "p" }));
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

/* ---------- Wiara ---------- */

/** Folder content/wiara dla typu i rodzaju (np. modlitwa „przeklenstwo” → „przeklenstwa”). */
const folderWiary = (typ, rodzaj) => Object.entries(FOLDERY_WIARY).find(([, f]) => f.typ === typ && f.rodzaj === rodzaj)[0];
/** Nagłówek części strony (h3 albo h4 z klasą part-title) o tej nazwie. */
const czescStrony = (lista, nazwa, od = 0) => lista.findIndex((b, i) => i >= od && czyNaglowek(b) && /part-title/.test(b.klasy) && normalizuj(tekstBloku(b)) === normalizuj(nazwa));
/** Opis wpisu: bloki od `od` do następnego nagłówka. */
function opisDo(lista, od, warunek = () => true) {
  const opis = [];
  let i = od;
  for (; i < lista.length && !czyNaglowek(lista[i]); i++) {
    if (!warunek(lista[i])) continue;
    const md = blokNaMarkdown(lista[i]);
    if (md) opis.push(md);
  }
  return { opis, koniec: i };
}
/** Poziom i Trudność z „Poziom: 2 Trudność: 2” (Trudność równa Poziomowi zostaje pominięta). */
function poziomModlitwy(t) {
  const poziom = /Poziom:\s*(\d+)/i.exec(t);
  if (!poziom) return null;
  const trudnosc = Number(/Trudność:\s*(\d+)/i.exec(t)?.[1] ?? 0);
  return { poziom: Number(poziom[1]), trudnosc: trudnosc && trudnosc !== Number(poziom[1]) ? trudnosc : 0 };
}
function nowaModlitwa(nazwa, rodzaj, dane, opis, reszta = {}) {
  const naglowek = { typ: "modlitwa", nazwa };
  if (dane.rodzajZaklecia) naglowek.rodzajZaklecia = dane.rodzajZaklecia;
  naglowek.poziom = dane.poziom;
  if (dane.trudnosc) naglowek.trudnosc = dane.trudnosc;
  if (reszta.wymagania) naglowek.wymagania = reszta.wymagania;
  const grupa = folderWiary("modlitwa", rodzaj);
  return { typ: "modlitwa", nazwa, grupa, plik: `${grupa}/${nazwaPliku(nazwa)}.md`, naglowek, opis, ...(reszta.zrodlo ? { zrodlo: reszta.zrodlo } : {}) };
}

/**
 * Inwokacje: „Podstawowa Inwokacja (akcja Inkantacji)” w części „Magia Wiary” i Inwokacje z opisów typów („Szepty
 * (Inwokacja)”, „Inwokacja Obronna”). Nagłówek h4, Poziom i Trudność w nim albo w h5 pod nim. Wymagania z typu (h2
 * nad Inwokacją) i poziomu („Poziom 1 – Inwokacja Obronna”).
 */
function inwokacje(lista, uwagi, koniec) {
  const wynik = [];
  let typ = "", poziom = 0, wiara = false;
  for (let i = 0; i < koniec; i++) {
    const b = lista[i];
    if (!czyNaglowek(b)) continue;
    const t = tekstBloku(b);
    if (/part-title/.test(b.klasy)) { if (b.znacznik === "h3") { typ = ""; poziom = 0; wiara = normalizuj(t) === "magia wiary"; } continue; }
    if (b.znacznik === "h2") { typ = t; poziom = 0; continue; }
    const p = /^Poziom\s+(\d+)\s*[–-]/i.exec(t);
    if (p) { poziom = Number(p[1]); continue; }
    if (b.znacznik !== "h4") continue;
    const [pierwsza, ...reszta] = tekst(b.html).split("\n").map(jednaLinia).filter(Boolean);
    if (!/Inwokacj/i.test(pierwsza)) continue;
    const nazwa = pierwsza.replace(/\s*\((Inwokacja|akcja Inkantacji)\)\s*$/i, "");
    let dane = poziomModlitwy(reszta.join(" ")), j = i + 1;
    if (!dane && lista[j]?.znacznik === "h5") { dane = poziomModlitwy(tekstBloku(lista[j])); j++; }
    if (!dane) { uwagi.push(`Inwokacja „${nazwa}”: nie znalazłem poziomu pod nagłówkiem`); continue; }
    const { opis, koniec: k } = opisDo(lista, j);
    const wymagania = wiara || !typ ? "" : `Typ – ${typ}${poziom ? `, poziom ${poziom}` : ""}`;
    wynik.push(nowaModlitwa(nazwa, "inwokacja", dane, opis, { wymagania, zrodlo: wiara ? "" : `Postać, typ ${typ}` }));
    i = k - 1;
  }
  for (const x of wynik) if (!x.zrodlo) delete x.zrodlo;
  return wynik;
}

/** Wezwania z części „Błogosławieństwa” i „Przekleństwa”: h4 z nazwą, h5 „Rodzaj: Zaklęcie Światła Poziom: 1”, opis. */
function wezwania(lista, uwagi, od, koniec, rodzaj) {
  const wynik = [];
  for (let i = od + 1; i < koniec; i++) {
    const b = lista[i];
    if (b.znacznik !== "h4") continue;
    const nazwa = tekstBloku(b);
    if (!nazwa) continue; // pusty nagłówek na stronie
    const h5 = lista[i + 1]?.znacznik === "h5" ? tekstBloku(lista[i + 1]) : "";
    const dane = poziomModlitwy(h5);
    if (!dane) { uwagi.push(`Wezwanie „${nazwa}”: nie znalazłem poziomu pod nagłówkiem`); continue; }
    dane.rodzajZaklecia = rodzajZaklecia(h5);
    const { opis, koniec: k } = opisDo(lista, i + 2);
    if (!opis.length) uwagi.push(`Wezwanie „${nazwa}”: nie ma opisu`);
    wynik.push(nowaModlitwa(nazwa, rodzaj, dane, opis));
    i = k - 1;
  }
  return wynik;
}

/**
 * Litanie z części „Litanie”: h2 „Poziom N”, h3 „Uświęcenia” albo „Klątwy”, h4 z nazwą, cytat z nazwami Wezwań
 * (każde w osobnej linii) i akapit z Doksologią (opis).
 */
function litanie(lista, uwagi, od, koniec) {
  const wynik = [];
  let poziom = 0, rodzaj = "";
  for (let i = od + 1; i < koniec; i++) {
    const b = lista[i];
    if (!czyNaglowek(b)) continue;
    const t = tekstBloku(b);
    const p = /^Poziom\s+(\d+)$/i.exec(t);
    if (p) { poziom = Number(p[1]); continue; }
    if (b.znacznik === "h3") { rodzaj = /^Uświęceni/i.test(t) ? "uswiecenie" : /^Klątw/i.test(t) ? "klatwa" : ""; continue; }
    if (b.znacznik !== "h4" || !t) continue;
    if (!rodzaj) { uwagi.push(`Litania „${t}”: nie leży pod nagłówkiem Uświęcenia ani Klątwy`); continue; }
    const cytat = [];
    let j = i + 1;
    for (; lista[j]?.cytat; j++) cytat.push(...tekst(lista[j].html).split("\n").map(jednaLinia).filter(Boolean));
    const { opis, koniec: k } = opisDo(lista, j);
    const nazwa = t.replace(/\.$/, "");
    const naglowek = { typ: "litania", nazwa, poziom: poziom || 1, wezwania: cytat };
    if (normalizuj(nazwa) === "litania") uwagi.push(`Litania bez nazwy własnej (Wezwania: ${cytat.join(", ")}): nadaj jej nazwę przed zapisem`);
    if (cytat.length < 3) uwagi.push(`Litania „${t}”: Wezwań jest ${cytat.length}, a powinny być co najmniej 3`);
    if (!opis.length) uwagi.push(`Litania „${t}”: nie ma Doksologii`);
    const grupa = folderWiary("litania", rodzaj);
    wynik.push({ typ: "litania", nazwa, grupa, plik: `${grupa}/${nazwaPliku(nazwa)}.md`, naglowek, opis });
    i = k - 1;
  }
  return wynik;
}

/**
 * Inwokacje, Wezwania (Błogosławieństwa i Przekleństwa) i Litanie w kolejności strony.
 * @param {string} html  cała strona „Postać”
 * @returns {{wpisy: object[], uwagi: string[]}}
 */
export function wyciagnijWiare(html) {
  const uwagi = [];
  const lista = bloki(html, { naglowkiWCytatach: true });
  const start = czescStrony(lista, "Magia Wiary");
  if (start < 0) throw new Error("nie ma na stronie części „Magia Wiary” (<h3 class=\"part-title\">Magia Wiary)");
  const blog = czescStrony(lista, "Błogosławieństwa", start), przekl = czescStrony(lista, "Przekleństwa", start), lit = czescStrony(lista, "Litanie", start);
  let koniec = czescStrony(lista, "Dzika Magia", start);
  if (koniec < 0) koniec = lista.length;
  if (blog < 0 || przekl < 0 || lit < 0) throw new Error("w części „Magia Wiary” brakuje podczęści Błogosławieństwa, Przekleństwa albo Litanie");
  const wpisy = [
    ...inwokacje(lista, uwagi, blog),
    ...wezwania(lista, uwagi, blog, przekl, "blogoslawienstwo"),
    ...wezwania(lista, uwagi, przekl, lit, "przeklenstwo"),
    ...litanie(lista, uwagi, lit, koniec)
  ];
  const pliki = new Map();
  for (const x of wpisy) {
    if (pliki.has(x.plik)) uwagi.push(`„${x.nazwa}” i „${pliki.get(x.plik)}” dają ten sam plik ${x.plik}`);
    pliki.set(x.plik, x.nazwa);
  }
  // Wezwanie z Litanii, którego nie ma wśród Wezwań (literówka na stronie albo brak wpisu).
  const znane = new Set(wpisy.filter(x => x.typ === "modlitwa").map(x => normalizuj(x.nazwa)));
  for (const x of wpisy.filter(w => w.typ === "litania")) {
    const obce = x.naglowek.wezwania.filter(w => !znane.has(normalizuj(w)));
    if (znane.has(normalizuj(x.nazwa))) uwagi.push(`Litania „${x.nazwa}” ma nazwę Wezwania: sprawdź nagłówek na stronie`);
    if (obce.length) uwagi.push(`Litania „${x.nazwa}”: nie ma takich Wezwań: ${obce.join(", ")}`);
  }
  return { wpisy, uwagi };
}

/* ---------- Dzika Magia ---------- */

/** Nazwa emocji ze strony („Wstręt”) → klucz config.EMOCJE. */
const KLUCZ_EMOCJI = Object.fromEntries(Object.entries(EMOCJE).map(([k, e]) => [normalizuj(e.nazwaFolderu), k]));
/** Dopełniacz w wymaganiach („1 Smutku”, „3Radości”) → emocja podstawowa. */
const EMOCJA_WYMAGAN = { gniewu: "gniew", smutku: "smutek", strachu: "strach", radosci: "radosc" };
/** Literówki rodzaju zaklęcia na stronie: poprawiamy i zgłaszamy. */
const POPRAWKI_RODZAJU = { wpywu: "wplywu" };
/** Cyfry rzymskie numerów w tabelach Wybuchu Mocy. */
const RZYMSKIE = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7, VIII: 8, IX: 9, X: 10 };

/** Strona bez stopki: skrypty w stopce mają w tekście akapity „<p>”, które dopisałyby się do ostatniego wpisu. */
const bezStopki = html => html.split(/<footer\b/i)[0];

/**
 * Dane Emanacji z h5 („Rodzaj: Zaklęcie Wpływu<br>Poziom: 1” albo „Poziom: 2<br>Wymagania:<br>1 Smutku<br>1 Gniewu<br>
 * Rodzaj: Zaklęcie Umysłu”). Zwraca też uwagi o literówkach.
 */
function daneEmanacji(t) {
  const poziom = /Poziom:\s*(\d+)/i.exec(t);
  if (!poziom) return null;
  const uwagi = [];
  const r = /Rodzaj:\s*(?:Zaklęcie\s+)?([^\s.<]+)/i.exec(t);
  let rodzaj = r ? normalizuj(r[1]) : "";
  if (POPRAWKI_RODZAJU[rodzaj]) { uwagi.push(`rodzaj „${r[1]}” poprawiony na „${POPRAWKI_RODZAJU[rodzaj]}”`); rodzaj = POPRAWKI_RODZAJU[rodzaj]; }
  if (r && !/Rodzaj:\s*Zaklęcie/i.test(t)) uwagi.push(`rodzaj bez słowa „Zaklęcie” („Rodzaj: ${r[1]}”)`);
  if (rodzaj && !RODZAJE_ZAKLEC.includes(rodzaj)) { uwagi.push(`nieznany rodzaj „${r[1]}”`); rodzaj = ""; }
  if (!r) uwagi.push("brak rodzaju zaklęcia");
  const wymaganaMoc = {};
  for (const m of t.matchAll(/(\d+)\s*(Gniewu|Smutku|Strachu|Radości)/gi)) {
    const k = EMOCJA_WYMAGAN[normalizuj(m[2])];
    wymaganaMoc[k] = (wymaganaMoc[k] ?? 0) + Number(m[1]);
  }
  if (Object.keys(wymaganaMoc).length && !/Wymagania:/i.test(t)) uwagi.push("wymagania bez nagłówka „Wymagania:”");
  return { poziom: Number(poziom[1]), rodzajZaklecia: rodzaj, wymaganaMoc, uwagi };
}

/**
 * Emanacje z części „Emanacje”: sekcja emocji (h4 part-title), część poziomu („Poziom 1 – Spokój”, h2 albo h3), Emanacja
 * (h4 z nazwą, h5 z danymi, opis z „Wzmocnienie:” i „Przesycenie:” albo „Podniesienie:”). Zgłasza: poziom inny niż
 * część, sumę wymagań inną niż poziom, brak wymagań przy emocji złożonej, brak Wzmocnienia albo Przesycenia, literówki.
 * @param {string} html  cała strona „Postać”
 * @returns {{wpisy: object[], uwagi: string[]}}
 */
export function wyciagnijEmanacje(html) {
  const uwagi = [];
  const lista = bloki(bezStopki(html));
  const start = czescStrony(lista, "Emanacje");
  if (start < 0) throw new Error("nie ma na stronie części „Emanacje” (<h3 class=\"part-title\">Emanacje)");
  const wpisy = [];
  let emocja = "", czesc = 0;
  for (let i = start + 1; i < lista.length; i++) {
    const b = lista[i];
    if (!czyNaglowek(b)) continue;
    const t = tekstBloku(b);
    if (/part-title/.test(b.klasy)) {
      if (b.znacznik !== "h4") break; // następna część strony
      emocja = KLUCZ_EMOCJI[normalizuj(t)] ?? "";
      if (!emocja) uwagi.push(`nieznana emocja „${t}”: jej Emanacje pominięte`);
      czesc = 0;
      continue;
    }
    const p = /^Poziom\s+(\d+)\s*[–-]/i.exec(t);
    if (p) { czesc = Number(p[1]); continue; }
    if (b.znacznik !== "h4" || !emocja || !t) continue;
    // Dane w h5 pod nazwą, a w części Emanacji w akapicie („Rodzaj: … Poziom: 1”).
    const pod = lista[i + 1];
    const daneTekst = pod && (pod.znacznik === "h5" || (pod.znacznik === "p" && /^\s*(Rodzaj|Poziom):/i.test(tekst(pod.html)))) ? tekst(pod.html) : "";
    const dane = daneEmanacji(daneTekst);
    if (!dane) { uwagi.push(`Emanacja „${t}” (${emocja}): nie znalazłem poziomu pod nagłówkiem`); continue; }
    const { opis, koniec } = opisDo(lista, i + 2);
    const gdzie = `Emanacja „${t}” (${emocja})`;
    for (const u of dane.uwagi) uwagi.push(`${gdzie}: ${u}`);
    if (czesc && dane.poziom !== czesc) uwagi.push(`${gdzie}: Poziom ${dane.poziom}, a leży w części „Poziom ${czesc}” (plik bierze Poziom z opisu)`);
    const z = EMOCJE[emocja].z;
    const wymaga = Object.keys(dane.wymaganaMoc);
    if (z) {
      const suma = Object.values(dane.wymaganaMoc).reduce((a, v) => a + v, 0);
      if (wymaga.length !== 2 || !z.every(k => wymaga.includes(k))) uwagi.push(`${gdzie}: wymagania nie podają obu emocji (${z.join(", ")})`);
      else if (suma !== dane.poziom) uwagi.push(`${gdzie}: suma wymagań ${suma} (${wymaga.map(k => `${dane.wymaganaMoc[k]} ${k}`).join(", ")}) nie równa się Poziomowi ${dane.poziom}`);
    } else if (wymaga.length) uwagi.push(`${gdzie}: emocja podstawowa ma wymagania, plik je pomija`);
    const caly = opis.join("\n");
    if (!/\*\*Wzmocnienie/i.test(caly)) uwagi.push(`${gdzie}: nie ma „Wzmocnienie:”`);
    if (!/\*\*(Przesycenie|Podniesienie)/i.test(caly)) uwagi.push(`${gdzie}: nie ma „Przesycenie:” ani „Podniesienie:”`);
    const naglowek = { typ: "emanacja", nazwa: t };
    if (dane.rodzajZaklecia) naglowek.rodzajZaklecia = dane.rodzajZaklecia;
    naglowek.poziom = dane.poziom;
    if (z && wymaga.length) naglowek.wymaganaMoc = Object.fromEntries(z.filter(k => dane.wymaganaMoc[k]).map(k => [k, dane.wymaganaMoc[k]]));
    wpisy.push({ typ: "emanacja", nazwa: t, grupa: emocja, plik: `${emocja}/${nazwaPliku(t)}.md`, naglowek, opis });
    i = koniec - 1;
  }
  const pliki = new Map();
  for (const x of wpisy) {
    if (pliki.has(x.plik)) uwagi.push(`„${x.nazwa}” i „${pliki.get(x.plik)}” dają ten sam plik ${x.plik}`);
    pliki.set(x.plik, x.nazwa);
  }
  return { wpisy, uwagi };
}

/**
 * Tabele Wybuchu Mocy z części „Dzika Magia”: h2 „Wybuch Mocy”, h3 z emocją, h4 „I – Wybuch Ognia”, akapity wyniku.
 * Tekst słowo w słowo (z literówkami strony).
 * @param {string} html  cała strona „Postać”
 * @returns {{wpisy: object[], uwagi: string[]}}
 */
export function wyciagnijTabele(html) {
  const uwagi = [];
  const lista = bloki(bezStopki(html));
  const start = lista.findIndex(b => b.znacznik === "h2" && normalizuj(tekstBloku(b)) === "wybuch mocy");
  if (start < 0) throw new Error("nie ma na stronie nagłówka „Wybuch Mocy” (h2)");
  const wpisy = [];
  let tabela = null;
  for (let i = start + 1; i < lista.length; i++) {
    const b = lista[i];
    if (!czyNaglowek(b)) continue;
    const t = tekstBloku(b);
    if (/part-title/.test(b.klasy) || b.znacznik === "h2") break;
    if (b.znacznik === "h3") {
      const emocja = KLUCZ_EMOCJI[normalizuj(t)];
      if (!EMOCJE_PODSTAWOWE.includes(emocja)) { uwagi.push(`tabela „${t}”: to nie emocja podstawowa, pomijam`); tabela = null; continue; }
      tabela = { typ: "tabela", nazwa: `Wybuch Mocy: ${t}`, grupa: emocja, plik: `wybuch-mocy-${nazwaPliku(t)}.md`,
        naglowek: { typ: "tabela", nazwa: `Wybuch Mocy: ${t}`, emocja }, opis: [], wyniki: 0 };
      wpisy.push(tabela);
      continue;
    }
    const m = b.znacznik === "h4" && /^([IVX]+)\s*[–-]\s*(.+)$/.exec(t);
    if (!m || !tabela) continue;
    const numer = RZYMSKIE[m[1]];
    if (numer !== tabela.wyniki + 1) uwagi.push(`${tabela.nazwa}: wynik „${t}” ma numer ${numer}, a oczekiwany ${tabela.wyniki + 1}`);
    tabela.wyniki = numer;
    const { opis, koniec } = opisDo(lista, i + 1);
    if (!opis.length) uwagi.push(`${tabela.nazwa}: wynik „${t}” nie ma opisu`);
    tabela.opis.push(`## ${numer} – ${m[2]}`, ...opis);
    i = koniec - 1;
  }
  for (const x of wpisy) if (x.wyniki !== 6) uwagi.push(`${x.nazwa}: wyników jest ${x.wyniki}, a kość ma 6 ścianek`);
  return { wpisy, uwagi };
}

/** „2 Poziomy Smutku i 2 Poziomy Gniewu” → { smutek: 2, gniew: 2 } (dopełniacz emocji, liczba przed „Poziom”). */
function punktyZTekstu(t) {
  const wynik = {};
  for (const m of String(t).matchAll(/(\d+)\s*Poziom\S*\s+(Gniewu|Smutku|Strachu|Radości)/gi)) {
    const k = EMOCJA_WYMAGAN[normalizuj(m[2])];
    wynik[k] = (wynik[k] ?? 0) + Number(m[1]);
  }
  return wynik;
}

/**
 * Pieśni Barda z opisu typu Bard: h2 „Pieśni Barda” (w cytacie), Pieśń (h4 z nazwą, h5 „Trudność: 2”, akapity). Z akapitu
 * „Poprawna Inkantacja … Skupia 2 Poziomy Radości” bierze `skupia`, z „Wzmocnienie: … pozwala skupić 1 Poziom Gniewu”
 * `zaWzmocnienie`. Zgłasza Pieśń bez Trudności, bez „Skupia”, bez „Wzmocnienie:” i bez opisu historii.
 * @param {string} html  cała strona „Postać”
 * @returns {{wpisy: object[], uwagi: string[]}}
 */
export function wyciagnijPiesni(html) {
  const uwagi = [];
  // Na stronie Pieśni leżą w cytacie razem z nagłówkami.
  const lista = bloki(bezStopki(html), { naglowkiWCytatach: true });
  const start = lista.findIndex(b => b.znacznik === "h2" && normalizuj(tekstBloku(b)) === "piesni barda");
  if (start < 0) throw new Error("nie ma na stronie nagłówka „Pieśni Barda” (h2)");
  const wpisy = [];
  for (let i = start + 1; i < lista.length; i++) {
    const b = lista[i];
    if (!czyNaglowek(b)) continue;
    if (b.znacznik === "h2" || /part-title/.test(b.klasy)) break;
    const nazwa = tekstBloku(b);
    if (b.znacznik !== "h4" || !nazwa) continue;
    const gdzie = `Pieśń „${nazwa}”`;
    const pod = lista[i + 1];
    const t = pod && ["h5", "p"].includes(pod.znacznik) ? tekstBloku(pod) : "";
    const trudnosc = Number(/Trudność:\s*(\d+)/i.exec(t)?.[1] ?? 0);
    if (!trudnosc) uwagi.push(`${gdzie}: nie znalazłem Trudności pod nagłówkiem`);
    const { opis, koniec } = opisDo(lista, trudnosc ? i + 2 : i + 1);
    const caly = opis.join("\n");
    const zdanie = /Skupia([^\n]*)/i.exec(caly)?.[1] ?? "";
    const skupia = punktyZTekstu(zdanie.split(/\ba także\b/i)[0]);
    const wzm = /\*\*Wzmocnienie:?\s*\*\*([^\n]*)/i.exec(caly)?.[1] ?? "";
    const zaWzmocnienie = /skupić/i.test(wzm) ? punktyZTekstu(wzm) : {};
    if (!Object.keys(skupia).length) uwagi.push(`${gdzie}: nie znalazłem, co skupia („Skupia N Poziomy …”)`);
    if (!wzm) uwagi.push(`${gdzie}: nie ma „Wzmocnienie:”`);
    if (!opis.some(o => !/Skupia|\*\*Wzmocnienie/i.test(o))) uwagi.push(`${gdzie}: nie ma opisu (historii Pieśni)`);
    const naglowek = { typ: "piesn", nazwa };
    if (trudnosc) naglowek.trudnosc = trudnosc;
    if (Object.keys(skupia).length) naglowek.skupia = skupia;
    if (Object.keys(zaWzmocnienie).length) naglowek.zaWzmocnienie = zaWzmocnienie;
    wpisy.push({ typ: "piesn", nazwa, grupa: FOLDER_PIESNI.folder, plik: `${FOLDER_PIESNI.folder}/${nazwaPliku(nazwa)}.md`, naglowek, opis });
    i = koniec - 1;
  }
  return { wpisy, uwagi };
}

/** Formy magii, które narzędzie umie wyciągnąć: funkcja i katalog w content/ (folder kompendium). */
export const FORMY = {
  arkana: { wyciagnij: wyciagnijArkana, katalog: "arkana", zrodlo: "Postać, część „Magia Arkanów”" },
  wiara: { wyciagnij: wyciagnijWiare, katalog: "wiara", zrodlo: "Postać, część „Magia Wiary”" },
  emanacje: { wyciagnij: wyciagnijEmanacje, katalog: "dzika-magia", zrodlo: "Postać, część „Emanacje”" },
  tabele: { wyciagnij: wyciagnijTabele, katalog: "tabele", zrodlo: "Postać, część „Dzika Magia”, „Wybuch Mocy”" },
  piesni: { wyciagnij: wyciagnijPiesni, katalog: "dzika-magia", zrodlo: "Postać, typ Bard, „Pieśni Barda”" }
};

/** Treść pliku: nagłówek (z komentarzem, skąd pochodzi) i opis. */
export function plikWpisu(x, forma = "arkana") {
  const { naglowek } = x;
  const dump = yaml.dump(naglowek, { lineWidth: -1, quotingType: "\"", noRefs: true });
  const co = { formula: "Formuła", modlitwa: "Modlitwa", litania: "Litania", emanacja: "Emanacja", piesn: "Pieśń Barda", tabela: "Tabela" }[x.typ] ?? "Słowo Mocy";
  const zrodlo = `Źródło: ${x.zrodlo ?? FORMY[forma].zrodlo}.`;
  // Tabela: tekst po ostatnim wyniku należy do niego, więc źródło idzie na początek (opis tabeli).
  const opis = (x.typ === "tabela" ? [zrodlo, ...x.opis] : [...x.opis, zrodlo]).join("\n\n");
  const co2 = x.typ === "formula" ? "sprawdź budowę, wymagania i opis"
    : x.typ === "litania" ? "sprawdź Wezwania i dopisz efekt Doksologii w polu „czasowy”"
      : x.typ === "tabela" ? "sprawdź numery i tekst wyników" : "dopisz efekty w polu „czasowy”";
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
  const nazwaGrupy = k => GRUPY_SLOW[k]?.nazwaFolderu ?? FOLDERY_WIARY[k]?.nazwaFolderu ?? EMOCJE[k]?.nazwaFolderu
    ?? (k === FOLDER_FORMUL.folder ? FOLDER_FORMUL.nazwaFolderu : k === FOLDER_PIESNI.folder ? FOLDER_PIESNI.nazwaFolderu : k);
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
    console.error("Użycie: npm run magia-ze-strony -- [--forma arkana|wiara|emanacje|tabele|piesni] [--plik strona.html] [--cel katalog] (--lista | --grupa <klucz> | --nazwy \"A,B\")");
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
