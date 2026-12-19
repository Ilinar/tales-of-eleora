/**
 * Czyszczenie opisów z pliku zapisanego w Foundry. Plik może pochodzić od kogokolwiek, a opis trafia do wszystkich
 * graczy, więc HTML składamy od nowa tylko ze znanych znaczników i atrybutów. Reszta znika, jej tekst zostaje.
 */
const ZNACZNIKI = new Set(["p", "br", "hr", "strong", "b", "em", "i", "u", "s", "sub", "sup", "small", "span", "div", "a", "img",
  "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "li", "dl", "dt", "dd", "blockquote", "pre", "code", "section", "figure",
  "figcaption", "details", "summary", "del", "cite", "fieldset", "legend", "table", "caption", "colgroup", "col", "thead", "tbody", "tfoot", "tr", "th", "td"]);
const ATRYBUTY = new Set(["href", "src", "alt", "title", "class", "colspan", "rowspan", "width", "height", "start"]);
const ADRESY = new Set(["href", "src"]);
/** Style z edytora Foundry, które przechodzą; `style` poza nimi znika. */
const STYL = /^\s*(text-align:\s*(left|right|center|justify|start|end)|text-decoration:\s*underline)\s*;?\s*$/i;
/** Dłuższy opis odrzucamy: to nie jest treść zasad, a czyszczenie trwałoby minutami. */
const MAX_DLUGOSC = 100000;

/** Adres http(s), kotwica albo ścieżka względna. Encje odrzucamy, bo mogą ukryć „javascript:”. */
const dobryAdres = adres => {
  const a = adres.replace(/&amp;/g, "").trim();
  return !a.includes("&") && (/^https?:\/\//i.test(a) || !/[:\\]/.test(a)) && !/[\u0000-\u001f]/.test(a);
};

function atrybuty(tekst, usuniete) {
  let wynik = "";
  for (const [, nazwa, a, b, c] of tekst.matchAll(/([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) {
    const n = nazwa.toLowerCase(), wartosc = a ?? b ?? c ?? "";
    if (n === "style" && STYL.test(wartosc)) { wynik += ` style="${wartosc.trim()}"`; continue; }
    if (!ATRYBUTY.has(n) || (ADRESY.has(n) && !dobryAdres(wartosc))) {
      if (n === "style" || ADRESY.has(n)) usuniete.add(n === "style" ? "kolor albo inny styl" : "adres odnośnika albo obrazka");
      continue;
    }
    wynik += ` ${n}="${wartosc.replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}"`;
  }
  return wynik;
}

/**
 * @param {string} html
 * @param {Set<string>} [usuniete]  tu dopisujemy, co z opisu zniknęło
 * @returns {string} bezpieczny HTML z tą samą treścią
 */
export function oczyscHtml(html, usuniete = new Set()) {
  const tekst = String(html ?? "");
  if (tekst.length > MAX_DLUGOSC) throw new Error(`opis ma ponad ${MAX_DLUGOSC} znaków. Skróć go albo usuń wklejone obrazki`);
  return tekst.replace(/\r\n?/g, "\n")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|template|svg|math)\b[\s\S]*?<\/\1\s*>/gi, (_, z) => { usuniete.add(`<${z.toLowerCase()}>`); return ""; })
    .replace(/<(\/?)([a-z][a-z0-9-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>|</gi, (calosc, zamyka, znacznik, reszta) => {
      if (!znacznik) return "&lt;";
      const z = znacznik.toLowerCase();
      if (!ZNACZNIKI.has(z)) { usuniete.add(`<${z}>`); return ""; }
      return zamyka ? `</${z}>` : `<${z}${atrybuty(reszta, usuniete)}>`;
    });
}
