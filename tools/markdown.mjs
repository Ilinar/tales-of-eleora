/**
 * Zamiana treści z content/ na HTML i dane: prosty Markdown oraz podział archetypu/typu na poziomy.
 * Bez zależności od Foundry, więc korzystają z niego build-packs i testy.
 */

const inline = s => s
  .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>");

/**
 * Prosty Markdown → HTML: akapity, **pogrubienie**, *kursywa*, nagłówki #, listy „- ” i „1. ”, cytaty „> ”
 * (ramki z reakcjami i akcjami). Nagłówek może stać tuż nad listą albo akapitem, bez pustej linii. HTML przechodzi
 * bez zmian.
 */
export function markdown(md) {
  return md.trim().split(/\n\s*\n/).filter(Boolean).map(blok => {
    const linie = blok.split("\n");
    if (linie.every(l => /^\s*[-*] /.test(l))) return `<ul>${linie.map(l => `<li>${inline(l.replace(/^\s*[-*] /, ""))}</li>`).join("")}</ul>`;
    if (linie.every(l => /^\s*\d+\. /.test(l))) return `<ol>${linie.map(l => `<li>${inline(l.replace(/^\s*\d+\. /, ""))}</li>`).join("")}</ol>`;
    if (linie.every(l => /^>/.test(l))) return `<blockquote><p>${linie.map(l => inline(l.replace(/^>\s?/, ""))).join("<br>")}</p></blockquote>`;
    const h = /^(#{1,4}) (.*)$/.exec(linie[0]);
    if (h) {
      const naglowek = `<h${h[1].length + 1}>${inline(h[2])}</h${h[1].length + 1}>`;
      return linie.length === 1 ? naglowek : `${naglowek}\n${markdown(linie.slice(1).join("\n"))}`;
    }
    if (/^\s*</.test(blok)) return blok;
    return `<p>${inline(linie.join("<br>"))}</p>`;
  }).join("\n");
}

/** Liczba poziomów archetypu i typu. */
export const LICZBA_POZIOMOW = 10;

const POZIOM = /^Poziom\s*(\d*)\s*[–—-]?\s*(.*)$/;

/** „Poziom 3 – Nazwa” → { numer, nazwa } albo błąd po polsku. */
function naglowekPoziomu(tekst, gdzie, max) {
  const m = POZIOM.exec(tekst.trim());
  if (!m[1]) throw new Error(`${gdzie}: „${tekst}” – brak numeru poziomu. Wzór: „Poziom 3 – Nazwa”`);
  const numer = Number(m[1]);
  if (numer < 1 || numer > max) throw new Error(`${gdzie}: „${tekst}” – numer poziomu musi być od 1 do ${max}`);
  return { numer, nazwa: m[2].trim() };
}

/**
 * Dzieli treść archetypu albo typu na części:
 * - tekst przed pierwszym „## ” → opis;
 * - „## Poziom N – Nazwa” → poziom N (nazwa może być pusta);
 * - „## Droga – Nazwa” → droga (Mazari) z własnymi „### Poziom N – Nazwa”; tekst przed nimi to opis drogi;
 * - każdy inny „## Tytuł” (np. „Pieśni Barda”) → dopisany na końcu opisu z nagłówkiem.
 * Zwraca HTML: { opis, poziomy: [{nazwa, opis}] × 10, drogi: [{nazwa, opis, poziomy: [{poziom, nazwa, opis}]}] }.
 * Brakujący poziom zostaje pusty. Powtórzony numer albo poziom bez numeru to błąd.
 */
export function podzielPoziomy(md) {
  const sekcje = [{ naglowek: null, linie: [] }];
  for (const l of md.replace(/\r\n/g, "\n").split("\n")) {
    const h = /^## (?!#)(.*)$/.exec(l);
    if (h) sekcje.push({ naglowek: h[1].trim(), linie: [] });
    else sekcje.at(-1).linie.push(l);
  }

  const poziomy = Array.from({ length: LICZBA_POZIOMOW }, () => ({ nazwa: "", opis: "" }));
  const zajete = new Set();
  const drogi = [];
  let opis = markdown(sekcje[0].linie.join("\n"));
  const dodatki = [];

  for (const s of sekcje.slice(1)) {
    const tresc = s.linie.join("\n");
    if (/^Poziom\b/i.test(s.naglowek)) {
      const { numer, nazwa } = naglowekPoziomu(s.naglowek, "poziom", LICZBA_POZIOMOW);
      if (zajete.has(numer)) throw new Error(`„Poziom ${numer}” występuje dwa razy`);
      zajete.add(numer);
      poziomy[numer - 1] = { nazwa, opis: markdown(tresc) };
    } else if (/^Droga\s*[–—-]/i.test(s.naglowek)) {
      const nazwa = s.naglowek.replace(/^Droga\s*[–—-]\s*/i, "").trim();
      drogi.push(podzielDroge(nazwa, tresc));
    } else {
      dodatki.push(`<h3>${inline(s.naglowek)}</h3>\n${markdown(tresc)}`);
    }
  }
  if (dodatki.length) opis = [opis, ...dodatki].filter(Boolean).join("\n");
  return { opis, poziomy, drogi };
}

/** Dzieli tekst na części według nagłówków danego poziomu („## ” albo „### ”); pierwsza część to tekst przed nimi. */
function podzielNaglowki(md, znaki) {
  const czesci = [{ naglowek: null, linie: [] }];
  for (const l of md.replace(/\r\n/g, "\n").split("\n")) {
    if (l.startsWith(`${znaki} `)) czesci.push({ naglowek: l.slice(znaki.length).trim(), linie: [] });
    else czesci.at(-1).linie.push(l);
  }
  return czesci.map(c => ({ naglowek: c.naglowek, html: () => markdown(c.linie.join("\n")), tekst: c.linie.join("\n") }));
}

/**
 * Dzieli treść plemienia na części:
 * - tekst przed pierwszym „## ” → opis;
 * - „## Cecha – Nazwa” → cecha, którą postać dostaje zawsze;
 * - „## Wybór – Nazwa” z nagłówkami „### Nazwa cechy” → gracz wybiera jedną z tych cech.
 * Zwraca HTML: { opis, cechy: [{nazwa, opis}], wybory: [{nazwa, opis, opcje: [{nazwa, opis}]}] }.
 */
export function podzielPlemie(md) {
  const [wstep, ...sekcje] = podzielNaglowki(md, "##");
  const cechy = [], wybory = [];
  const unikalna = (lista, nazwa) => { if (lista.some(x => x.nazwa === nazwa)) throw new Error(`„${nazwa}” występuje dwa razy`); };
  for (const s of sekcje) {
    const m = /^(Cecha|Wybór)\s*[–—-]\s*(.+)$/.exec(s.naglowek);
    if (!m) throw new Error(`nagłówek „${s.naglowek}”: w plemieniu może być „## Cecha – Nazwa” albo „## Wybór – Nazwa”`);
    const nazwa = m[2].trim();
    if (m[1] === "Cecha") {
      unikalna(cechy, nazwa);
      cechy.push({ nazwa, opis: s.html() });
      continue;
    }
    unikalna(wybory, nazwa);
    const [przed, ...reszta] = podzielNaglowki(s.tekst, "###");
    if (!reszta.length) throw new Error(`wybór „${nazwa}” nie ma opcji. Każda zaczyna się od „### Nazwa cechy”`);
    const opcje = [];
    for (const o of reszta) {
      unikalna(opcje, o.naglowek);
      opcje.push({ nazwa: o.naglowek, opis: o.html() });
    }
    wybory.push({ nazwa, opis: przed.html(), opcje });
  }
  return { opis: wstep.html(), cechy, wybory };
}

/** Droga (Mazari): tekst przed „### Poziom” to opis, dalej poziomy drogi z numerami poziomu typu. */
function podzielDroge(nazwa, md) {
  const czesci = [{ naglowek: null, linie: [] }];
  for (const l of md.split("\n")) {
    const h = /^### (?!#)(Poziom\b.*)$/i.exec(l);
    if (h) czesci.push({ naglowek: h[1].trim(), linie: [] });
    else czesci.at(-1).linie.push(l);
  }
  const zajete = new Set();
  const poziomy = czesci.slice(1).map(c => {
    const { numer, nazwa: n } = naglowekPoziomu(c.naglowek, `droga „${nazwa}”`, LICZBA_POZIOMOW);
    if (zajete.has(numer)) throw new Error(`droga „${nazwa}”: „Poziom ${numer}” występuje dwa razy`);
    zajete.add(numer);
    return { poziom: numer, nazwa: n, opis: markdown(c.linie.join("\n")) };
  });
  return { nazwa, opis: markdown(czesci[0].linie.join("\n")), poziomy };
}
