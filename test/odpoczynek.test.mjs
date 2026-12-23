import { test } from "node:test";
import assert from "node:assert/strict";
import { masciOdpoczynku, wybraneMasci, leczenieOdpoczynku } from "../module/rules/odpoczynek.mjs";

const receptura = (id, name, odpoczynek, ilosc = 0) => ({ id, name, type: "receptura", system: { odpoczynek, ilosc } });

test("odpoczynek: w oknie tylko receptury z premią do Odpoczynku", () => {
  const przedmioty = [receptura("m", "Maść z Zakrzypu", 3, 2), receptura("a", "Antidotum", 0, 5),
    { id: "b", name: "Bandaż", type: "przedmiot", system: { odpoczynek: 3 } }];
  assert.deepEqual(masciOdpoczynku(przedmioty), [{ id: "m", nazwa: "Maść z Zakrzypu", premia: 3, ilosc: 2 }]);
  assert.deepEqual(masciOdpoczynku(), []);
});

test("odpoczynek: zaznaczona maść dodaje premię i ubywa jej sztuka; ilość 0 nie ubywa, niezaznaczona nic nie robi", () => {
  const masci = masciOdpoczynku([receptura("m", "Maść z Zakrzypu", 3, 2), receptura("n", "Maść Domowa", 1, 0)]);
  assert.deepEqual(masci.map(m => m.id), ["n", "m"]);
  const liczona = masci[1], nieliczona = masci[0];
  const wiersze = [{ wartosc: 2, aktywne: true }, { aktywne: true, mascOdpoczynku: liczona }, { aktywne: true, mascOdpoczynku: nieliczona }];
  assert.deepEqual(wybraneMasci(wiersze), { premia: 4, nazwy: ["Maść z Zakrzypu", "Maść Domowa"],
    zmiany: [{ id: "m", nazwa: "Maść z Zakrzypu", ilosc: 1 }] });
  assert.deepEqual(wybraneMasci([{ aktywne: false, mascOdpoczynku: liczona }]), { premia: 0, nazwy: [], zmiany: [] });
});

test("odpoczynek: przycisk leczy sukcesy + premię; starsza karta (odpoczynek: true) same sukcesy", () => {
  assert.equal(leczenieOdpoczynku(2, { premia: 3 }), 5);
  assert.equal(leczenieOdpoczynku(0, { premia: 3 }), 3);
  assert.equal(leczenieOdpoczynku(2, true), 2);
  assert.equal(leczenieOdpoczynku(-1, { premia: 0 }), 0);
});
