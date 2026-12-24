import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { wyciagnijArkana, wyciagnijWiare, plikWpisu, bladWpisu, zapisz, wybierz } from "../tools/magia-ze-strony.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

/** Wycinek strony „Postać” w tym samym układzie znaczników co na stronie zasad. */
const HTML = `
<section><h3 class="part-title">Mag</h3><div>
<p class="wp-block-paragraph"><strong>Wymagania: Zdolność – Czytanie i Pisanie</strong></p>
<p class="wp-block-paragraph">Wykupując archetyp Maga otrzymujesz dostęp do Podstawowej Formuły zaklęcia:</p>
<blockquote class="wp-block-quote"><p class="wp-block-paragraph"><strong>Intencja &gt; Projekcja &gt; Alokacja</strong></p></blockquote>
<h2 class="wp-block-heading">Granatowi Magowie</h2>
<h4 class="wp-block-heading">Poziom 3 – Formuła Bryzara</h4>
<p class="wp-block-paragraph">Formuła Bryzara pozwala wielokrotnie Alokować.</p>
<p class="wp-block-paragraph">Projekcja &gt;Intencja &gt; Alokacja (+) &gt; Zamknięcie</p>
<h4 class="wp-block-heading">Chwyt (Słowo Intencji)</h4>
<h5 class="wp-block-heading">Poziom: 2<br>Trudność: 6</h5>
<p class="wp-block-paragraph">Postacie w obszarze zostają Unieruchomione.</p>
<h2 class="wp-block-heading">Szarzy Magowie</h2>
<h4 class="wp-block-heading">Poziom 1 – Pusta Formuła</h4>
<p class="wp-block-paragraph">Jej inkantację można przerwać w dowolnym miejscu.</p>
<p class="wp-block-paragraph">Projekcja &gt; Alokacja</p>
</div></section>
<section><h3 class="part-title">Magia Arkanów</h3><div>
<h2 class="wp-block-heading">Formuła</h2><p class="wp-block-paragraph">Wstęp o formułach.</p>
<h3 class="part-title">Słowa Mocy</h3>
<h4 class="part-title">Słowa Intencji</h4>
<h2 id="destrukcji" class="wp-block-heading">Intencje Destrukcji</h2>
<h4 class="wp-block-heading"><strong>Uderzenie</strong></h4>
<h5 class="wp-block-heading">Rodzaj: Zaklęcie Destrukcji<br>Poziom: 1</h5>
<p class="wp-block-paragraph">&nbsp;&nbsp;&nbsp; To słowo mocy zadaje 2 punkt obrażeń Ogłuszających.</p>
<p class="wp-block-paragraph"><strong>Wzmocnienie:&nbsp;</strong>Każde wzmocnienie zwiększa zadawane obrażenia o 1.</p>
<h4 class="wp-block-heading"><strong>Wygaszenie</strong></h4>
<h5 class="wp-block-heading">Rodzaj: Zaklęcie Destrukcji<br>Poziom: 6</h5>
<p class="wp-block-paragraph">Gasi.</p>
<h2 class="wp-block-heading">Inne do usunięcia!</h2>
<h4 class="wp-block-heading">Leczenie</h4><h5 class="wp-block-heading">Poziom: 1</h5><p class="wp-block-paragraph">Leczy.</p>
<h4 class="part-title">Słowa Projekcji</h4>
<h2 class="wp-block-heading">Projekcje Formy</h2>
<h4 class="wp-block-heading">Dłoń Bryzara</h4>
<p class="wp-block-paragraph"><strong>Wymagania:<br>Typ: Granatowy Mag</strong></p>
<h5 class="wp-block-heading">Rodzaj: Zaklęcie Formy<br>Poziom: 2</h5>
<p class="wp-block-paragraph">Dłoń.</p>
<h2 class="wp-block-heading">Projekcje Wzrostu</h2>
<p class="wp-block-paragraph">Wstęp o Słowach Wzrostu.</p>
<h4 class="wp-block-heading">Słowa Konarów</h4>
<p class="wp-block-paragraph">Opis rodzaju, nie słowa.</p>
<h2 class="wp-block-heading">Słowa Wzrostu</h2>
<h4 class="wp-block-heading">Konar</h4>
<h5 class="wp-block-heading">Rodzaj: Słowo Wzrostu – Konarów<br>Poziom: 1</h5>
<p class="wp-block-paragraph">Konar.</p>
<h4 class="part-title">Wolne Słowa</h4>
<h3 class="wp-block-heading">Słowa Formuły</h3>
<h4 class="wp-block-heading"><strong>Zamknięcie</strong></h4>
<h5 class="wp-block-heading">Rodzaj: Słowo Formy<br>Poziom: 1</h5>
<p class="wp-block-paragraph">Zamyka formułę.</p>
<h4 class="wp-block-heading"><strong>Wygaszenie</strong></h4>
<h5 class="wp-block-heading">Rodzaj: Słowo Formy<br>Poziom: 2</h5>
<p class="wp-block-paragraph">Zmniejsza obrażenia.</p>
<h4 class="wp-block-heading"><strong>Powtórzenie</strong></h4>
<p class="wp-block-paragraph">Rodzaj: Słowo Formy<br>Poziom: 5</p>
<p class="wp-block-paragraph">Powtarza.</p>
<h3 class="wp-block-heading">Słowa Żywiołów</h3>
<h4 class="wp-block-heading">Powietrze<br><br>Rodzaj: Słowo Żywiołów<br>Poziom: 1</h4>
<p class="wp-block-paragraph">Wieje.</p>
<h3 class="wp-block-heading">Słowa Rozkazu</h3>
<h4 class="wp-block-heading">Stój!</h4><h5 class="wp-block-heading">Rodzaj: Zaklęcie Wpływu<br>Poziom: 1</h5><p class="wp-block-paragraph">Stoi.</p>
<h4 class="part-title">Słowa Alokacji</h4>
<h4 class="wp-block-heading"><strong>Na Kogoś</strong></h4>
<h5 class="wp-block-heading">Poziom: 3<br>Trudność: Test Sporny przeciw Obronie Celu</h5>
<p class="wp-block-paragraph">Każdy Brakujący sukces powoduje zniesienie zaklęcia o 1 metr, kierunek z rzutu 1k8.</p>
</div></section>
<section><h3 class="part-title">Magia Wiary</h3><h4 class="wp-block-heading">Inwokacja</h4><h5>Poziom: 2</h5></section>`;

const { wpisy, uwagi } = wyciagnijArkana(HTML);
const wpis = (nazwa, grupa) => wpisy.find(x => x.nazwa === nazwa && (!grupa || x.grupa === grupa));

function katalog(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eleora-magia-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("magia ze strony: formuły z budową, nazwą, wymaganiami i przerwaniem", () => {
  const formuly = wpisy.filter(x => x.typ === "formula");
  assert.deepEqual(formuly.map(x => x.nazwa), ["Podstawowa Formuła", "Formuła Bryzara", "Pusta Formuła"]);
  assert.deepEqual(wpis("Podstawowa Formuła").naglowek, { typ: "formula", nazwa: "Podstawowa Formuła", wymagania: "Archetyp – Mag", budowa: "Intencja > Projekcja > Alokacja" });
  // Odstępy wokół „>” poprawione, wymagania z typu i poziomu.
  assert.deepEqual(wpis("Formuła Bryzara").naglowek, { typ: "formula", nazwa: "Formuła Bryzara", wymagania: "Typ – Granatowi Magowie, poziom 3",
    budowa: "Projekcja > Intencja > Alokacja (+) > Zamknięcie" });
  assert.equal(wpis("Pusta Formuła").naglowek.przerwanie, true);
  assert.equal(wpis("Pusta Formuła").plik, "formuly/pusta-formula.md");
  // Wymagania archetypu nie trafiają do opisu formuły.
  assert.doesNotMatch(wpis("Podstawowa Formuła").opis.join("\n"), /Czytanie/);
});

test("magia ze strony: słowa z grupą, poziomem, Trudnością i opisem słowo w słowo", () => {
  const u = wpis("Uderzenie");
  assert.equal(u.plik, "intencje-destrukcji/uderzenie.md");
  assert.deepEqual(u.naglowek, { typ: "slowo", nazwa: "Uderzenie", rodzajZaklecia: "destrukcji", poziom: 1 });
  assert.deepEqual(u.opis, ["To słowo mocy zadaje 2 punkt obrażeń Ogłuszających.", "**Wzmocnienie:** Każde wzmocnienie zwiększa zadawane obrażenia o 1."]);
  // Ta sama nazwa w dwóch grupach: dwa pliki.
  assert.equal(wpis("Wygaszenie", "intencje-destrukcji").plik, "intencje-destrukcji/wygaszenie.md");
  assert.equal(wpis("Wygaszenie", "slowa-formuly").plik, "slowa-formuly/wygaszenie.md");
  // Dane w akapicie (Powtórzenie) i w samym nagłówku (Powietrze).
  assert.equal(wpis("Powtórzenie").naglowek.poziom, 5);
  assert.deepEqual(wpis("Powietrze").opis, ["Wieje."]);
  // „Słowo Formy” to nie rodzaj zaklęcia; Słowo Wzrostu tak.
  assert.equal(wpis("Zamknięcie").naglowek.rodzajZaklecia, undefined);
  assert.equal(wpis("Konar").naglowek.rodzajZaklecia, "wzrostu");
  assert.equal(wpis("Konar").grupa, "slowa-wzrostu");
  // Wymagania nad poziomem, Trudność liczbą, test sporny z odchyleniem, Słowa Rozkazu poza formułą.
  assert.deepEqual(wpis("Dłoń Bryzara").naglowek, { typ: "slowo", nazwa: "Dłoń Bryzara", rodzajZaklecia: "formy", poziom: 2, wymagania: "Typ: Granatowy Mag" });
  assert.deepEqual(wpis("Chwyt").naglowek, { typ: "slowo", nazwa: "Chwyt", poziom: 2, trudnosc: 6 });
  assert.equal(wpis("Chwyt").grupa, "intencje-bractw");
  assert.deepEqual(wpis("Na Kogoś").naglowek, { typ: "slowo", nazwa: "Na Kogoś", poziom: 3, spor: "obrona", odchylenie: true });
  assert.equal(wpis("Stój!").naglowek.pozaFormula, true);
  // Bez części „Inne do usunięcia!”, bez opisów rodzajów i bez Magii Wiary.
  for (const n of ["Leczenie", "Słowa Konarów", "Inwokacja"]) assert.equal(wpis(n), undefined, n);
  assert.deepEqual(uwagi, ["pominięta część „Inne do usunięcia!” (pytanie do autora)"]);
});

test("magia ze strony: każdy szkielet przechodzi budowanie", () => {
  for (const x of wpisy) assert.equal(bladWpisu(x), null, x.plik);
  const d = dokument(`arkana/${wpis("Na Kogoś").plik}`, rozbierz(plikWpisu(wpis("Na Kogoś"))));
  assert.deepEqual([d.type, d.system.grupa, d.system.spor, d.system.odchylenie], ["slowo", "slowa-alokacji", "obrona", true]);
});

test("magia ze strony: zapis nie nadpisuje istniejących plików, wybór po grupie i nazwie", t => {
  const dir = katalog(t);
  assert.deepEqual(wybierz(wpisy, { grupy: ["Słowa Formuły"] }).map(x => x.nazwa), ["Zamknięcie", "Wygaszenie", "Powtórzenie"]);
  assert.deepEqual(wybierz(wpisy, { grupy: ["formuly"], nazwy: ["pusta formula"] }).map(x => x.nazwa), ["Pusta Formuła"]);
  fs.mkdirSync(path.join(dir, "slowa-formuly"), { recursive: true });
  fs.writeFileSync(path.join(dir, "slowa-formuly", "zamkniecie.md"), "---\ntyp: slowo\nnazwa: Zamknięcie\npoziom: 1\n---\nMoje.\n");
  const r = zapisz(wybierz(wpisy, { grupy: ["slowa-formuly"] }), dir);
  assert.deepEqual(r.zapisane, ["slowa-formuly/wygaszenie.md", "slowa-formuly/powtorzenie.md"]);
  assert.equal(r.pominiete.length, 1);
  assert.deepEqual(r.bledy, []);
  assert.match(fs.readFileSync(path.join(dir, "slowa-formuly", "zamkniecie.md"), "utf8"), /Moje\./);
  // Wygaszenie z Intencji Destrukcji to inne słowo niż to ze Słów Formuły: zapisuje się mimo tej samej nazwy.
  assert.deepEqual(zapisz([wpis("Wygaszenie", "intencje-destrukcji")], dir).zapisane, ["intencje-destrukcji/wygaszenie.md"]);
});

/** Wycinek strony z Inwokacjami w opisach typów i częścią „Magia Wiary” (układ znaczników jak na stronie zasad). */
const HTML_WIARY = `
<section><h3 class="part-title">Kapłan</h3><div>
<h2 class="wp-block-heading">Kapelan</h2>
<h4 class="wp-block-heading"><strong>Poziom 1</strong> – Inwokacja Obronna</h4>
<h4 class="wp-block-heading">Inwokacja Obronna</h4>
<h5 class="wp-block-heading">Poziom: 2<br>Trudność: 2</h5>
<blockquote class="wp-block-quote"><p class="wp-block-paragraph">Działa na sojuszników.</p></blockquote>
<h2 class="wp-block-heading">Paladyn</h2>
<h4 class="wp-block-heading"><strong>Poziom 1</strong> – Inwokacja Bojowa</h4>
<blockquote class="wp-block-quote">
<h4 class="wp-block-heading">Inwokacja Bojowa</h4>
<h5 class="wp-block-heading">Poziom: 2<br>Trudność: 3</h5>
<p class="wp-block-paragraph">Działa na Kapłana.</p>
</blockquote>
</div></section>
<section><h3 class="part-title">Guślarz</h3><div>
<h2 class="wp-block-heading">Szeptun</h2>
<h4 class="wp-block-heading"><strong>Poziom 1 </strong>– Szepty</h4>
<h4 class="wp-block-heading">Szepty (Inwokacja)<br>Poziom: 2</h4>
<p class="wp-block-paragraph">Wybierz jedną postać.</p>
</div></section>
<section><h3 class="part-title">Magia Wiary</h3><div>
<h2 class="wp-block-heading">Inwokacje</h2>
<h4 class="wp-block-heading">Podstawowa Inwokacja (akcja Inkantacji)</h4>
<h5 class="wp-block-heading">Poziom: 2<br>Trudność: 2</h5>
<p class="wp-block-paragraph">Działa na polach sąsiadujących.</p>
<p class="wp-block-paragraph"><strong>Wzmocnienie:&nbsp;</strong>Obszar rośnie o 1 metr.</p>
<h2 class="wp-block-heading">Wezwania</h2><p class="wp-block-paragraph">Wstęp.</p>
<h3 class="part-title">Modlitwy</h3>
<h4 class="part-title">Błogosławieństwa</h4>
<h3 class="wp-block-heading">I Poziomu</h3>
<h4 class="wp-block-heading">Bieżący Wśród Błękitu</h4>
<h5 class="wp-block-heading">Rodzaj: Zaklęcie Światła<br>Poziom: 1</h5>
<p class="wp-block-paragraph">Premia do Biegania.</p>
<h4 class="wp-block-heading">Ukazujący Prawdę</h4>
<h5 class="wp-block-heading">Rodzaj: Zaklęcie Światła<br>Poziom: 1</h5>
<p class="wp-block-paragraph">Premia do Percepcji.</p>
<h4 class="wp-block-heading"></h4>
<h4 class="part-title">Przekleństwa</h4>
<h2 class="wp-block-heading">I Poziomu</h2>
<h4 class="wp-block-heading">Płynący Powoli</h4>
<h5 class="wp-block-heading">Rodzaj: Zaklęcie Światła<br>Poziom: 1</h5>
<p class="wp-block-paragraph">Kara do Biegania.</p>
<h4 class="part-title">Litanie</h4>
<p class="wp-block-paragraph">Wstęp o Litaniach.</p>
<blockquote class="wp-block-quote"><p class="wp-block-paragraph"><strong>Wezwanie</strong><br><strong>Wezwanie</strong></p></blockquote>
<h2 class="wp-block-heading">Poziom 1</h2>
<h3 class="wp-block-heading">Uświęcenia</h3>
<h4 class="wp-block-heading">Litania Niepowstrzymanego Wędrowca.</h4>
<blockquote class="wp-block-quote"><p class="wp-block-paragraph"><strong>Ukazujący Prawdę<br>Pokonujący Przeszkody</strong><br><strong><strong>Bieżący Wśród Błękitu</strong></strong></p></blockquote>
<p class="wp-block-paragraph">Dotknięci Doksologią są niewrażliwi na Trudny Teren</p>
<h3 class="wp-block-heading">Klątwy</h3>
<h4 class="wp-block-heading">Litania</h4>
<blockquote class="wp-block-quote"><p class="wp-block-paragraph"><strong>Płynący Powoli</strong></p></blockquote>
<p class="wp-block-paragraph">Spowalnia.</p>
</div></section>
<section><h3 class="part-title">Dzika Magia</h3><h4 class="wp-block-heading">Gniew</h4></section>`;

test("magia ze strony: Wiara (Inwokacje z typów i z części „Magia Wiary”, Wezwania, Litanie)", () => {
  const { wpisy, uwagi } = wyciagnijWiare(HTML_WIARY);
  const w = nazwa => wpisy.find(x => x.nazwa === nazwa);
  assert.deepEqual(wpisy.map(x => x.plik), [
    "inwokacje/inwokacja-obronna.md", "inwokacje/inwokacja-bojowa.md", "inwokacje/szepty.md", "inwokacje/podstawowa-inwokacja.md",
    "blogoslawienstwa/biezacy-wsrod-blekitu.md", "blogoslawienstwa/ukazujacy-prawde.md", "przeklenstwa/plynacy-powoli.md",
    "litanie-uswiecenia/litania-niepowstrzymanego-wedrowca.md", "litanie-klatwy/litania.md"
  ]);
  // Wymagania z typu i poziomu, Trudność równa Poziomowi pominięta, Inwokacja z cytatu (Paladyn) też jest.
  assert.deepEqual(w("Inwokacja Obronna").naglowek, { typ: "modlitwa", nazwa: "Inwokacja Obronna", poziom: 2, wymagania: "Typ – Kapelan, poziom 1" });
  assert.deepEqual(w("Inwokacja Bojowa").naglowek, { typ: "modlitwa", nazwa: "Inwokacja Bojowa", poziom: 2, trudnosc: 3, wymagania: "Typ – Paladyn, poziom 1" });
  assert.deepEqual(w("Inwokacja Bojowa").opis, ["Działa na Kapłana."]);
  assert.equal(w("Szepty").naglowek.wymagania, "Typ – Szeptun, poziom 1");
  assert.equal(w("Szepty").zrodlo, "Postać, typ Szeptun");
  assert.deepEqual(w("Podstawowa Inwokacja").naglowek, { typ: "modlitwa", nazwa: "Podstawowa Inwokacja", poziom: 2 });
  assert.deepEqual(w("Podstawowa Inwokacja").opis, ["Działa na polach sąsiadujących.", "**Wzmocnienie:** Obszar rośnie o 1 metr."]);
  assert.equal(w("Podstawowa Inwokacja").zrodlo, undefined);
  assert.deepEqual(w("Płynący Powoli").naglowek, { typ: "modlitwa", nazwa: "Płynący Powoli", rodzajZaklecia: "swiatla", poziom: 1 });
  // Litania: Wezwania z cytatu (zagnieżdżone pogrubienia, <br> w środku), kropka na końcu nazwy zdjęta, Doksologia jako opis.
  const l = w("Litania Niepowstrzymanego Wędrowca");
  assert.deepEqual(l.naglowek, { typ: "litania", nazwa: "Litania Niepowstrzymanego Wędrowca", poziom: 1,
    wezwania: ["Ukazujący Prawdę", "Pokonujący Przeszkody", "Bieżący Wśród Błękitu"] });
  assert.deepEqual(l.opis, ["Dotknięci Doksologią są niewrażliwi na Trudny Teren"]);
  assert.ok(uwagi.some(u => /bez nazwy własnej/.test(u)), uwagi.join("\n"));
  assert.ok(uwagi.some(u => /Wezwań jest 1/.test(u)), uwagi.join("\n"));
  assert.ok(uwagi.some(u => /„Litania Niepowstrzymanego Wędrowca”: nie ma takich Wezwań: Pokonujący Przeszkody/.test(u)), uwagi.join("\n"));
  for (const x of wpisy) assert.equal(bladWpisu(x, "wiara"), null, x.plik);
  assert.match(plikWpisu(l, "wiara"), /^---\n# Litania ze strony zasad\./);
  assert.match(plikWpisu(l, "wiara"), /Źródło: Postać, część „Magia Wiary”\.\n$/);
  assert.deepEqual(wybierz(wpisy, { grupy: ["Przekleństwa"] }).map(x => x.nazwa), ["Płynący Powoli"]);
  assert.deepEqual(wybierz(wpisy, { grupy: ["litanie-klatwy"] }).map(x => x.nazwa), ["Litania"]);
});

test("magia ze strony: Arkana nie widzą nagłówków w cytatach", () => {
  // Nagłówek słowa w cytacie nie staje się słowem (narzędzie Arkanów działa jak przed dodaniem Wiary).
  const html = `<section><h3 class="part-title">Magia Arkanów</h3><div><h2 class="wp-block-heading">Intencje Destrukcji</h2>
<blockquote class="wp-block-quote"><h4 class="wp-block-heading">Ukryte</h4><h5 class="wp-block-heading">Poziom: 1</h5><p class="wp-block-paragraph">X.</p></blockquote>
</div></section><section><h3 class="part-title">Magia Wiary</h3></section>`;
  assert.deepEqual(wyciagnijArkana(html).wpisy, []);
});

const HTML_DZIKIEJ = `
<section><h3 class="part-title">Dzika Magia</h3><div>
<h2 class="wp-block-heading">Wybuch Mocy</h2>
<p class="wp-block-paragraph">Wstęp o Wybuchu.</p>
<h3 class="wp-block-heading">Gniew</h3>
<h4 class="wp-block-heading">I – Wybuch Ognia</h4><p class="wp-block-paragraph">Pali.</p>
<h4 class="wp-block-heading">III – Grom</h4><p class="wp-block-paragraph">Grzmi.</p>
<h3 class="wp-block-heading">Wstręt</h3>
<h4 class="wp-block-heading">I – Nic</h4><p class="wp-block-paragraph">X.</p>
<h2 class="wp-block-heading">Rozładowanie Mocy</h2>
</div></section>
<section><h3 class="part-title">Emanacje</h3><div>
<h4 class="part-title">Gniew</h4>
<h2 class="wp-block-heading">Poziom 1 – Iskra</h2>
<h4 class="wp-block-heading">Ogień</h4>
<h5 class="wp-block-heading">Rodzaj: Zaklęcie Wpływu<br>Poziom: 1</h5>
<p class="wp-block-paragraph">Podpala pole.</p>
<p class="wp-block-paragraph"><strong>Wzmocnienie:</strong> Podpalenie rośnie o 1.</p>
<p class="wp-block-paragraph"><strong>Przesycenie:</strong> Obszar rośnie o 1 metr.</p>
<h4 class="wp-block-heading">Wrzenie</h4>
<p class="wp-block-paragraph">Rodzaj: Zaklęcie Wpywu<br>Poziom: 2</p>
<p class="wp-block-paragraph">Wrze.</p>
<h4 class="part-title">Wstręt</h4>
<h3 class="wp-block-heading">Poziom 2 – Odraza</h3>
<h4 class="wp-block-heading">Izolacja</h4>
<h5 class="wp-block-heading">Poziom: 2<br>Wymagania:<br>1 Smutku<br>1 Gniewu<br>Rodzaj: Zaklęcie Umysłu</h5>
<p class="wp-block-paragraph">Izoluje.</p>
<p class="wp-block-paragraph"><strong>Wzmocnienie:</strong> Dłużej.</p>
<p class="wp-block-paragraph"><strong>Podniesienie:</strong> Szerzej.</p>
<h4 class="wp-block-heading">Zawahanie</h4>
<h5 class="wp-block-heading">Rodzaj: Zaklęcie Umysłu<br>Poziom: 3</h5>
<p class="wp-block-paragraph">Waha się.</p>
</div></section>
<section><h3 class="part-title">Ekwipunek</h3></section>
<footer><script>var a = "<p>śmieci</p>";</script></footer>`;

test("magia ze strony: Emanacje z poziomem, rodzajem, wymaganą Mocą i uwagami o stronie", async () => {
  const { wyciagnijEmanacje } = await import("../tools/magia-ze-strony.mjs");
  const { wpisy, uwagi } = wyciagnijEmanacje(HTML_DZIKIEJ);
  const w = nazwa => wpisy.find(x => x.nazwa === nazwa);
  assert.deepEqual(wpisy.map(x => x.plik), ["gniew/ogien.md", "gniew/wrzenie.md", "wstret/izolacja.md", "wstret/zawahanie.md"]);
  assert.deepEqual(w("Ogień").naglowek, { typ: "emanacja", nazwa: "Ogień", rodzajZaklecia: "wplywu", poziom: 1 });
  assert.deepEqual(w("Ogień").opis, ["Podpala pole.", "**Wzmocnienie:** Podpalenie rośnie o 1.", "**Przesycenie:** Obszar rośnie o 1 metr."]);
  // Dane w akapicie zamiast h5 i literówka rodzaju.
  assert.equal(w("Wrzenie").naglowek.rodzajZaklecia, "wplywu");
  assert.equal(w("Wrzenie").naglowek.poziom, 2);
  assert.deepEqual(w("Izolacja").naglowek, { typ: "emanacja", nazwa: "Izolacja", rodzajZaklecia: "umyslu", poziom: 2, wymaganaMoc: { gniew: 1, smutek: 1 } });
  const ma = re => assert.ok(uwagi.some(u => re.test(u)), `${re}\n${uwagi.join("\n")}`);
  ma(/„Wrzenie” \(gniew\): rodzaj „Wpywu” poprawiony/);
  ma(/„Wrzenie” \(gniew\): Poziom 2, a leży w części „Poziom 1”/);
  ma(/„Wrzenie” \(gniew\): nie ma „Wzmocnienie:”/);
  ma(/„Zawahanie” \(wstret\): wymagania nie podają obu emocji/);
  assert.ok(!uwagi.some(u => /Izolacja|Ogień/.test(u)), uwagi.join("\n"));
  assert.ok(!wpisy.some(x => x.opis.join(" ").includes("śmieci")), "stopka strony nie trafia do opisu");
  // Szkielety: bez wymagań złożona nie przechodzi budowania, reszta tak.
  assert.equal(bladWpisu(w("Ogień"), "emanacje"), null);
  assert.equal(bladWpisu(w("Izolacja"), "emanacje"), null);
  assert.match(bladWpisu(w("Zawahanie"), "emanacje"), /wymaganaMoc/);
  assert.match(plikWpisu(w("Ogień"), "emanacje"), /^---\n# Emanacja ze strony zasad\./);
  assert.deepEqual(wybierz(wpisy, { grupy: ["Wstręt"] }).map(x => x.nazwa), ["Izolacja", "Zawahanie"]);
});

test("magia ze strony: tabele Wybuchu Mocy z numerami rzymskimi", async () => {
  const { wyciagnijTabele } = await import("../tools/magia-ze-strony.mjs");
  const { wpisy, uwagi } = wyciagnijTabele(HTML_DZIKIEJ);
  assert.equal(wpisy.length, 1);
  const t = wpisy[0];
  assert.equal(t.plik, "wybuch-mocy-gniew.md");
  assert.deepEqual(t.naglowek, { typ: "tabela", nazwa: "Wybuch Mocy: Gniew", emocja: "gniew" });
  assert.deepEqual(t.opis, ["## 1 – Wybuch Ognia", "Pali.", "## 3 – Grom", "Grzmi."]);
  assert.ok(uwagi.some(u => /„III – Grom” ma numer 3, a oczekiwany 2/.test(u)), uwagi.join("\n"));
  assert.ok(uwagi.some(u => /„Wstręt”: to nie emocja podstawowa/.test(u)), uwagi.join("\n"));
  assert.ok(uwagi.some(u => /wyników jest 3, a kość ma 6/.test(u)), uwagi.join("\n"));
  // Źródło na początku: tekst po ostatnim wyniku należy do niego. Numery z luką nie przechodzą budowania.
  assert.match(plikWpisu(t, "tabele"), /---\nŹródło: Postać, część „Dzika Magia”, „Wybuch Mocy”\.\n\n## 1 – Wybuch Ognia/);
  assert.match(bladWpisu(t, "tabele"), /oczekiwany numer 2/);
  assert.equal(bladWpisu({ ...t, opis: ["## 1 – A", "a", "## 2 – B", "b"] }, "tabele"), null);
});

const HTML_PIESNI = `
<section><h3 class="part-title">Typy</h3><div>
<h2 class="wp-block-heading">Bard</h2>
<p class="wp-block-paragraph">Poznajesz swoją pierwszą Pieśń Barda.</p>
<blockquote class="wp-block-quote">
<h2 class="wp-block-heading">Pieśni Barda</h2>
<h4 class="wp-block-heading">Pieśń o Wędrówce</h4>
<h5 class="wp-block-heading">Trudność: 2</h5>
<p class="wp-block-paragraph">Opowieść o braciach.</p>
<p class="wp-block-paragraph">Poprawna Inkantacja Pieśni o Wędrówce Skupia 2 Poziomy Radości.</p>
<p class="wp-block-paragraph"><strong>Wzmocnienie: </strong>Każde wzmocnienie zwiększa Ruch o 1 metr.</p>
<h4 class="wp-block-heading">Pieśń o Siłaczu</h4>
<h5 class="wp-block-heading">Trudność: 5</h5>
<p class="wp-block-paragraph">Opowieść o siłaczu.</p>
<p class="wp-block-paragraph">Poprawna Inkantacja Skupia 2 Poziomy Smutku i 2 Poziomy Gniewu, a także daje Szał.</p>
<p class="wp-block-paragraph"><strong>Wzmocnienie: </strong>Każde wzmocnienie pozwala skupić dodatkowo 1 Poziom Smutku i 1 Poziom Gniewu.</p>
<h4 class="wp-block-heading">Pieśń o Szarży</h4>
<p class="wp-block-paragraph">Skupia 1 Poziom Gniewu.</p>
</blockquote>
<h2 class="wp-block-heading">Czarownik</h2>
<h4 class="wp-block-heading">Nie pieśń</h4>
</div></section>
<footer><script>var a = "<p>śmieci</p>";</script></footer>`;

test("magia ze strony: Pieśni Barda z cytatu, z Trudnością, skupianą Mocą i Mocą za Wzmocnienie", async () => {
  const { wyciagnijPiesni } = await import("../tools/magia-ze-strony.mjs");
  const { wpisy, uwagi } = wyciagnijPiesni(HTML_PIESNI);
  const w = nazwa => wpisy.find(x => x.nazwa === nazwa);
  assert.deepEqual(wpisy.map(x => x.plik), ["piesni-barda/piesn-o-wedrowce.md", "piesni-barda/piesn-o-silaczu.md", "piesni-barda/piesn-o-szarzy.md"]);
  assert.deepEqual(w("Pieśń o Wędrówce").naglowek, { typ: "piesn", nazwa: "Pieśń o Wędrówce", trudnosc: 2, skupia: { radosc: 2 } });
  assert.deepEqual(w("Pieśń o Siłaczu").naglowek, { typ: "piesn", nazwa: "Pieśń o Siłaczu", trudnosc: 5,
    skupia: { smutek: 2, gniew: 2 }, zaWzmocnienie: { smutek: 1, gniew: 1 } });
  assert.deepEqual(w("Pieśń o Wędrówce").opis[0], "Opowieść o braciach.");
  const ma = re => assert.ok(uwagi.some(u => re.test(u)), `${re}\n${uwagi.join("\n")}`);
  ma(/„Pieśń o Szarży”: nie znalazłem Trudności/);
  ma(/„Pieśń o Szarży”: nie ma „Wzmocnienie:”/);
  ma(/„Pieśń o Szarży”: nie ma opisu/);
  assert.ok(!uwagi.some(u => /Wędrówce|Siłaczu/.test(u)), uwagi.join("\n"));
  assert.equal(bladWpisu(w("Pieśń o Wędrówce"), "piesni"), null);
  assert.match(bladWpisu(w("Pieśń o Szarży"), "piesni"), /trudnosc/);
  assert.match(plikWpisu(w("Pieśń o Siłaczu"), "piesni"), /^---\n# Pieśń Barda ze strony zasad\./);
  assert.throws(() => wyciagnijPiesni("<section><h2>Inne</h2></section>"), /Pieśni Barda/);
});
