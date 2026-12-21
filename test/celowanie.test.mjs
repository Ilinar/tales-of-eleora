import { test } from "node:test";
import assert from "node:assert/strict";
import { dodajCelowanie, znajdzWpis, premiaAtaku, poAtaku, migrujCelowanie, bezCelu, kosciPrecyzji } from "../module/rules/celowanie.mjs";

const A = { token: "Scene.s.Token.a", aktor: "Actor.x", nazwa: "A" };
const B = { token: "Scene.s.Token.b", aktor: "Actor.x", nazwa: "B" };
const DOWOLNY = { token: "", aktor: "" };

test("celowanie: +1 na wybrany cel, najwyżej 3, osobno dla każdego przeciwnika", () => {
  let l = [];
  for (let i = 0; i < 4; i++) l = dodajCelowanie(l, A);
  l = dodajCelowanie(l, B);
  assert.equal(l.length, 2);
  assert.equal(znajdzWpis(l, A).poziom, 3);
  assert.equal(znajdzWpis(l, B).poziom, 1);
});

test("celowanie: atak zużywa tylko wpis atakowanego celu", () => {
  let l = dodajCelowanie(dodajCelowanie(dodajCelowanie([], A), A), B);
  l = poAtaku(l, A);
  assert.equal(znajdzWpis(l, A), null);
  assert.equal(znajdzWpis(l, B).poziom, 1);
});

test("celowanie: Oznaczenie zostawia 1 po ataku i przechodzi na nowy cel", () => {
  let l = dodajCelowanie(dodajCelowanie([], A, { oznaczenie: true }), A);
  l = poAtaku(l, A);
  assert.deepEqual([znajdzWpis(l, A).poziom, znajdzWpis(l, A).oznaczenie], [1, true]);
  l = dodajCelowanie(l, B, { oznaczenie: true });
  assert.equal(znajdzWpis(l, A).oznaczenie, false);
  assert.equal(znajdzWpis(l, B).oznaczenie, true);
  // Łowca: dowolnie wiele Oznaczeń.
  l = dodajCelowanie(l, A, { oznaczenie: true, wieleOznaczen: true });
  assert.equal(znajdzWpis(l, B).oznaczenie, true);
});

test("celowanie: Precyzja per cel, zerowana po ataku", () => {
  let l = dodajCelowanie([], A, { precyzja: 1 });
  assert.deepEqual(premiaAtaku(znajdzWpis(l, A)), { celowanie: 1, odsloniecie: 0, precyzja: 1, oznaczenie: false });
  assert.equal(premiaAtaku(znajdzWpis(l, B)).precyzja, 0);
});

test("celowanie: kości Precyzji, pierwsza w limicie 3, następne ponad limit", () => {
  assert.deepEqual(kosciPrecyzji(), { celowanie: 1, ponadLimit: 0 });
  assert.deepEqual(kosciPrecyzji(3), { celowanie: 1, ponadLimit: 2 });
  assert.deepEqual(kosciPrecyzji(0), { celowanie: 0, ponadLimit: 0 });
  let l = dodajCelowanie([], A, { ile: 3 });
  l = dodajCelowanie(l, A, { ile: kosciPrecyzji(3).celowanie, precyzja: 1 });
  const p = premiaAtaku(znajdzWpis(l, A));
  assert.equal(p.celowanie + p.precyzja * kosciPrecyzji(3).ponadLimit, 5);
  // 0 kości: wpis powstaje z samym przebiciem.
  assert.deepEqual(premiaAtaku(dodajCelowanie([], A, { ile: 0, precyzja: 1 })[0]), { celowanie: 0, odsloniecie: 0, precyzja: 1, oznaczenie: false });
});

test("celowanie: dowolny cel działa przy ataku na kogokolwiek, wpis celu ma pierwszeństwo", () => {
  let l = dodajCelowanie(dodajCelowanie([], DOWOLNY), DOWOLNY);
  assert.equal(znajdzWpis(l, B).poziom, 2);
  l = dodajCelowanie(l, A);
  assert.equal(znajdzWpis(l, A).poziom, 1);
  l = poAtaku(l, B);
  assert.equal(l.length, 1);
  assert.equal(znajdzWpis(l, A).poziom, 1);
});

test("celowanie: Odsłonięcie wlicza się do limitu 3", () => {
  assert.equal(premiaAtaku({ poziom: 2 }, 2).odsloniecie, 1);
  assert.equal(premiaAtaku(null, 2).odsloniecie, 2);
  assert.equal(premiaAtaku({ poziom: 3 }, 3).odsloniecie, 0);
});

test("celowanie: migracja starego pola na wpis „dowolny cel”", () => {
  assert.deepEqual(migrujCelowanie({ celowanie: 2, oznaczenie: true, precyzja: 0 }).cele,
    [{ token: "", aktor: "", nazwa: "", img: "", poziom: 2, oznaczenie: true, precyzja: 0 }]);
  assert.deepEqual(migrujCelowanie({ celowanie: 0, precyzja: 0 }).cele, []);
  // Częściowa aktualizacja bez starych pól nie tworzy listy.
  assert.equal(migrujCelowanie({ modAtaku: 1 }).cele, undefined);
});

test("celowanie: usunięty żeton znika z listy, inne wpisy i „dowolny cel” zostają", () => {
  const l = dodajCelowanie(dodajCelowanie(dodajCelowanie([], A), B), DOWOLNY);
  const po = bezCelu(l, A.token);
  assert.deepEqual(po.map(w => w.nazwa), ["B", ""]);
  assert.equal(bezCelu(l, "Scene.s.Token.zzz"), l);
  assert.equal(bezCelu(l, ""), l);
});

test("limit Celowania z atutów: Celność 4, Utrata Oka 2; Odsłonięcie liczy się do tego samego limitu", () => {
  let l = [];
  for (let i = 0; i < 5; i++) l = dodajCelowanie(l, A, { limit: 4 });
  assert.equal(znajdzWpis(l, A).poziom, 4);
  assert.deepEqual(premiaAtaku(znajdzWpis(l, A), 2, 4), { celowanie: 4, odsloniecie: 0, precyzja: 0, oznaczenie: false });
  assert.equal(premiaAtaku({ poziom: 3 }, 0, 2).celowanie, 2);
  assert.equal(premiaAtaku({ poziom: 1 }, 3, 2).odsloniecie, 1);
  l = dodajCelowanie([], B, { limit: 2, oznaczenie: true });
  l = dodajCelowanie(l, B, { limit: 2 });
  l = dodajCelowanie(l, B, { limit: 2 });
  assert.equal(znajdzWpis(l, B).poziom, 2);
  assert.equal(premiaAtaku(znajdzWpis(l, B)).oznaczenie, true);
});

test("celowanie: dodanie wpisu bez poziomów nie ucina Celowania ponad 3, gdy limit jest wyższy (Celność)", () => {
  const lista = [{ token: "t", aktor: "a", nazwa: "A", img: "", poziom: 4, oznaczenie: false, precyzja: 0 }];
  assert.equal(dodajCelowanie(lista, { token: "t", aktor: "a" }, { ile: 0, limit: 4 })[0].poziom, 4);
});
