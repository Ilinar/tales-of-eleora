// Zatrucie z preparatów przy „Nałóż” (partia 4.10q w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { zatrucieReceptury } from "../module/rules/efekty-czasowe.mjs";
import { efektyAtutow } from "../module/rules/atuty.mjs";
import { oczekiwaneZdolnosci } from "../module/rules/rozwoj.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const mniej = (wartosc = 1, e = {}) => ({ rodzaj: "statystyka", cel: "zatrucieMikstur", wartosc, zawsze: true, ...e });

test("Zatrucie receptury: pole „zatrucie”, przy miksturze i maści mniej o efekty używającego, nie poniżej 0", () => {
  assert.equal(zatrucieReceptury({ rodzaj: "mikstura", zatrucie: 2 }), 2);
  assert.equal(zatrucieReceptury({ rodzaj: "mikstura", zatrucie: 2 }, [mniej()]), 1);
  assert.equal(zatrucieReceptury({ rodzaj: "masc", zatrucie: 2 }, [mniej(), mniej()]), 0);
  assert.equal(zatrucieReceptury({ rodzaj: "masc", zatrucie: 1 }, [mniej(3)]), 0);
  // Efekt wyłączony przełącznikiem sytuacji się nie liczy.
  assert.equal(zatrucieReceptury({ rodzaj: "masc", zatrucie: 2 }, [mniej(1, { zawsze: false })]), 2);
  // Pył i trucizna: mniejsze Zatrucie dotyczy tylko mikstur i maści.
  assert.equal(zatrucieReceptury({ rodzaj: "pyl", zatrucie: 3 }, [mniej()]), 3);
  assert.equal(zatrucieReceptury({ rodzaj: "trucizna", zatrucie: 2 }, [mniej()]), 2);
  // Oliwa zatruwa na początku tury Podpalonego, nie przy „Nałóż”.
  assert.equal(zatrucieReceptury({ rodzaj: "oliwa", zatrucie: 2 }), 0);
  assert.equal(zatrucieReceptury({ rodzaj: "mikstura", zatrucie: 0 }), 0);
  assert.equal(zatrucieReceptury({}), 0);
});

test("treść: Perfekcyjne Podanie i Medycyna Węża zmniejszają Zatrucie mikstur i maści o 1", () => {
  const medyk = { id: "m", ...tresc("archetypy/alchemik/medyk-bojowy.md") };
  const zdolnosc = (typ, poziom) => oczekiwaneZdolnosci([{ archetyp: null, typ, poziom }])
    .find(z => z.poziom === poziom);
  const efektyZ = z => efektyAtutow([{ type: "zdolnosc", name: z.nazwa, system: { ...z, aktywna: true } }]);
  const p9 = zdolnosc(medyk, 9);
  assert.equal(p9.nazwa, "Perfekcyjne Podanie");
  assert.equal(zatrucieReceptury({ rodzaj: "mikstura", zatrucie: 2 }, efektyZ(p9)), 1);
  assert.equal(zatrucieReceptury({ rodzaj: "mikstura", zatrucie: 2 }, efektyZ(zdolnosc(medyk, 8) ?? { efekty: [] })), 2);

  const mazari = { id: "z", ...tresc("archetypy/alchemik/mazari.md") };
  mazari.system.droga = "Wąż";
  const w10 = zdolnosc(mazari, 10);
  assert.equal(w10.nazwa, "Medycyna Węża (Wąż)");
  assert.equal(zatrucieReceptury({ rodzaj: "masc", zatrucie: 1 }, efektyZ(w10)), 0);
  mazari.system.droga = "Żmija";
  assert.equal(zatrucieReceptury({ rodzaj: "masc", zatrucie: 1 }, efektyZ(zdolnosc(mazari, 10))), 1);

  for (const plik of ["archetypy/alchemik/medyk-bojowy.md", "archetypy/alchemik/mazari.md"]) {
    assert.doesNotMatch(fs.readFileSync(path.join(TRESC, plik), "utf8"), /Gdy dopisujesz (postaci )?Zatrucie/);
  }
});

test("„statystyka: zatrucieMikstur” nie działa w efekcie nakładanym na cel", () => {
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X",
    czasowy: { tury: 1, efekty: [{ statystyka: "zatrucieMikstur", wartosc: 1 }] } }, opis: "" }), /zatrucieMikstur.*nie w efekcie nakładanym/);
  const d = dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [{ statystyka: "zatrucieMikstur", wartosc: 1 }] }, opis: "" });
  assert.deepEqual(d.system.efekty.map(e => [e.rodzaj, e.cel, e.wartosc]), [["statystyka", "zatrucieMikstur", 1]]);
});
