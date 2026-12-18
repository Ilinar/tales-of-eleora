import { test } from "node:test";
import assert from "node:assert/strict";
import {
  maCzasowy, poTurze, celeNakladania, efektyRzucajacego, listaNakladania, kluczNalozenia, stanyEfektu, zmienListeStanow, rozlozPoziom
} from "../module/rules/efekty-czasowe.mjs";
import { STANY } from "../module/config.mjs";
import { efektyAtutow, premieStatystyk } from "../module/rules/atuty.mjs";

test("efekt na 2 tury: znika po drugiej turze celu", () => {
  const po1 = poTurze({ tury: 2 });
  assert.deepEqual(po1, { tury: 1, swiezy: false });
  assert.equal(poTurze(po1), "minal");
  assert.equal(poTurze({ tury: 0 }), "bezZmian", "0 = bez limitu");
});

test("efekt nałożony w swojej turze nie traci tej tury", () => {
  const po1 = poTurze({ tury: 1, swiezy: true });
  assert.deepEqual(po1, { tury: 1, swiezy: false });
  assert.equal(poTurze(po1), "minal");
});

test("cele: tylko po udanym teście, wygranym sporze albo trafieniu", () => {
  const cele = [{ aktor: "A", nazwa: "A" }, { aktor: "B", nazwa: "B" }];
  assert.equal(celeNakladania({ zdany: true }, cele).length, 2);
  assert.equal(celeNakladania({ zdany: false }, cele).length, 0);
  assert.deepEqual(celeNakladania({ zdany: true, spor: [{ aktor: "A", wygrany: false }, { aktor: "B", wygrany: true }] }, cele).map(c => c.aktor), ["B"]);
  assert.deepEqual(celeNakladania({ zdany: true, atak: [{ aktor: "A", trafiony: true }] }, cele).map(c => c.aktor), ["A"]);
});

test("efekt −4 Obrony liczy się jak atut, wyłączony nie działa", () => {
  const efekt = aktywna => ({ name: "Klątwa", type: "efekt", system: { aktywna, efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: -4 }] } });
  assert.deepEqual(premieStatystyk(efektyAtutow([efekt(true), efekt(false)])), { obrona: -4 });
  assert.equal(maCzasowy({ efekty: [], stany: [] }), false);
  assert.equal(maCzasowy({ efekty: [], stany: [{ stan: "krwawienie", poziom: 1 }] }), true);
  assert.equal(maCzasowy(undefined), false);
});

test("mnożnik atrybutu liczy się z rzucającego i zapisuje jako stała wartość", () => {
  const e = (wartosc, naPoziom = "") => ({ rodzaj: "statystyka", cel: "obrona", wartosc, naPoziom });
  assert.deepEqual(efektyRzucajacego([e(-1, "charyzma"), e(-4), e(2, "sila")], { charyzma: 3, sila: 0 }), [e(-3), e(-4)]);
});

test("stany efektu: limit poziomu, wyłączony nie daje nic, Krwawienie pominięte", () => {
  const stany = [{ stan: "zmrozenie", poziom: 2 }, { stan: "zmrozenie", poziom: 2 }, { stan: "krwawienie", poziom: 1 }, { stan: "oslepienie", poziom: 5 }, { stan: "brak", poziom: 1 }];
  assert.deepEqual(stanyEfektu({ aktywna: true, stany }, STANY), { zmrozenie: 3, oslepienie: 1 });
  assert.deepEqual(stanyEfektu({ aktywna: false, stany }, STANY), {});
  assert.deepEqual(stanyEfektu({}, STANY), {});
  assert.deepEqual(zmienListeStanow(stany.slice(0, 3), "zmrozenie", 1), [{ stan: "krwawienie", poziom: 1 }, { stan: "zmrozenie", poziom: 1 }]);
  assert.deepEqual(zmienListeStanow([{ stan: "szal", poziom: 1 }], "szal", 0), []);
});

test("zmiana poziomu stanu z kilku źródeł: rośnie ręczny, maleje najpierw ręczny, potem efekt, który skończy się wcześniej", () => {
  const zrodla = { reczny: 1, zEfektow: [{ id: "bezLimitu", poziom: 1, tury: 0 }, { id: "dlugi", poziom: 1, tury: 5 }, { id: "krotki", poziom: 2, tury: 1 }] };
  assert.deepEqual(rozlozPoziom(zrodla, 6), { reczny: 2, zEfektow: [] });
  assert.deepEqual(rozlozPoziom(zrodla, 4), { reczny: 0, zEfektow: [] });
  assert.deepEqual(rozlozPoziom(zrodla, 3), { reczny: 0, zEfektow: [{ id: "krotki", poziom: 1 }] });
  assert.deepEqual(rozlozPoziom(zrodla, 1), { reczny: 0, zEfektow: [{ id: "krotki", poziom: 0 }, { id: "dlugi", poziom: 0 }] });
  assert.equal(rozlozPoziom(zrodla, 0).zEfektow.length, 3);
});

test("efekt broni: dopiero od progu obrażeń", () => {
  const cele = [{ aktor: "A" }, { aktor: "B" }];
  const atak = [{ aktor: "A", trafiony: true, obrazenia: 3 }, { aktor: "B", trafiony: true, obrazenia: 4 }];
  assert.deepEqual(celeNakladania({ zdany: true, atak, prog: 4 }, cele).map(c => c.aktor), ["B"]);
  assert.equal(celeNakladania({ zdany: true, atak, prog: 0 }, cele).length, 2);
});

test("karta z kilkoma efektami i starsza z jednym", () => {
  const d = { nazwa: "x" };
  assert.deepEqual(listaNakladania(d), [d]);
  assert.deepEqual(listaNakladania([d, d]), [d, d]);
  assert.deepEqual(listaNakladania(null), []);
  assert.equal(kluczNalozenia("Actor.a"), "Actor.a");
  assert.notEqual(kluczNalozenia("Actor.a", 1), kluczNalozenia("Actor.a", 0));
});
