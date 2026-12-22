import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { wyciagnijBestie, plikBestii, bladBestii, zapiszBestie, wybierz } from "../tools/bestie-ze-strony.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { zdolnosciPostaci } from "../module/rules/zdolnosci.mjs";

const html = fs.readFileSync(new URL("./fixtures/bestie-strona.html", import.meta.url), "utf8");
const { bestie, uwagi } = wyciagnijBestie(html);
const bestia = nazwa => bestie.find(b => b.nazwa === nazwa);

/** Pusty katalog bestii na czas testu. */
function katalog(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eleora-bestie-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test("bestie ze strony: grupy, liczba bestii i pliki bez powtórzeń", () => {
  const grupy = [...new Set(bestie.map(b => b.grupa))];
  assert.deepEqual(grupy, ["Gady", "Psowate", "Kotowate", "Ptaki", "Robactwo", "Naznaczeni", "Hybrydy", "Odmieńce"]);
  assert.equal(bestie.length, 43);
  const pliki = bestie.map(b => b.plik);
  assert.equal(new Set(pliki).size, pliki.length);
  assert.equal(bestia("Wilk").plik, "wilk.md");
  assert.equal(bestia("Hiena").plik, "psowate/hiena.md");
  assert.equal(bestia("Orzeł Biały – Srebrzyc").plik, "ptaki/orzel-bialy-srebrzyc.md");
  // Utopiec ma na stronie nagłówek h3 jak grupa, ale jest bestią z Robactwa.
  assert.equal(bestia("Utopiec").grupa, "Robactwo");
  // Uwagi: luźny akapit „Pancerz: –” w Złocieniu i Królowa Kikimor z „Akcje: 2 Tury” w bloku.
  assert.deepEqual(uwagi, ["„Złocień Królewski”: luźny akapit „Pancerz: –” dołączony do „Duszenie”", "„Królowa Kikimor”: w bloku „akcje” stoi „2 Tury”, a nie liczba"]);
});

test("bestie ze strony: blok statystyk, cechy i Akcje Dodatkowe z kosztem", () => {
  const w = bestia("Wilk");
  assert.deepEqual([w.blok.sila, w.blok.zrecznosc, w.blok.krzepa, w.blok.intelekt, w.blok.intuicja], [3, 3, 3, 1, 2]);
  assert.deepEqual([w.blok.atak, w.blok.obrazenia, w.blok.obrona, w.blok.zycie, w.blok.trudnosc], [6, 3, 5, 9, 3]);
  assert.deepEqual(w.cechy.map(c => c.nazwa), ["Otoczenie", "Tropienie", "Nocny Łowca"]);
  assert.deepEqual(w.akcje.map(a => [a.nazwa, a.koszt]), [["Schwytanie", "reakcja"], ["Rozszarpanie", "akcja Ataku"]]);
  // Hiena: dwie akcje w jednej ramce.
  assert.deepEqual(bestia("Hiena").akcje.map(a => [a.nazwa, a.koszt]), [["Schwytanie", "reakcja"], ["Rozszarpanie", "akcja Interakcji"]]);
  const b = bestia("Bazyliszek");
  assert.equal(b.grupa, "Odmieńce");
  assert.deepEqual([b.blok.pancerz, b.blok.odpornosc, b.blok.zycie], [2, 2, 49]);
  assert.deepEqual(b.akcje.map(a => a.koszt), ["akcja Ataku", "akcja Ataku", "akcja Ataku"]);
  for (const x of bestie) for (const c of [...x.cechy, ...x.akcje]) assert.ok(c.opis.length, `${x.nazwa}: ${c.nazwa}`);
});

test("bestie ze strony: szkielet buduje się, akcje stają się przyciskami", () => {
  const d = dokument("bestiariusz/psowate/hiena.md", rozbierz(plikBestii(bestia("Hiena"))));
  assert.equal(d.type, "bestia");
  assert.equal(d.system.atrybuty.sila.wartosc, 4);
  const akcje = d.items.filter(i => i.system.rodzaj === "akcja");
  assert.deepEqual(akcje.map(i => i.system.kosztAkcji), ["reakcja", "akcja Interakcji"]);
  assert.match(akcje[0].system.opis, /^<p><strong>Reakcja\.<\/strong>/);
  const lista = zdolnosciPostaci({ items: d.items.map((i, n) => ({ ...i, id: `i${n}` })) });
  assert.deepEqual(lista.map(z => [z.nazwa, z.koszt.rodzaj, z.koszt.nazwa]), [["Schwytanie", "reakcja", ""], ["Rozszarpanie", "akcja", "Interakcji"]]);
  // Bloki niezgodne z zasadami liczenia: zgłoszone w docs/PYTANIA-DO-AUTORA.md.
  const zle = bestie.filter(x => bladBestii(x)).map(x => x.nazwa);
  assert.deepEqual(zle, ["Utopiec", "Dorosła Kikimora", "Królowa Kikimor"]);
});

test("bestie ze strony: wybór i zapis bez nadpisywania", t => {
  assert.deepEqual(wybierz(bestie, { grupy: ["odmience"] }).map(b => b.nazwa), ["Bazyliszek"]);
  assert.deepEqual(wybierz(bestie, { nazwy: ["hiena", "Wilk Alfa"] }).map(b => b.nazwa), ["Hiena", "Wilk Alfa"]);
  const dir = katalog(t);
  fs.writeFileSync(path.join(dir, "wilk.md"), "---\ntyp: \"bestia\"\nnazwa: \"Wilk\"\n---\n");
  const r = zapiszBestie(wybierz(bestie, { nazwy: ["Wilk", "Hiena"] }), dir);
  assert.deepEqual(r.zapisane, ["psowate/hiena.md"]);
  assert.deepEqual(r.pominiete, ["Wilk: już jest"]);
  assert.deepEqual(r.bledy, []);
  fs.writeFileSync(path.join(dir, "psowate", "hiena.md"), "zmienione");
  const r2 = zapiszBestie(wybierz(bestie, { nazwy: ["Hiena"] }), dir);
  assert.deepEqual(r2.zapisane, []);
  assert.equal(fs.readFileSync(path.join(dir, "psowate", "hiena.md"), "utf8"), "zmienione");
  // Ta sama nazwa w innym pliku (inny folder) też blokuje zapis.
  fs.mkdirSync(path.join(dir, "inne"));
  fs.writeFileSync(path.join(dir, "inne", "pies.md"), "---\ntyp: \"bestia\"\nnazwa: \"Pies\"\n---\n");
  assert.deepEqual(zapiszBestie(wybierz(bestie, { nazwy: ["Pies"] }), dir).zapisane, []);
});
