import { test } from "node:test";
import assert from "node:assert/strict";
import { stanLadowania, poStrzale, poPrzeladowaniu } from "../module/rules/bron.mjs";

const muszkiet = (zmiany = {}) => ({ przeladowanie: 2, naladowanie: 0, zacieta: false, ...zmiany });

test("broń bez przeładowania jest zawsze naładowana, strzał niczego nie zmienia", () => {
  const s = { przeladowanie: 0, naladowanie: 0, zacieta: true };
  assert.deepEqual(stanLadowania(s), { laduje: false, potrzeba: 0, ile: 0, naladowana: true, zacieta: false });
  assert.equal(poStrzale(s, 0, 3), null);
});

test("nowy muszkiet jest nienaładowany, dwie akcje go ładują", () => {
  assert.equal(stanLadowania(muszkiet()).naladowana, false);
  const raz = poPrzeladowaniu(muszkiet());
  assert.deepEqual(raz, { naladowanie: 1, zacieta: false });
  const dwa = poPrzeladowaniu(muszkiet(raz));
  assert.equal(stanLadowania(muszkiet(dwa)).naladowana, true);
  assert.deepEqual(poPrzeladowaniu(muszkiet(dwa)), dwa, "ponad pełne naładowanie nic się nie dzieje");
});

test("strzał rozładowuje, palna zacina się przy mniej niż 3 sukcesach", () => {
  assert.deepEqual(poStrzale(muszkiet({ naladowanie: 2 }), 3, 3), { naladowanie: 0, zacieta: false });
  assert.deepEqual(poStrzale(muszkiet({ naladowanie: 2 }), 2, 3), { naladowanie: 0, zacieta: true });
  assert.deepEqual(poStrzale({ przeladowanie: 1, naladowanie: 1 }, 0, 0), { naladowanie: 0, zacieta: false }, "łuk się nie zacina");
  assert.deepEqual(poStrzale(muszkiet({ zacieta: true }), 5, 3), { naladowanie: 0, zacieta: true }, "strzał z zaciętej nie oczyszcza");
});

test("zacięty muszkiet potrzebuje dodatkowego Przeładowania (4 akcje) i po nim jest czysty i naładowany", () => {
  let s = muszkiet({ zacieta: true });
  assert.equal(stanLadowania(s).potrzeba, 4);
  for (let i = 0; i < 3; i++) s = muszkiet(poPrzeladowaniu(s));
  assert.deepEqual(stanLadowania(s), { laduje: true, potrzeba: 4, ile: 3, naladowana: false, zacieta: true });
  s = muszkiet(poPrzeladowaniu(s));
  assert.deepEqual(s, muszkiet({ naladowanie: 2, zacieta: false }));
  assert.equal(stanLadowania(s).naladowana, true);
});

test("ręczna poprawka −1 nie schodzi poniżej zera", () => {
  assert.deepEqual(poPrzeladowaniu(muszkiet({ naladowanie: 1 }), -1), { naladowanie: 0, zacieta: false });
  assert.deepEqual(poPrzeladowaniu(muszkiet(), -1), { naladowanie: 0, zacieta: false });
});
