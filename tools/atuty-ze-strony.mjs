/**
 * Atuty ze strony zasad (https://talesofeleora.com/postac/, część „Atuty”) → szkielety plików content/atuty/*.md.
 * Czyta stronę z internetu albo zapisany plik HTML, wyciąga atuty (nazwa, kategoria, koszt, wymagania, opis)
 * i zamienia opis na Markdown. Atut z wariantami (Tatuaż Mazari, Kalectwo…) rozbija na osobne atuty
 * „Atut: Wariant”. Istniejących plików NIGDY nie nadpisuje: pomija atut, gdy jest już plik o tej nazwie
 * albo plik z tym samym polem „nazwa”.
 *
 * Użycie:
 *   npm run atuty-ze-strony -- --lista                         lista wszystkich atutów i ich plików
 *   npm run atuty-ze-strony -- --kategoria negatywna           szkielety jednej kategorii
 *   npm run atuty-ze-strony -- --nazwy "Bum,Tatuaż Mazari"     szkielety wybranych atutów (nazwa atutu z wariantami
 *                                                              wybiera wszystkie jego warianty)
 * Opcje: --plik <strona.html> (zamiast pobierania), --cel <katalog> (zamiast content/atuty, np. do próby).
 * Kategorie: pozytywna, plemienna, negatywna, uzytkowa, bojowa, magiczna, szkoly.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import yaml from "js-yaml";
import { RODZAJE_CECH } from "../module/config.mjs";
import { rozbierz } from "./pola.mjs";
import { nazwaPliku } from "./import-tresci.mjs";

const KORZEN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ATUTY = path.join(KORZEN, "content", "atuty");
const ADRES = "https://talesofeleora.com/postac/";
/** Podfolder content/atuty dla Szkół Fechtunku i ich technik. */
export const FOLDER_SZKOL = "szkoly-fechtunku";

/** Nagłówek kategorii na stronie → rodzaj atutu (RODZAJE_CECH). „szkoly” to Szkoły Fechtunku. */
const KATEGORIE = {
  "pozytywne": "pozytywna", "cechy plemienne": "plemienna", "negatywne": "negatywna",
  "zdolności ogólne": "uzytkowa", "zdolności bojowe": "bojowa", "zdolności magiczne": "magiczna", "szkoły fechtunku": "szkoly"
};
/** Ikony szkieletów według rodzaju (ikony z Foundry). */
const IKONY = {
  pozytywna: "icons/svg/upgrade.svg", plemienna: "icons/svg/village.svg", negatywna: "icons/svg/downgrade.svg",
  uzytkowa: "icons/svg/book.svg", bojowa: "icons/svg/combat.svg", magiczna: "icons/svg/daze.svg"
};
/** Atuty, które są już w content/atuty pod inną nazwą niż ta, którą da narzędzie. */
export const INNE_NAZWY = { "Tatuaż Mazari: Skorpion": "Tatuaż Skorpiona" };

const ENCJE = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };
const encje = s => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (calosc, e) => {
  if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
  return ENCJE[e.toLowerCase()] ?? calosc;
}).replace(/\u00a0/g, " ");
/** Sam tekst znacznika: <br> → nowa linia, bez znaczników, encje zamienione. */
export const tekst = html => encje(html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")).replace(/[ \t]+/g, " ")
  .split("\n").map(l => l.trim()).join("\n").trim();
const jednaLinia = s => s.replace(/\s+/g, " ").trim();

/** Pogrubienie: odstępy i <br> z brzegów wychodzą poza „**”, <br> w środku dzieli je na linie. */
function pogrubienie(_, wnetrze) {
  const przod = /^(\s|<br\s*\/?>)*/i.exec(wnetrze)[0], tyl = /(\s|<br\s*\/?>)*$/i.exec(wnetrze)[0];
  const srodek = wnetrze.slice(przod.length, wnetrze.length - tyl.length);
  const brzeg = b => /<br/i.test(b) ? "<br>" : b ? " " : "";
  const linie = srodek.split(/<br\s*\/?>/i).map(l => l.trim()).filter(Boolean).map(l => `**${l}**`);
  return brzeg(przod) + linie.join("<br>") + brzeg(tyl);
}

/** HTML z akapitu → tekst Markdown (pogrubienie, kursywa, nowe linie). */
function wiersze(html) {
  const md = html
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (c, _z, w) => pogrubienie(c, w))
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, _z, w) => w.trim() ? `*${w.trim()}*` : "")
    .replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "");
  return encje(md).replace(/\*\*\*\*/g, "").replace(/[ \t]+/g, " ").split("\n").map(l => l.trim()).filter(Boolean)
    // Linia wyglądająca jak lista, cytat albo nagłówek Markdown zostaje zwykłym tekstem.
    .map(l => l.replace(/^([-*+>#]) /, "\\$1 "));
}

/** Blok HTML (akapit, lista, cytat) → Markdown. Pusty blok → "". */
export function blokNaMarkdown({ znacznik, html }) {
  if (znacznik === "ul" || znacznik === "ol") {
    return [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map(m => wiersze(m[1]).join(" ")).filter(Boolean).map(l => `- ${l}`).join("\n");
  }
  if (znacznik === "blockquote") {
    const linie = [...html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].flatMap(m => wiersze(m[1]));
    return linie.map(l => `> ${l.replace(/^\\([->#*+]) /, "$1 ")}`).join("\n");
  }
  return wiersze(html).join("\n");
}

/** Bloki części „Atuty”: nagłówki, akapity, listy i cytaty po kolei. */
function bloki(html) {
  const start = html.search(/<h2[^>]*class="part-title"[^>]*>\s*Atuty\s*</i);
  if (start < 0) throw new Error("nie ma na stronie części „Atuty” (<h2 class=\"part-title\">Atuty)");
  const koniec = html.slice(start).search(/<h1\b[^>]*>\s*Bractwa Magiczne/i);
  const czesc = html.slice(start, koniec < 0 ? undefined : start + koniec);
  return [...czesc.matchAll(/<(h[1-6]|p|ul|ol|blockquote)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map(m => ({ znacznik: m[1].toLowerCase(), html: m[2].replace(/<h[1-6]\b[^>]*>\s*<\/h[1-6]>/gi, "") }));
}

/** Nazwa z nagłówka: bez kropki na końcu (wielokropek zostaje). */
const nazwaZNaglowka = html => jednaLinia(tekst(html)).replace(/(?<!\.)\.$/, "");

/**
 * Atuty w kolejności strony, przed rozbiciem na warianty.
 * @returns {{nazwa: string, kategoria: string, szkola?: string, bloki: object[]}[]}
 */
function surowe(html) {
  const wynik = [];
  let kategoria = null, szkola = null, biezacy = null;
  for (const b of bloki(html)) {
    const naglowek = /^h(\d)$/.exec(b.znacznik)?.[1];
    if (naglowek && Number(naglowek) <= 3) {
      const t = nazwaZNaglowka(b.html);
      const k = KATEGORIE[t.toLowerCase()];
      if (k) { kategoria = k; szkola = null; biezacy = null; continue; }
      if (kategoria === "szkoly" && /^Szkoła\s/i.test(t)) {
        szkola = t;
        biezacy = { nazwa: t, kategoria, szkola, bloki: [] };
        wynik.push(biezacy);
        continue;
      }
      biezacy = null; // nagłówek części („Cechy”, „Zdolności”) albo coś nieznanego: tekst pod nim nie należy do atutu
      continue;
    }
    if (b.znacznik === "h4") {
      const t = nazwaZNaglowka(b.html);
      if (!t) continue;
      // Nagłówek w całości pogrubiony to grupa wewnątrz atutu (reakcje Sprawności Bojowej).
      if (biezacy && /^\s*<strong>[\s\S]*<\/strong>\s*$/i.test(b.html)) { biezacy.bloki.push({ grupa: t }); continue; }
      if (!kategoria) { biezacy = null; continue; }
      biezacy = { nazwa: t, kategoria, ...(szkola ? { szkola } : {}), bloki: [] };
      wynik.push(biezacy);
      continue;
    }
    if (!biezacy) continue;
    if (naglowek) { biezacy.bloki.push({ grupa: nazwaZNaglowka(b.html) }); continue; }
    biezacy.bloki.push(b);
  }
  return wynik;
}

/** Koszt, bonus i wymagania wyjęte z bloków atutu; reszta zostaje opisem. */
function pola(bloki) {
  let koszt = null, bonus = null, wymagania = null;
  const reszta = [];
  for (const b of bloki) {
    if (b.znacznik === "ul") {
      const zostaja = [];
      for (const [li, wnetrze] of b.html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)) {
        const t = jednaLinia(tekst(wnetrze));
        const m = /^(Koszt|Bonus)\s*:\s*(.*)$/i.exec(t);
        if (!m) { if (t) zostaja.push(li); continue; }
        const liczby = [...m[2].matchAll(/\d+/g)].map(Number);
        if (m[1].toLowerCase() === "bonus") bonus = m[2].trim();
        if (liczby.length) koszt = Math.max(...liczby);
      }
      if (zostaja.length) reszta.push({ ...b, html: zostaja.join("\n") });
      continue;
    }
    if (b.znacznik === "p") {
      const t = tekst(b.html);
      const k = /^Koszt\s*:\s*(\d+)\D*$/i.exec(jednaLinia(t));
      if (k) { koszt = Number(k[1]); continue; } // „Koszt: 10” bywa zwykłym akapitem zamiast listy
      if (/^Wymagania\s*:/i.test(t)) {
        wymagania = t.replace(/^Wymagania\s*:\s*/i, "").split("\n").map(l => l.replace(/[.\s]+$/, "").trim()).filter(Boolean).join("; ") || null;
        continue;
      }
    }
    reszta.push(b);
  }
  return { koszt, bonus, wymagania, bloki: reszta };
}

/**
 * Akapit, który zaczyna wariant: „**Nazwa**” sam w akapicie, „**Nazwa**<br>opis” albo „**Nazwa** – opis”.
 * @returns {{nazwa: string, cialo: object|null}|null}  cialo: akapit z opisem wariantu (ten sam akapit, gdy nazwa
 *   jest w jednym zdaniu z opisem; sam opis, gdy nazwa stoi osobno)
 */
function wariant(b, luzno = false) {
  if (b.znacznik !== "p") return null;
  const m = /^\s*<strong>([\s\S]*?)<\/strong>([\s\S]*)$/i.exec(b.html);
  if (!m) return null;
  const nazwa = jednaLinia(tekst(m[1]));
  if (!nazwa || nazwa.length > 50 || /[:.]$/.test(nazwa) || /^Wymagania/i.test(nazwa)) return null;
  const poBr = /<br\s*\/?>\s*$/i.test(m[1]) || /^\s*(<br\s*\/?>\s*)+/i.test(m[2]);
  const reszta = m[2].replace(/^\s*(<br\s*\/?>\s*)+/i, "");
  if (!tekst(reszta)) return { nazwa, cialo: null };
  if (poBr) return { nazwa, cialo: { znacznik: "p", html: reszta } };
  // Bez myślnika („**Lęk przed typem Bestii** Boisz się…”) tylko w atucie, który już ma inne warianty.
  if (luzno || /^\s*(–|-|—|&#8211;|&#8212;|&ndash;|&mdash;)/.test(m[2])) return { nazwa, cialo: b };
  return null;
}

/** Poziom wariantu z nazwy grupy: „Poziom 3”, „Mutacje II Poziomu”. */
function poziomGrupy(grupa) {
  const arabski = /Poziom\s+(\d+)/i.exec(grupa ?? "");
  if (arabski) return Number(arabski[1]);
  const rzymski = /\b(I{1,3}|IV|V)\s+Poziomu/i.exec(grupa ?? "");
  return rzymski ? { I: 1, II: 2, III: 3, IV: 4, V: 5 }[rzymski[1].toUpperCase()] : null;
}

const markdown = bloki => bloki.map(b => b.grupa ? `**${b.grupa}**` : blokNaMarkdown(b)).filter(Boolean).join("\n\n");

/** Nazwa wariantu: „Atut: Wariant”, chyba że wariant już zaczyna się od nazwy atutu („Stado Hyżar”). */
function nazwaWariantu(atut, w) {
  const pierwsze = atut.split(" ")[0].toLowerCase();
  return w.toLowerCase().startsWith(pierwsze + " ") ? w : `${atut}: ${w}`;
}

/**
 * Początek nazw wariantów dla pustego atutu (pole `warianty`, rules/warianty.mjs): nazwa atutu, gdy wszystkie warianty
 * to „Atut: Wariant”, a inaczej wspólne słowa z początku nazw („Lęk przed”, „Stado”).
 */
export function przedrostekWariantow(atut, nazwy) {
  if (nazwy.every(n => n.startsWith(`${atut}:`))) return atut;
  const slowa = nazwy.map(n => n.split(/\s+/));
  const wspolne = [];
  for (let i = 0; slowa.every(s => s.length > i + 1 && s[i] === slowa[0][i]); i++) {
    wspolne.push(slowa[0][i].replace(/:$/, ""));
    if (slowa[0][i].endsWith(":")) break;
  }
  return wspolne.join(" ") || atut;
}

/**
 * Atuty ze strony, z wariantami rozbitymi na osobne atuty.
 * @param {string} html  cała strona (albo jej część z <h2 class="part-title">Atuty)
 * @returns {{atuty: object[], uwagi: string[]}}  atut: { nazwa, kategoria, rodzaj, koszt, bonus, wymagania, opis,
 *   wariantZ?, szkola?, warianty?, plik } (plik względem content/atuty); `warianty`: pusty atut grupy, który pyta o wariant
 */
export function wyciagnijAtuty(html) {
  const atuty = [], uwagi = [];
  const lista = surowe(html);
  const kosztSzkoly = pola(lista.find(a => a.nazwa === "Szkoła Fechtunku")?.bloki ?? []).koszt;
  for (const a of lista) {
    const p = pola(a.bloki);
    const szkolaSama = a.kategoria === "szkoly" && a.nazwa === a.szkola;
    const rodzaj = a.kategoria === "szkoly" ? (szkolaSama ? "pozytywna" : "bojowa") : a.kategoria;
    const koszt = p.koszt ?? (szkolaSama ? kosztSzkoly : null);
    let wymagania = p.wymagania;
    if (a.kategoria === "szkoly" && !szkolaSama) wymagania = [a.szkola, wymagania].filter(Boolean).join("; ");
    const baza = { kategoria: a.kategoria, rodzaj, koszt, bonus: p.bonus, wymagania, ...(a.szkola ? { szkola: a.szkola } : {}) };

    // Warianty: co najmniej dwa akapity zaczynające się nazwą wariantu.
    if (p.bloki.map(b => wariant(b)).filter(Boolean).length < 2) {
      atuty.push({ nazwa: a.nazwa, ...baza, opis: opisAtutu(p.bonus, markdown(p.bloki)) });
      continue;
    }
    const znaczniki = p.bloki.map(b => wariant(b, true));
    const wstep = [], warianty = [];
    let grupa = null;
    p.bloki.forEach((b, i) => {
      if (b.grupa) { grupa = b.grupa; return; }
      const w = znaczniki[i];
      if (w) {
        // Sama nazwa bez opisu, po której od razu idzie następny wariant, to grupa („Zamach” w Sprawności Bojowej).
        const nastepny = p.bloki[i + 1];
        if (!w.cialo && (!nastepny || nastepny.grupa || znaczniki[i + 1])) { grupa = w.nazwa; return; }
        // Nazwa wariantu zostaje w opisie pogrubiona, jak na stronie.
        const bloki = w.cialo === b ? [b] : [{ grupa: w.nazwa }, ...(w.cialo ? [w.cialo] : [])];
        warianty.push({ nazwa: w.nazwa, grupa, bloki });
        return;
      }
      if (warianty.length) warianty.at(-1).bloki.push(b); else wstep.push(b);
    });
    uwagi.push(`„${a.nazwa}”: ${warianty.length} wariantów jako osobne atuty i pusty atut, który pyta o wariant`);
    const nazwy = warianty.map(w => nazwaWariantu(a.nazwa, w.nazwa));
    atuty.push({
      nazwa: a.nazwa, ...baza, koszt: 0, warianty: przedrostekWariantow(a.nazwa, nazwy),
      opis: [markdown(wstep), "*W Foundry: po dodaniu do postaci okno pyta o wariant.*"].filter(Boolean).join("\n\n")
    });
    for (const w of warianty) {
      const poziom = poziomGrupy(w.grupa);
      // Kalectwo i mutacje: 10 PD (albo bonus atutu) za każdy poziom wariantu.
      const kosztW = poziom && a.kategoria === "negatywna" ? (p.koszt ?? 10) * poziom : koszt;
      const opis = [markdown(wstep), w.grupa ? `**${w.grupa}**` : "", markdown(w.bloki)].filter(Boolean).join("\n\n");
      atuty.push({
        nazwa: nazwaWariantu(a.nazwa, w.nazwa), ...baza, koszt: kosztW, wariantZ: a.nazwa,
        opis: opisAtutu(poziom ? null : p.bonus, opis)
      });
    }
  }
  for (const a of atuty) {
    a.plik = a.kategoria === "szkoly" ? `${FOLDER_SZKOL}/${nazwaPliku(a.nazwa)}.md` : `${nazwaPliku(a.nazwa)}.md`;
    if (a.koszt === null) uwagi.push(`„${a.nazwa}”: strona nie podaje kosztu`);
  }
  const pliki = new Map();
  for (const a of atuty) {
    if (pliki.has(a.plik)) uwagi.push(`„${a.nazwa}” i „${pliki.get(a.plik)}” dają ten sam plik ${a.plik}`);
    pliki.set(a.plik, a.nazwa);
  }
  return { atuty, uwagi };
}

/** Bonus z zastrzeżeniem („+10 dla Mieszczan / +20 dla Szlachty”) zostaje w opisie, jak w bekart.md. */
function opisAtutu(bonus, opis) {
  return bonus && !/^\+?\d+$/.test(bonus.trim()) ? `Bonus: ${bonus}\n\n${opis}`.trim() : opis;
}

/** Treść pliku content/atuty w formacie pozostałych plików. */
export function plikAtutu(a) {
  const pole = (k, v) => `${k}: ${yaml.dump(v, { lineWidth: -1, quotingType: "\"" }).trim()}`;
  const naglowek = [
    "typ: cecha", pole("nazwa", a.nazwa), `img: ${IKONY[a.rodzaj] ?? "icons/svg/item-bag.svg"}`, `rodzaj: ${a.rodzaj}`,
    ...(a.koszt !== null && a.koszt !== undefined ? [`koszt: ${a.koszt}`] : []),
    ...(a.wymagania ? [pole("wymagania", a.wymagania)] : []),
    ...(a.warianty ? [pole("warianty", a.warianty)] : [])
  ];
  return `---\n${naglowek.join("\n")}\n---\n${a.opis.trim()}\n`;
}

/** Pliki i nazwy atutów, które już są w katalogu (z podfolderami). */
export function istniejaceAtuty(katalog = ATUTY) {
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

/** Czy atut już jest (ten sam plik, ta sama nazwa albo nazwa z INNE_NAZWY). */
export function jest(a, { pliki, nazwy }) {
  return pliki.has(a.plik) || nazwy.has(nazwaPliku(a.nazwa)) || (INNE_NAZWY[a.nazwa] && nazwy.has(nazwaPliku(INNE_NAZWY[a.nazwa])));
}

/**
 * Zapisuje szkielety wybranych atutów. Istniejących nie rusza.
 * @returns {{zapisane: string[], pominiete: string[]}}
 */
export function zapiszAtuty(atuty, katalog = ATUTY) {
  const stan = istniejaceAtuty(katalog);
  const r = { zapisane: [], pominiete: [] };
  for (const a of atuty) {
    if (!RODZAJE_CECH[a.rodzaj]) { r.pominiete.push(`${a.nazwa}: rodzaju „${a.rodzaj}” nie ma jeszcze w systemie`); continue; }
    if (jest(a, stan)) { r.pominiete.push(`${a.nazwa}: już jest`); continue; }
    const cel = path.join(katalog, a.plik);
    if (fs.existsSync(cel)) { r.pominiete.push(`${a.nazwa}: plik ${a.plik} już jest`); continue; }
    fs.mkdirSync(path.dirname(cel), { recursive: true });
    fs.writeFileSync(cel, plikAtutu(a), { flag: "wx" });
    stan.pliki.add(a.plik);
    stan.nazwy.add(nazwaPliku(a.nazwa));
    r.zapisane.push(a.plik);
  }
  return r;
}

const porownaj = s => nazwaPliku(s);
/** Atuty pasujące do --kategoria i --nazwy (nazwa atutu z wariantami wybiera wszystkie warianty). */
export function wybierz(atuty, { kategorie = [], nazwy = [] } = {}) {
  const k = new Set(kategorie), n = new Set(nazwy.map(porownaj));
  return atuty.filter(a => (!k.size || k.has(a.kategoria) || k.has(a.rodzaj) && a.kategoria !== "szkoly")
    && (!n.size || n.has(porownaj(a.nazwa)) || (a.wariantZ && n.has(porownaj(a.wariantZ))) || (a.szkola && n.has(porownaj(a.szkola)))));
}

async function main() {
  const arg = process.argv.slice(2);
  const wartosc = nazwa => { const i = arg.indexOf(nazwa); return i < 0 ? null : arg[i + 1] ?? ""; };
  const znane = ["--plik", "--cel", "--kategoria", "--nazwy", "--lista"];
  const nieznana = arg.find(a => a.startsWith("--") && !znane.includes(a));
  const lista = arg.includes("--lista");
  const kategorie = (wartosc("--kategoria") ?? "").split(",").map(s => s.trim()).filter(Boolean);
  const nazwy = (wartosc("--nazwy") ?? "").split(",").map(s => s.trim()).filter(Boolean);
  const zle = kategorie.filter(k => !Object.values(KATEGORIE).includes(k));
  if (nieznana || zle.length || (!lista && !kategorie.length && !nazwy.length)) {
    if (nieznana) console.error(`Nieznana opcja ${nieznana}.`);
    if (zle.length) console.error(`Nieznana kategoria: ${zle.join(", ")}. Kategorie: ${Object.values(KATEGORIE).join(", ")}.`);
    console.error("Użycie: npm run atuty-ze-strony -- [--plik strona.html] [--cel katalog] (--lista | --kategoria <k> | --nazwy \"A,B\")");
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
  const { atuty, uwagi } = wyciagnijAtuty(html);
  const katalog = path.resolve(wartosc("--cel") ?? ATUTY);
  const wybrane = wybierz(atuty, { kategorie, nazwy });
  const brak = nazwy.filter(n => !wybrane.some(a => [a.nazwa, a.wariantZ, a.szkola].some(x => x && porownaj(x) === porownaj(n))));
  if (brak.length) console.error(`Nie ma na stronie: ${brak.join(", ")}`);

  if (lista) {
    const stan = istniejaceAtuty(katalog);
    const ile = {};
    for (const a of wybrane) {
      ile[a.kategoria] = (ile[a.kategoria] ?? 0) + 1;
      console.log([jest(a, stan) ? "jest" : "nowy", a.kategoria, a.nazwa, a.koszt ?? "-", a.plik].join("\t"));
    }
    console.log(`\nRazem ${wybrane.length}: ${Object.entries(ile).map(([k, v]) => `${k} ${v}`).join(", ")}`);
    if (uwagi.length) console.log(`\nUwagi:\n- ${uwagi.join("\n- ")}`);
    return;
  }
  const r = zapiszAtuty(wybrane, katalog);
  if (r.zapisane.length) console.log(`Zapisane (${r.zapisane.length}):\n- ${r.zapisane.join("\n- ")}\n`);
  if (r.pominiete.length) console.log(`Pominięte (${r.pominiete.length}):\n- ${r.pominiete.join("\n- ")}\n`);
  if (r.zapisane.length) console.log("Uzupełnij efekty i dopisek „W Foundry: …”, potem uruchom npm run build-packs.");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
