import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { wyciagnijArkana, plikWpisu, bladWpisu, zapisz, wybierz } from "../tools/magia-ze-strony.mjs";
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
