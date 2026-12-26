// Trening w Oknie: zniżka PD z testu i jej rozliczenie z darmowym poziomem.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { znizkaTreningu, zebranaZnizka, dopiszZnizke, celeTreningu, pdNaPoziom, treningNauki } from "../module/rules/trening.mjs";
import { kosztPoziomu, kosztNastepnegoPoziomu, limitZnizki, rabatyTreningu, kosztPostaci, zmianyKosztu } from "../module/rules/rozwoj.mjs";

const KORZEN = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const darmowy = umiejetnosc => ({ rodzaj: "kosztRozwoju", cel: "darmowyPoziom", wartosc: 1, umiejetnosc });
const zdolnosc = (umiejetnosc, poziom) => ({ type: "zdolnosc", system: { efekty: [darmowy("bojowa")], wybor: [{ umiejetnosc, poziom }] } });
const grupa = (w, klucz) => w.grupy.find(g => g.klucz === klucz);

test("koszt jednego poziomu: umiejętność 5 × poziom, atrybut 10 × (Wola 20 ×), zmiany z atutów, poziomy darmowe 0", () => {
  assert.equal(kosztNastepnegoPoziomu("umiejetnosc", "atletyka", 3), 20);
  assert.equal(kosztNastepnegoPoziomu("atrybut", "krzepa", 2), 30);
  assert.equal(kosztNastepnegoPoziomu("atrybut", "wola", 2), 60);
  assert.equal(kosztPoziomu("atrybut", "krzepa", 1), 0, "atrybut 1 postać ma za darmo");
  assert.equal(kosztPoziomu("umiejetnosc", "atletyka", 2, { startowy: 2 }), 0, "poziom startowy");
  // Delikatny (+5 PD za Krzepę), Łabędzia Krew (Intuicja 5 × nowy poziom), +5 PD za nową umiejętność.
  const zmiany = zmianyKosztu([{ rodzaj: "kosztRozwoju", cel: "krzepa", wartosc: 5 }, { rodzaj: "kosztRozwoju", cel: "intuicja", wartosc: 0, mnoznik: 5 },
    { rodzaj: "kosztRozwoju", cel: "nowaUmiejetnosc", wartosc: 5 }]);
  assert.equal(kosztNastepnegoPoziomu("atrybut", "krzepa", 2, { zmiany }), 35);
  assert.equal(kosztNastepnegoPoziomu("atrybut", "intuicja", 2, { zmiany }), 15);
  assert.equal(kosztNastepnegoPoziomu("umiejetnosc", "atletyka", 0, { zmiany }), 10);
  assert.equal(kosztNastepnegoPoziomu("umiejetnosc", "atletyka", 1, { zmiany }), 10, "dopłata tylko za pierwszy poziom");
});

test("zniżka: 1 PD za sukces, 0 sukcesów to nieudany trening, koszt nie spada poniżej połowy (w górę)", () => {
  assert.equal(limitZnizki(20), 10);
  assert.equal(limitZnizki(15), 7, "15 PD: koszt najmniej 8");
  assert.deepEqual(znizkaTreningu({ koszt: 20, dotychczas: 3, sukcesy: 4 }), { udany: true, ile: 4, razem: 7, limit: 10 });
  assert.deepEqual(znizkaTreningu({ koszt: 20, dotychczas: 3, sukcesy: 0 }), { udany: false, ile: 0, razem: 3, limit: 10 });
  assert.deepEqual(znizkaTreningu({ koszt: 20, dotychczas: 8, sukcesy: 5 }), { udany: true, ile: 2, razem: 10, limit: 10 });
  assert.deepEqual(znizkaTreningu({ koszt: 20, dotychczas: 10, sukcesy: 3 }), { udany: true, ile: 0, razem: 10, limit: 10 });
  // Krytyczna porażka daje ujemne sukcesy: to też nieudany trening.
  assert.equal(znizkaTreningu({ koszt: 20, sukcesy: -1 }).udany, false);
});

test("flaga treningi: jeden wpis na cel i poziom, odjęcie do zera usuwa wpis", () => {
  const cel = { rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 4 };
  let t = dopiszZnizke([], cel, 3);
  t = dopiszZnizke(t, cel, 4);
  t = dopiszZnizke(t, { ...cel, poziom: 5 }, 2);
  assert.equal(t.length, 2);
  assert.equal(zebranaZnizka(t, cel), 7);
  assert.equal(zebranaZnizka(t, { ...cel, rodzaj: "atrybut" }), 0);
  assert.deepEqual(dopiszZnizke(t, cel, -7), [{ ...cel, poziom: 5, pd: 2 }]);
});

test("cele okna: następny poziom, koszt, zebrana zniżka i limit; poziomy bez kosztu odpadają", () => {
  const cele = celeTreningu({ atrybuty: { krzepa: { wartosc: 2 } }, umiejetnosci: { atletyka: { poziom: 3 }, blef: { poziom: 0 } },
    startowe: { blef: 1 }, treningi: [{ rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 4, pd: 3 }] });
  assert.deepEqual(cele, [
    { rodzaj: "atrybut", klucz: "krzepa", obecny: 2, poziom: 3, koszt: 30, limit: 15, zebrane: 0, brakuje: 0 },
    { rodzaj: "umiejetnosc", klucz: "atletyka", obecny: 3, poziom: 4, koszt: 20, limit: 10, zebrane: 3, brakuje: 0 }
  ]);
});

test("koszt PD: zniżka działa dopiero na zdobytym poziomie i najwyżej do połowy jego kosztu", () => {
  const treningi = [{ rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 4, pd: 7 }, { rodzaj: "atrybut", klucz: "krzepa", poziom: 3, pd: 20 }];
  const koszt = (atletyka, krzepa) => kosztPostaci({ atrybuty: { krzepa: { wartosc: krzepa } }, umiejetnosci: { atletyka: { poziom: atletyka } }, treningi });
  // Trening przed zdobyciem poziomu: zniżka czeka.
  assert.equal(grupa(koszt(3, 2), "umiejetnosci").razem, 30);
  assert.equal(grupa(koszt(3, 2), "atrybuty").razem, 20);
  // Atletyka 4 (5 + 10 + 15 + 20 = 50) − 7; Krzepa 3 (20 + 30 = 50) − najwyżej 15.
  const w = koszt(4, 3);
  assert.equal(grupa(w, "umiejetnosci").razem, 43);
  assert.equal(grupa(w, "atrybuty").razem, 35);
  assert.equal(grupa(w, "umiejetnosci").pozycje[0].trening, 7);
  assert.equal(grupa(w, "atrybuty").pozycje[0].trening, 15);
  // Bez flagi pozycja nie ma pola trening.
  assert.equal(grupa(kosztPostaci({ umiejetnosci: { atletyka: { poziom: 4 } } }), "umiejetnosci").pozycje[0].trening, undefined);
});

test("zniżka z Treningu nie sumuje się z darmowym poziomem (Trening Bojowy, Wzrost Mocy) ani z poziomem startowym", () => {
  const treningi = [{ rodzaj: "umiejetnosc", klucz: "bronLekka", poziom: 3, pd: 7 }];
  const umiejetnosci = { bronLekka: { poziom: 3 } };
  const umiejetnosciPD = przedmioty => grupa(kosztPostaci({ umiejetnosci, przedmioty, treningi }), "umiejetnosci").razem;
  // Bez darmowego poziomu: 30 − 7.
  assert.equal(umiejetnosciPD([]), 23);
  // Poziom 3 z Treningu Bojowego: 30 − 15, zniżka z Treningu przepada (w obu kolejnościach, bo liczy się stan karty).
  assert.equal(umiejetnosciPD([zdolnosc("bronLekka", 3)]), 15);
  // Darmowy poziom 3, a zniżka na poziom 4: obie działają, każda na swoim poziomie.
  const naCzwarty = [{ rodzaj: "umiejetnosc", klucz: "bronLekka", poziom: 4, pd: 10 }];
  assert.equal(grupa(kosztPostaci({ umiejetnosci: { bronLekka: { poziom: 4 } }, przedmioty: [zdolnosc("bronLekka", 3)], treningi: naCzwarty }), "umiejetnosci").razem,
    50 - 15 - 10);
  // Poziom startowy nic nie kosztuje, więc zniżki na niego nie ma.
  assert.deepEqual(rabatyTreningu(treningi, { umiejetnosci, startowe: { bronLekka: 3 } }), { atrybut: {}, umiejetnosc: {} });
  // Darmowy poziom innej umiejętności nie zabiera zniżki.
  assert.equal(umiejetnosciPD([zdolnosc("bronCiezka", 3)]), 23);
});

test("rabatyTreningu odrzuca złe wpisy", () => {
  const umiejetnosci = { atletyka: { poziom: 4 } };
  assert.deepEqual(rabatyTreningu(null, { umiejetnosci }), { atrybut: {}, umiejetnosc: {} });
  assert.deepEqual(rabatyTreningu([{ rodzaj: "cecha", klucz: "atletyka", poziom: 4, pd: 3 }, { rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 4, pd: -3 },
    null], { umiejetnosci }), { atrybut: {}, umiejetnosc: {} });
});

test("interfejs: przycisk w ramce Czas wolny, karta czatu z przyciskiem zniżki i napisy w pl.json", () => {
  const czytaj = p => fs.readFileSync(path.join(KORZEN, p), "utf8");
  assert.match(czytaj("templates/actor/postac.hbs"), /data-akcja="trening"/);
  assert.match(czytaj("templates/czat/karta.hbs"), /data-akcja="trening"/);
  const pl = JSON.parse(czytaj("lang/pl.json"));
  const kod = ["module/walka/okno.mjs", "module/czat/karty.mjs", "templates/czat/karta.hbs", "templates/actor/postac.hbs", "templates/actor/pd.hbs"].map(czytaj).join("\n");
  const klucze = [...new Set([...kod.matchAll(/EL\.(Trening\.[A-Za-z]+|PD\.zTreningu[A-Za-z]*|Praca\.cofnietoSakiewke)/g)].map(m => m[1]))];
  assert.ok(klucze.length > 10);
  for (const k of klucze) assert.equal(typeof k.split(".").reduce((o, x) => o?.[x], pl.EL), "string", `brak EL.${k}`);
});

test("PD na trenowany poziom: cena po zniżce i brakujące PD (ostrzeżenie, nie blokada)", () => {
  assert.deepEqual(pdNaPoziom({ koszt: 20, zebrane: 7, wolne: 10 }), { cena: 13, brakuje: 3 });
  assert.deepEqual(pdNaPoziom({ koszt: 20, zebrane: 10, wolne: 10 }), { cena: 10, brakuje: 0 });
  assert.deepEqual(pdNaPoziom({ koszt: 20, wolne: -5 }), { cena: 20, brakuje: 25 }, "przekroczone PD: brakuje więcej");
  const cele = celeTreningu({ atrybuty: { krzepa: { wartosc: 2 } }, umiejetnosci: { atletyka: { poziom: 3 } },
    treningi: [{ rodzaj: "umiejetnosc", klucz: "atletyka", poziom: 4, pd: 5 }], wolne: 12 });
  assert.equal(cele.find(c => c.klucz === "atletyka").brakuje, 3, "Atletyka 4: 20 PD − 5 zniżki = 15, postać ma 12");
  assert.equal(cele.find(c => c.klucz === "krzepa").brakuje, 18, "Krzepa 3: 30 PD, postać ma 12");
  // Bez wolnych PD (wywołanie bez sprawdzania) nic nie brakuje.
  assert.equal(celeTreningu({ umiejetnosci: { atletyka: { poziom: 3 } } })[0].brakuje, 0);
});

test("Stary: nauka umiejętności od zera wymaga dwóch udanych treningów, dalsze poziomy nie", () => {
  assert.equal(treningNauki({ poziom: 1, udany: true }), "pierwszy");
  assert.equal(treningNauki({ poziom: 1, udany: true, dotychczas: 2 }), "kolejny");
  assert.equal(treningNauki({ poziom: 1, udany: false, dotychczas: 2 }), "", "nieudany trening się nie liczy");
  assert.equal(treningNauki({ poziom: 2, udany: true }), "");
});
