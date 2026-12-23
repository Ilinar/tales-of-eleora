import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { wyciagnijAtuty, plikAtutu, zapiszAtuty, wybierz, przedrostekWariantow } from "../tools/atuty-ze-strony.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { zdolnosciZHtml } from "../module/rules/zdolnosci.mjs";

const html = fs.readFileSync(new URL("./fixtures/atuty-strona.html", import.meta.url), "utf8");
const { atuty, uwagi } = wyciagnijAtuty(html);
const atut = nazwa => atuty.find(a => a.nazwa === nazwa);

/** Pusty katalog atutów na czas testu. */
function katalog(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eleora-atuty-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("atuty ze strony: tylko część „Atuty”, kategorie i pliki", () => {
  assert.deepEqual(atuty.map(a => a.nazwa), [
    "Bogaty", "Jak na psie…", "Szabla po dziadku", "Szkoła Fechtunku",
    "Tatuaż Mazari", "Tatuaż Mazari: Baran", "Tatuaż Mazari: Skorpion", "Tatuaż Mazari: Żaba", "Stado", "Stado Hyżar", "Stado Zoriat",
    "Bękart", "Zasady", "Kalectwo", "Kalectwo: Utrata Palców", "Kalectwo: Utrata Nerki", "Lęk", "Lęk przed rodzajem broni", "Lęk przed typem Bestii", "Lęk przed Magią",
    "Prowokacja", "Sprawność Bojowa", "Sprawność Bojowa: Długie Pchnięcie", "Sprawność Bojowa: Precyzyjna Siła", "Sprawność Bojowa: Długie Cięcie",
    "Tylko na Chwilę", "Wyłączenie", "Szkoła Czapli", "Stateczna Zasłona", "Postawa Czapli"
  ]);
  assert.equal(atut("Bogaty").rodzaj, "pozytywna");
  assert.equal(atut("Stado Hyżar").rodzaj, "plemienna");
  assert.equal(atut("Bękart").rodzaj, "negatywna");
  assert.equal(atut("Prowokacja").rodzaj, "bojowa");
  assert.equal(atut("Wyłączenie").kategoria, "magiczna");
  assert.equal(atut("Tatuaż Mazari: Żaba").plik, "tatuaz-mazari-zaba.md");
  assert.equal(atut("Stateczna Zasłona").plik, "szkoly-fechtunku/stateczna-zaslona.md");
  assert.ok(uwagi.some(u => u.startsWith("„Tatuaż Mazari”: 3 wariantów")));
});

test("atuty ze strony: koszt, bonus i wymagania", () => {
  assert.equal(atut("Bogaty").koszt, 20);
  assert.equal(atut("Szabla po dziadku").koszt, 10, "koszt w zwykłym akapicie");
  assert.equal(atut("Zasady").koszt, 20);
  assert.equal(atut("Zasady").opis, "Masz „Pewne Zasady”.");
  // Bonus z zastrzeżeniem: wyższa liczba w koszcie, cały tekst na początku opisu (jak bekart.md).
  assert.equal(atut("Bękart").koszt, 20);
  assert.match(atut("Bękart").opis, /^Bonus: \+10 dla Mieszczan \/ \+20 dla Szlachty\n\nTracisz/);
  assert.equal(atut("Bękart").wymagania, "Stan – Szlachta bądź Mieszczaństwo");
  // Kalectwo: 10 PD za każdy poziom wariantu.
  assert.equal(atut("Kalectwo: Utrata Palców").koszt, 10);
  assert.equal(atut("Kalectwo: Utrata Nerki").koszt, 40);
  assert.equal(atut("Tatuaż Mazari: Żaba").wymagania, "Plemię – Mazar lub Typ – Mazari");
  assert.equal(atut("Stado Zoriat").koszt, 10);
  // Szkoła: koszt z atutu „Szkoła Fechtunku”; technika wymaga swojej szkoły.
  assert.equal(atut("Szkoła Czapli").koszt, 30);
  assert.equal(atut("Szkoła Czapli").rodzaj, "pozytywna");
  assert.equal(atut("Stateczna Zasłona").rodzaj, "bojowa");
  assert.equal(atut("Stateczna Zasłona").wymagania, "Szkoła Czapli");
  assert.equal(atut("Postawa Czapli").wymagania, "Szkoła Czapli; Zdolność – Stateczna Zasłona");
});

test("atuty ze strony: opis w Markdown, warianty z wstępem i grupą", () => {
  assert.equal(atut("Prowokacja").opis,
    "> **Prowokacja** (reakcja Okrzyku)\n> Wykonaj test Blefu o trudności podwójnej Woli przeciwnika.");
  assert.equal(atut("Stateczna Zasłona").opis, "> **Stateczna Zasłona**\n> Po użyciu Zasłony otrzymasz dodatkowe 2 punkty Obrony.");
  assert.equal(atut("Tatuaż Mazari: Żaba").opis,
    "Gdy wykupujesz tę Cechę, możesz wybrać jeden z poniższych tatuaży:\n\n**Żaba**\n\nZamiast nakładać truciznę, możesz wziąć ją do ust.");
  assert.equal(atut("Kalectwo: Utrata Nerki").opis,
    "Za każdy poziom wybranego Kalectwa otrzymujesz 10 punktów doświadczenia.\n\n**Poziom 4**\n\n**Utrata Nerki** – Otrzymujesz o 1 większe obrażenia z Krwawienia.");
  assert.match(atut("Sprawność Bojowa: Precyzyjna Siła").opis, /\*\*Pchnięcie\*\*\n\n\*\*Precyzyjna Siła\*\*\n\nGdy używasz/);
  assert.match(atut("Sprawność Bojowa: Długie Cięcie").opis, /\*\*Zamach\*\*\n\n\*\*Długie Cięcie\*\*\n\nTwój Zamach/);
  assert.match(atut("Lęk przed typem Bestii").opis, /\*\*Lęk przed typem Bestii\*\* Boisz się/);
  assert.equal(atut("Szkoła Czapli").opis, "Szkoła Czapli skupia się na obserwacji ruchów przeciwnika.");
});

test("atuty ze strony: plik przechodzi przez build-packs, ramka daje reakcję", () => {
  const tekst = plikAtutu(atut("Prowokacja"));
  assert.match(tekst, /^---\ntyp: cecha\nnazwa: Prowokacja\nimg: icons\/svg\/combat\.svg\nrodzaj: bojowa\nkoszt: 20\n---\n> \*\*Prowokacja\*\*/);
  const d = dokument("atuty/prowokacja.md", rozbierz(tekst));
  assert.equal(d.system.koszt, 20);
  assert.equal(zdolnosciZHtml(d.system.opis)[0].nazwa, "Prowokacja");
  for (const a of atuty) dokument(`atuty/${a.plik}`, rozbierz(plikAtutu(a)));
  assert.match(plikAtutu(atut("Tatuaż Mazari: Żaba")), /\nnazwa: "Tatuaż Mazari: Żaba"\n/);
});

test("atuty ze strony: pusty atut grupy z początkiem nazw wariantów i wstępem", () => {
  assert.equal(atut("Tatuaż Mazari").warianty, "Tatuaż Mazari");
  assert.equal(atut("Lęk").warianty, "Lęk przed");
  assert.equal(atut("Stado").warianty, "Stado");
  assert.equal(atut("Kalectwo").koszt, 0);
  assert.equal(atut("Lęk").plik, "lek.md");
  assert.match(atut("Sprawność Bojowa").opis, /^Sprawność Bojowa to zdolność.*\n\n\*W Foundry: po dodaniu do postaci okno pyta o wariant\.\*$/s);
  assert.match(plikAtutu(atut("Lęk")), /\nwarianty: Lęk przed\n---/);
  assert.equal(atut("Tatuaż Mazari: Żaba").warianty, undefined);
  assert.equal(przedrostekWariantow("Śluby", ["Śluby: Ślub Czystości", "Śluby: Ślub Milczenia"]), "Śluby");
  assert.equal(przedrostekWariantow("X", ["A: B", "C: D"]), "X");
});

test("atuty ze strony: wybór po kategorii i nazwie atutu z wariantami", () => {
  assert.deepEqual(wybierz(atuty, { nazwy: ["Tatuaż Mazari"] }).map(a => a.nazwa), ["Tatuaż Mazari", "Tatuaż Mazari: Baran", "Tatuaż Mazari: Skorpion", "Tatuaż Mazari: Żaba"]);
  assert.deepEqual(wybierz(atuty, { kategorie: ["szkoly"] }).map(a => a.nazwa), ["Szkoła Czapli", "Stateczna Zasłona", "Postawa Czapli"]);
  assert.deepEqual(wybierz(atuty, { kategorie: ["negatywna"], nazwy: ["zasady"] }).map(a => a.nazwa), ["Zasady"]);
});

test("atuty ze strony: zapis nie nadpisuje istniejących i pomija rodzaj, którego nie ma", t => {
  const dir = katalog(t);
  fs.writeFileSync(path.join(dir, "inny-plik.md"), "---\ntyp: cecha\nnazwa: Bogaty\nrodzaj: pozytywna\n---\nMój opis.\n");
  fs.writeFileSync(path.join(dir, "tatuaz-skorpiona.md"), "---\ntyp: cecha\nnazwa: Tatuaż Skorpiona\nrodzaj: plemienna\n---\nx\n");
  fs.writeFileSync(path.join(dir, "zasady.md"), "nie ruszać");
  const r = zapiszAtuty([...atuty, { ...atut("Bogaty"), nazwa: "Nieznany", rodzaj: "nieznany", plik: "nieznany.md" }], dir);
  assert.equal(fs.readFileSync(path.join(dir, "zasady.md"), "utf8"), "nie ruszać");
  assert.ok(!fs.existsSync(path.join(dir, "bogaty.md")), "ta sama nazwa w innym pliku");
  assert.ok(!fs.existsSync(path.join(dir, "tatuaz-mazari-skorpion.md")), "atut pod inną nazwą (INNE_NAZWY)");
  assert.ok(!fs.existsSync(path.join(dir, "nieznany.md")), "rodzaju nie ma w systemie");
  assert.match(fs.readFileSync(path.join(dir, "wylaczenie.md"), "utf8"), /\nrodzaj: magiczna\n/);
  assert.ok(fs.existsSync(path.join(dir, "szkoly-fechtunku", "szkola-czapli.md")));
  assert.ok(r.zapisane.includes("tatuaz-mazari-zaba.md"));
  assert.equal(r.pominiete.length, 4);
  // Drugi zapis niczego nie zmienia.
  assert.deepEqual(zapiszAtuty(atuty, dir).zapisane, []);
});
