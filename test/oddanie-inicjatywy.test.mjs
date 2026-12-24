// Oddanie inicjatywy w trackerze walki (partia 6.7 w docs/PODRECZNIK-STAN.md): kolejność, wybór celu i przebieg tur.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { porownajInicjatywe, aktywneOddanie, turaCzeka, kolejnoscZOddaniem, celeOddania, mozeOddacZa, celOddania, przedOddaniem } from "../module/rules/inicjatywa.mjs";
import { WYWOLANIA } from "../module/config.mjs";

const KORZEN = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// Tryb „podręcznik”: wynik, Intuicja, Zręczność, los; tryb „roll20”: jak domyślnie w Foundry (wynik malejąco, potem id).
const podrecznik = (a, b) => porownajInicjatywe(a, b);
const roll20 = (a, b) => (b.inicjatywa - a.inicjatywa) || (a.id > b.id ? 1 : -1);
const u = (id, inicjatywa, oddanie = null, reszta = {}) => ({ id, inicjatywa, intuicja: 0, zrecznosc: 0, los: 0, oddanie, ...reszta });

test("bez oddań kolejność jest zwykła w obu trybach", () => {
  const lista = [u("c", 5), u("a", 20), u("b", 12)];
  assert.deepEqual(kolejnoscZOddaniem(lista, podrecznik), ["a", "b", "c"]);
  assert.deepEqual(kolejnoscZOddaniem(lista, roll20), ["a", "b", "c"]);
  // Remis w trybie podręcznika: wyższa Intuicja.
  assert.deepEqual(kolejnoscZOddaniem([u("x", 10), u("y", 10, null, { intuicja: 3 })], podrecznik), ["y", "x"]);
});

test("oddający staje zaraz za wybraną postacią, liczba inicjatywy się nie zmienia (oba tryby)", () => {
  const lista = [u("a", 20, { za: "c" }), u("b", 12), u("c", 9.5), u("d", 3)];
  assert.deepEqual(kolejnoscZOddaniem(lista, podrecznik), ["b", "c", "a", "d"]);
  assert.deepEqual(kolejnoscZOddaniem(lista, roll20), ["b", "c", "a", "d"]);
  assert.equal(lista[0].inicjatywa, 20);
});

test("druga tura bestii zostaje na swoim miejscu, gdy pierwsza oddaje inicjatywę", () => {
  // Bestia: 20 i 10 (druga tura o 10 mniej). Pierwsza tura za X (15): X, bestia, bestia (druga), Y.
  const lista = [u("b1", 20, { za: "x" }), u("x", 15), u("b2", 10), u("y", 5)];
  assert.deepEqual(kolejnoscZOddaniem(lista, podrecznik), ["x", "b1", "b2", "y"]);
  // Druga tura też może oddać: za Y.
  assert.deepEqual(kolejnoscZOddaniem([u("b1", 20), u("x", 15), u("b2", 10, { za: "y" }), u("y", 5)], podrecznik), ["b1", "x", "y", "b2"]);
});

test("łańcuch oddań: A za B, potem B za C daje C, B, A; kilku za tym samym celem w zwykłej kolejności", () => {
  assert.deepEqual(kolejnoscZOddaniem([u("a", 20, { za: "b" }), u("b", 15, { za: "c" }), u("c", 10), u("d", 5)], podrecznik), ["c", "b", "a", "d"]);
  assert.deepEqual(kolejnoscZOddaniem([u("a", 20, { za: "d" }), u("b", 15, { za: "d" }), u("c", 10), u("d", 5)], podrecznik), ["c", "d", "a", "b"]);
});

test("pętla oddań nie psuje kolejności; oddanie za samego siebie nic nie zmienia", () => {
  // A za B i B za A: obaj zostają na miejscach; C za A działa.
  assert.deepEqual(kolejnoscZOddaniem([u("a", 20, { za: "b" }), u("b", 15, { za: "a" }), u("c", 30, { za: "a" })], podrecznik), ["a", "c", "b"]);
  assert.deepEqual(kolejnoscZOddaniem([u("a", 20, { za: "a" }), u("b", 15)], podrecznik), ["a", "b"]);
});

test("wybranego usunięto z walki: oddający staje za ostatnim z tych, którzy byli przed nim, a nie przed bieżącą turą", () => {
  // A(20), B(15), C(10), D(5); A oddał za C (przed: B, C). Kolejka B, C, A, D; trwa tura B i C znika.
  const flaga = { za: "c", przed: ["b", "c"] };
  assert.deepEqual(kolejnoscZOddaniem([u("a", 20, flaga), u("b", 15), u("c", 10), u("d", 5)], podrecznik), ["b", "c", "a", "d"]);
  assert.deepEqual(kolejnoscZOddaniem([u("a", 20, flaga), u("b", 15), u("d", 5)], podrecznik), ["b", "a", "d"]);
  // Nie ma ani B, ani C: zwykłe miejsce A to i tak tuż przed D.
  assert.deepEqual(kolejnoscZOddaniem([u("a", 20, flaga), u("d", 5)], podrecznik), ["a", "d"]);
  assert.equal(celOddania(flaga, new Set(["a", "b", "d"]), "a"), "b");
  assert.equal(celOddania(flaga, new Set(["a", "c"]), "a"), "c");
  assert.equal(celOddania({ za: "c" }, new Set(["a"]), "a"), null);
  assert.equal(celOddania(null, new Set(["a"])), null);
  assert.deepEqual(przedOddaniem(["a", "b", "c", "d"], 0, "c"), ["b", "c"]);
  assert.deepEqual(przedOddaniem(["a", "b", "c", "d"], 0, "x"), ["x"]);
});

test("flaga działa tylko w swojej rundzie: w następnej postać wraca na miejsce według rzutu", () => {
  const flaga = { za: "c", runda: 2, etap: "wrocil" };
  assert.equal(aktywneOddanie(flaga, 2), flaga);
  assert.equal(aktywneOddanie(flaga, 3), null);
  assert.equal(aktywneOddanie(null, 2), null);
  assert.equal(aktywneOddanie({ runda: 2 }, 2), null);
  const lista = runda => [u("a", 20, aktywneOddanie(flaga, runda)), u("b", 12), u("c", 9)];
  assert.deepEqual(kolejnoscZOddaniem(lista(2), podrecznik), ["b", "c", "a"]);
  assert.deepEqual(kolejnoscZOddaniem(lista(3), podrecznik), ["a", "b", "c"]);
});

test("tura czeka tylko w etapie „oddane” w tej rundzie", () => {
  assert.equal(turaCzeka({ za: "c", runda: 1, etap: "oddane" }, 1), true);
  assert.equal(turaCzeka({ za: "c", runda: 1, etap: "wrocil" }, 1), false);
  assert.equal(turaCzeka({ za: "c", runda: 1, etap: "oddane" }, 2), false);
  assert.equal(turaCzeka(undefined, 1), false);
});

test("cele oddania: tylko po bieżącym, przed jego drugą turą, bez pokonanych i bez pętli", () => {
  const k = (id, aktor, reszta = {}) => ({ id, aktor, ...reszta });
  const kolejka = [k("x", "tx"), k("b1", "tb"), k("y", "ty"), k("z", "tz", { pokonany: true }), k("w", "tw"), k("b2", "tb"), k("v", "tv")];
  assert.deepEqual(celeOddania(kolejka, 1), ["y", "w"]);
  assert.deepEqual(celeOddania(kolejka, 0), ["b1", "y", "w", "b2", "v"]);
  assert.deepEqual(celeOddania(kolejka, 6), [], "ostatni w rundzie nie ma komu oddać");
  assert.deepEqual(celeOddania(kolejka, 9), []);
  // A oddał za B, teraz tura B: B nie może oddać za A (pętla), za C może.
  const poOddaniu = [k("b", "tb"), k("a", "ta", { oddanie: { za: "b" } }), k("c", "tc")];
  assert.deepEqual(celeOddania(poOddaniu, 0), ["c"]);
  assert.equal(mozeOddacZa(poOddaniu, 0, "a"), false);
  assert.equal(mozeOddacZa(poOddaniu, 0, "c"), true);
});

test("cele oddania: łańcuch nie przenosi bestii za jej drugą turę", () => {
  // B1(20), X(15), B2(10), Y(3). B1 oddał za X: X, B1, B2, Y. Teraz tura X: za Y pociągnęłoby B1 za B2.
  const kolejka = [{ id: "x", aktor: "tx" }, { id: "b1", aktor: "tb", oddanie: { za: "x" } }, { id: "b2", aktor: "tb" }, { id: "y", aktor: "ty" }];
  assert.deepEqual(celeOddania(kolejka, 0), []);
  assert.equal(mozeOddacZa(kolejka, 0, "y"), false);
  // Bez łańcucha X może oddać za Y.
  assert.deepEqual(celeOddania([{ id: "x", aktor: "tx" }, { id: "b2", aktor: "tb" }, { id: "y", aktor: "ty" }], 0), ["b2", "y"]);
});

/*
 * Przebieg tur jak w Foundry v14 (client/documents/combat.mjs): „następna tura” kończy bieżącą i zaczyna następną,
 * nowa runda zaczyna od numeru 0 po ponownym sortowaniu (walka.mjs → _onUpdate), a zmiana kolejności przy tym samym
 * numerze tury (oddanie zapisane z combatTurn) kończy turę dawnego uczestnika i zaczyna turę nowego.
 * Liczymy prawdziwe początki (odnowienie Akcji) i końce (Krwawienie) każdego uczestnika w rundzie.
 */
function symulacja(lista, porownaj) {
  lista = [...lista];
  const flagi = new Map();
  const st = { runda: 1, tura: 0, poczatki: {}, konce: {}, przebieg: [] };
  const kolejnosc = () => kolejnoscZOddaniem(lista.map(x => ({ ...x, oddanie: aktywneOddanie(flagi.get(x.id), st.runda) })), porownaj);
  let tury = kolejnosc();
  const poczatek = id => {
    const f = flagi.get(id);
    if (turaCzeka(f, st.runda)) { flagi.set(id, { ...f, etap: "wrocil" }); st.przebieg.push(`${id}:powrot`); return; }
    st.poczatki[id] = (st.poczatki[id] ?? 0) + 1;
    st.przebieg.push(`${id}:start`);
  };
  const koniec = id => {
    if (turaCzeka(flagi.get(id), st.runda)) { st.przebieg.push(`${id}:czeka`); return; }
    st.konce[id] = (st.konce[id] ?? 0) + 1;
    st.przebieg.push(`${id}:koniec`);
  };
  poczatek(tury[0]);
  return {
    st, flagi,
    get tury() { return tury; },
    oddaj(cel) {
      const id = tury[st.tura];
      assert.ok(mozeOddacZa(tury.map(t => ({ id: t, aktor: lista.find(x => x.id === t).aktor ?? t, oddanie: aktywneOddanie(flagi.get(t), st.runda) })), st.tura, cel), `${id} za ${cel}`);
      flagi.set(id, { za: cel, przed: przedOddaniem(tury, st.tura, cel), runda: st.runda, etap: "oddane" });
      tury = kolejnosc();
      if (tury[st.tura] !== id) { koniec(id); poczatek(tury[st.tura]); }
    },
    // Usunięcie uczestnika jak w Foundry (Combatant._preDeleteOperation): bieżący zostaje bieżącym bez zdarzeń; gdy
    // znika bieżący, turę dostaje następny, który przeżył (w starej kolejce), ze zdarzeniem początku tury.
    usun(id) {
      const stare = tury;
      const biezacy = stare[st.tura];
      lista = lista.filter(x => x.id !== id);
      tury = kolejnosc();
      if (biezacy !== id) { st.tura = tury.indexOf(biezacy); return; }
      const nastepny = stare.slice(st.tura + 1).find(t => t !== id);
      st.tura = Math.max(0, tury.indexOf(nastepny));
      poczatek(tury[st.tura]);
    },
    // Nowa runda w środku rundy jak w EleoraCombat.nextRound: najpierw tura ostatniego (pominięci dostają zdarzenia),
    // potem zmiana rundy w zwykłej kolejce.
    nowaRunda() {
      while (st.tura < tury.length - 1) { koniec(tury[st.tura]); st.tura++; poczatek(tury[st.tura]); }
      this.dalej();
    },
    dalej() {
      koniec(tury[st.tura]);
      if (st.tura + 1 < tury.length) st.tura++;
      else { st.runda++; st.tura = 0; tury = kolejnosc(); st.poczatki = {}; st.konce = {}; }
      poczatek(tury[st.tura]);
    }
  };
}

test("przebieg tur: oddający ma jeden początek i jeden koniec tury w rundzie, w następnej wraca na miejsce", () => {
  for (const porownaj of [podrecznik, roll20]) {
    const s = symulacja([u("a", 20), u("b", 15), u("c", 10)], porownaj);
    s.oddaj("b");
    assert.deepEqual(s.tury, ["b", "a", "c"]);
    s.dalej(); // koniec B, powrót A
    s.dalej(); // koniec A, start C
    assert.deepEqual(s.st.przebieg, ["a:start", "a:czeka", "b:start", "b:koniec", "a:powrot", "a:koniec", "c:start"]);
    assert.deepEqual(s.st.poczatki, { a: 1, b: 1, c: 1 });
    assert.deepEqual(s.st.konce, { a: 1, b: 1 });
    s.dalej(); // nowa runda
    assert.deepEqual(s.tury, ["a", "b", "c"]);
    assert.equal(s.st.runda, 2);
    assert.deepEqual(s.st.poczatki, { a: 1 });
  }
});

test("przebieg tur: łańcuch oddań i druga tura bestii", () => {
  // A za B, potem B za C: C, B, A. Każdy jeden początek i jeden koniec.
  const s = symulacja([u("a", 20), u("b", 15), u("c", 10), u("d", 5)], podrecznik);
  s.oddaj("b");
  s.oddaj("c");
  assert.deepEqual(s.tury, ["c", "b", "a", "d"]);
  s.dalej(); s.dalej(); s.dalej();
  assert.deepEqual(s.st.poczatki, { a: 1, b: 1, c: 1, d: 1 });
  assert.deepEqual(s.st.konce, { a: 1, b: 1, c: 1 });
  assert.equal(s.tury[s.st.tura], "d");

  // Bestia z dwiema turami: pierwsza oddaje za X, druga zostaje po niej; obie tury liczą się osobno.
  const b = symulacja([u("b1", 20, null, { aktor: "tb" }), u("x", 15), u("b2", 10, null, { aktor: "tb" }), u("y", 5)], podrecznik);
  b.oddaj("x");
  assert.deepEqual(b.tury, ["x", "b1", "b2", "y"]);
  b.dalej(); b.dalej(); b.dalej();
  assert.deepEqual(b.st.poczatki, { b1: 1, x: 1, b2: 1, y: 1 });
  assert.deepEqual(b.st.konce, { b1: 1, x: 1, b2: 1 });
});

test("przebieg tur: usunięcie wybranego (także w jego turze) nie zabiera reszty tury oddającemu", () => {
  // A(20), B(15), C(10), D(5); A za C. W turze B znika C: A zostaje za B i dokańcza turę.
  const s = symulacja([u("a", 20), u("b", 15), u("c", 10), u("d", 5)], podrecznik);
  s.oddaj("c");
  assert.deepEqual(s.tury, ["b", "c", "a", "d"]);
  s.usun("c");
  assert.deepEqual(s.tury, ["b", "a", "d"]);
  s.dalej(); s.dalej();
  assert.deepEqual(s.st.poczatki, { a: 1, b: 1, d: 1 });
  assert.deepEqual(s.st.konce, { a: 1, b: 1 });

  // C znika we własnej turze: turę dostaje A (powrót), nikt nie ma drugiego początku.
  const t = symulacja([u("a", 20), u("b", 15), u("c", 10), u("d", 5)], podrecznik);
  t.oddaj("c");
  t.dalej();
  assert.equal(t.tury[t.st.tura], "c");
  t.usun("c");
  assert.equal(t.tury[t.st.tura], "a");
  t.dalej();
  assert.deepEqual(t.st.poczatki, { a: 1, b: 1, c: 1, d: 1 });
  assert.deepEqual(t.st.konce, { a: 1, b: 1 });
});

test("przebieg tur: MG przechodzi do następnej rundy, gdy ktoś czeka po oddaniu", () => {
  const s = symulacja([u("a", 20), u("b", 15), u("c", 10), u("d", 5)], podrecznik);
  s.oddaj("c"); // B, C, A, D; trwa tura B
  s.nowaRunda();
  assert.equal(s.st.runda, 2);
  assert.deepEqual(s.tury, ["a", "b", "c", "d"]);
  // W rundzie 1 każdy miał jeden początek i jeden koniec (sprawdzone na przebiegu).
  const r1 = s.st.przebieg.slice(0, s.st.przebieg.lastIndexOf("a:start"));
  for (const id of ["a", "b", "c", "d"]) {
    assert.equal(r1.filter(x => x === `${id}:start`).length, 1, `${id} początek`);
    assert.equal(r1.filter(x => x === `${id}:koniec`).length, 1, `${id} koniec`);
  }
});

test("lista akcji, tracker i treść: wywołanie, napisy i dopisek", () => {
  assert.ok("oddanieInicjatywy" in WYWOLANIA);
  const czytaj = p => fs.readFileSync(path.join(KORZEN, p), "utf8");
  assert.match(czytaj("content/akcje/oddanie-inicjatywy.md"), /wywolanie: oddanieInicjatywy/);
  assert.match(czytaj("module/walka/zdolnosci.mjs"), /case "oddanieInicjatywy"/);
  const pl = JSON.parse(czytaj("lang/pl.json"));
  const kod = ["module/walka/oddanie.mjs", "module/walka/walka.mjs", "module/walka/zdolnosci.mjs"].map(czytaj).join("\n");
  const klucze = [...new Set([...kod.matchAll(/EL\.Oddanie\.([A-Za-z]+)/g)].map(m => m[1]))];
  assert.ok(klucze.length >= 8);
  for (const k of klucze) assert.equal(typeof pl.EL.Oddanie[k], "string", `brak EL.Oddanie.${k}`);
  assert.equal(typeof pl.EL.Zdolnosc.wywolanie.oddanieInicjatywy, "string");
});
