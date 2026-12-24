import { test } from "node:test";
import assert from "node:assert/strict";
import {
  wyboryEfektu, zastosujWyborAtrybutow, wyborStanow, planZdejmowania, zastosujLeczenie, przedluzeniaZeSkryptow, trwanieEfektu,
  efektyKonczace, konczySieZeStanem
} from "../module/rules/efekty-rodzaje.mjs";
import { pomnozEfekt, maCzasowy, rosnie } from "../module/rules/efekty-czasowe.mjs";
import { atrybutyRowne, premieAtrybutow } from "../module/rules/atuty.mjs";
import { zapisZmian, odwrocenie, opisCofniecia } from "../module/rules/cofanie.mjs";
import { STANY } from "../module/config.mjs";

const e = (rodzaj, cel, wartosc, reszta = {}) => ({ rodzaj, cel, wartosc, zawsze: true, ...reszta });

test("wybór atrybutu: jeden na klucz, stała część i część z Wzmocnień razem", () => {
  const efekty = [e("poziomAtrybutu", "wybrany", 1), e("poziomAtrybutu", "wybrany", 2), e("pula", "atak", 1)];
  const w = wyboryEfektu(efekty);
  assert.equal(w.length, 1);
  assert.equal(w[0].klucz, "poziomAtrybutu:wybrany");
  assert.equal(w[0].wartosc, 3);
  assert.equal(w[0].tryb, "jeden");
  assert.deepEqual(zastosujWyborAtrybutow(efekty, { "poziomAtrybutu:wybrany": "sila" }).map(x => x.cel), ["sila", "sila", "atak"]);
  assert.deepEqual(zastosujWyborAtrybutow(efekty, {}).map(x => x.cel), ["atak"], "bez wyboru pozycje z wyborem odpadają");
  assert.deepEqual(zastosujWyborAtrybutow(efekty, { "poziomAtrybutu:wybrany": "nieznany" }).map(x => x.cel), ["atak"]);
});

test("wybór atrybutu fizycznego: tylko atrybuty fizyczne", () => {
  const [w] = wyboryEfektu([e("poziomAtrybutu", "wybranyFizyczny", 1)]);
  assert.ok(w.atrybuty.includes("sila") && w.atrybuty.includes("krzepa"));
  assert.ok(!w.atrybuty.includes("intuicja"));
  assert.deepEqual(zastosujWyborAtrybutow([e("poziomAtrybutu", "wybranyFizyczny", 1)], { "poziomAtrybutu:wybranyFizyczny": "intuicja" }), []);
});

test("liczby przy atrybutach: pozycja na każdy atrybut, 0 bez zmiany, kolejne pozycje klucza odpadają", () => {
  const efekty = [e("poziomAtrybutu", "fizyczneLiczby", 1), e("poziomAtrybutu", "fizyczneLiczby", 1, { rosnie: true })];
  const wynik = zastosujWyborAtrybutow(efekty, { "poziomAtrybutu:fizyczneLiczby": { sila: 2, krzepa: 0, zrecznosc: 1 } });
  assert.deepEqual(wynik.map(x => [x.cel, x.wartosc]), [["sila", 2], ["zrecznosc", 1]]);
  assert.ok(wynik.every(x => !("rosnie" in x)));
  const bestia = zastosujWyborAtrybutow([e("atrybutRowny", "fizyczneLiczby", 0)], { "atrybutRowny:fizyczneLiczby": { sila: 5, krzepa: 4 } });
  assert.deepEqual(bestia.map(x => [x.rodzaj, x.cel, x.wartosc]), [["atrybutRowny", "sila", 5], ["atrybutRowny", "krzepa", 4]]);
  assert.equal(wyboryEfektu([e("atrybutRowny", "sila", 3)]).length, 0, "zwykły atrybut nie pyta o wybór");
});

test("atrybut równy liczbie: najwyższa liczba, efekt nieaktywny się nie liczy", () => {
  assert.deepEqual(atrybutyRowne([e("atrybutRowny", "sila", 4), e("atrybutRowny", "sila", 6), e("atrybutRowny", "krzepa", 9, { zawsze: false })]), { sila: 6 });
  assert.deepEqual(premieAtrybutow([e("poziomAtrybutu", "krzepa", 2)]), { krzepa: 2 });
});

test("zdejmowanie: cały stan, poziomy, stan, którego cel nie ma, i efekty mikstur", () => {
  const plan = planZdejmowania([
    { stan: "krwawienie", poziom: 0 }, { stan: "zmrozenie", poziom: 1 }, { stan: "zmrozenie", poziom: 1 }, { stan: "podpalenie", poziom: 1 },
    { stan: "mikstury" }
  ], { krwawienie: 2, zmrozenie: 3 });
  assert.deepEqual(plan, { stany: { krwawienie: 0, zmrozenie: 1 }, efekty: ["mikstura"] });
  assert.deepEqual(planZdejmowania([{ stan: "zmeczenie", poziom: 0 }, { stan: "zmeczenie", poziom: 1 }], { zmeczenie: 3 }).stany, { zmeczenie: 0 },
    "cały stan wygrywa z poziomami");
});

test("zdejmowanie wybranej Przypadłości: ile wyborów i z których stanów", () => {
  const stany = { inspiracja: 1, oszolomienie: 2, krwawienie: 1 };
  assert.deepEqual(wyborStanow([{ stan: "negatywny", poziom: 1 }], stany), { ile: 1, dostepne: ["oszolomienie", "krwawienie"] });
  assert.deepEqual(wyborStanow([{ stan: "wybrany", poziom: 2 }], stany).dostepne, ["inspiracja", "oszolomienie", "krwawienie"]);
  assert.deepEqual(wyborStanow([{ stan: "zmeczenie" }], stany), { ile: 0, dostepne: [] });
  const plan = planZdejmowania([{ stan: "negatywny", poziom: 1 }], stany, ["oszolomienie", "krwawienie"]);
  assert.deepEqual(plan.stany, { oszolomienie: 0 }, "najwyżej tyle, ile wyborów");
});

test("zdejmowanie rośnie z wynikiem i liczy się jako coś do nałożenia", () => {
  const d = { efekty: [], stany: [], zdejmij: [{ stan: "zmrozenie", poziom: 1 }, { stan: "zmrozenie", poziom: 1, rosnie: true }] };
  assert.equal(rosnie(d), true);
  assert.deepEqual(pomnozEfekt(d, 2, STANY).zdejmij, [{ stan: "zmrozenie", poziom: 1 }, { stan: "zmrozenie", poziom: 2 }]);
  assert.deepEqual(pomnozEfekt(d, 0, STANY).zdejmij, [{ stan: "zmrozenie", poziom: 1 }]);
  assert.equal(maCzasowy({ tury: 0, efekty: [], stany: [], zdejmij: [{ stan: "zmeczenie", poziom: 0 }] }), true);
});

test("leczenie rodzajów: Obuchowe, niemagiczne bez limitu, magiczne z limitem, Zatrucie", () => {
  const z = { max: 10, magia: 8, fizyczne: 3, obuchowe: 4, zatrucie: 5 };
  assert.deepEqual(zastosujLeczenie(z, "leczenieOgluszajacych", 3), { fizyczne: 3, obuchowe: 2, magia: 10, zatrucie: 5, wyleczone: 2 });
  assert.deepEqual(zastosujLeczenie(z, "leczenieZwykle", 5), { fizyczne: 0, obuchowe: 2, magia: 8, zatrucie: 5, wyleczone: 5 });
  assert.deepEqual(zastosujLeczenie(z, "leczenieZwykleOgluszajacych", 9), { fizyczne: 3, obuchowe: 0, magia: 8, zatrucie: 5, wyleczone: 4 });
  assert.deepEqual(zastosujLeczenie(z, "odtrucie", 9), { fizyczne: 3, obuchowe: 4, magia: 8, zatrucie: 0, wyleczone: 5 });
  assert.equal(zastosujLeczenie({ ...z, magia: 10 }, "leczenieOgluszajacych", 3).wyleczone, 0, "limit Magicznego Leczenia");
  assert.equal(zastosujLeczenie(z, "nieznane", 3).wyleczone, 0);
});

test("trwanie: przedłużenie ze skryptu, trwaDo i powrót do tur, gdy nie ma czego się trzymać", () => {
  const przedluzenia = przedluzeniaZeSkryptow([{ skrypt: "pomazaniecBozy" }, { skrypt: "inny" }], "Łaska");
  assert.deepEqual(przedluzenia, [{ gdy: "naSiebie", trwaDo: "walka" }]);
  assert.deepEqual(przedluzeniaZeSkryptow([{ skrypt: "pomazaniecBozy" }], "Inna"), []);
  assert.deepEqual(trwanieEfektu({ tury: 1, przedluzenia }, { naSiebie: true, walka: true }), { tury: 0, trwaDo: "walka" });
  assert.deepEqual(trwanieEfektu({ tury: 1, przedluzenia }, { naSiebie: false, walka: true }), { tury: 1, trwaDo: "" });
  assert.deepEqual(trwanieEfektu({ tury: 1, przedluzenia }, { naSiebie: true, walka: false }), { tury: 1, trwaDo: "" });
  assert.deepEqual(trwanieEfektu({ tury: 2, trwaDo: "zaklecie" }, { zaklecie: true }), { tury: 0, trwaDo: "zaklecie" });
  assert.deepEqual(trwanieEfektu({ tury: 2, trwaDo: "zaklecie" }, {}), { tury: 2, trwaDo: "" });
});

test("koniec zaklęcia zdejmuje efekty tego rzucającego, koniec walki wszystkie „do końca walki”", () => {
  const efekty = [
    { id: "a", system: { trwaDo: "zaklecie", uzywajacy: "X" } }, { id: "b", system: { trwaDo: "zaklecie", uzywajacy: "Y" } },
    { id: "c", system: { trwaDo: "walka", uzywajacy: "X" } }, { id: "d", system: { trwaDo: "", uzywajacy: "X" } }
  ];
  assert.deepEqual(efektyKonczace(efekty, { trwaDo: "zaklecie", uzywajacy: "X" }), ["a"]);
  assert.deepEqual(efektyKonczace(efekty, { trwaDo: "walka" }), ["c"]);
});

test("efekt znika razem ze swoim stanem tylko przy zejściu do 0", () => {
  assert.equal(konczySieZeStanem({ trwaZeStanem: "podpalenie" }, "podpalenie", 0), true);
  assert.equal(konczySieZeStanem({ trwaZeStanem: "podpalenie" }, "podpalenie", 1), false);
  assert.equal(konczySieZeStanem({ trwaZeStanem: "podpalenie" }, "rozproszenie", 0), false);
  assert.equal(konczySieZeStanem({}, "podpalenie", 0), false);
});

test("cofanie zdejmowania: stany osobne, Krwawienia i stany efektów wracają", () => {
  const efektPrzed = { _id: "e1", name: "Oliwa", system: { stany: [{ stan: "podpalenie", poziom: 2 }] } };
  const mikstura = { _id: "e2", name: "Mikstura", system: { stany: [] } };
  const przed = { osobne: { zmrozenie: 2 }, krwawienia: ["k1", "k2"], krwawieniaDane: { k1: { poziom: 2, tury: 3 }, k2: { poziom: 1, tury: 2 } },
    efekty: { e1: efektPrzed, e2: mikstura } };
  const po = { osobne: {}, krwawienia: ["k1"], krwawieniaDane: { k1: { poziom: 1, tury: 3 } },
    efekty: { e1: { ...efektPrzed, system: { stany: [{ stan: "podpalenie", poziom: 1 }] } } } };
  assert.equal(zapisZmian(przed, po).zdjete, undefined, "bez zdejmowania zapis jak dotąd");
  const zapis = zapisZmian(przed, po, { zdjecie: true });
  assert.deepEqual(zapis.zdjete.stany, { zmrozenie: 2 });
  assert.deepEqual(zapis.zdjete.krwawienia, [{ id: "k1", poziom: 2, tury: 3 }, { id: "k2", poziom: 1, tury: 2 }]);
  assert.deepEqual(zapis.zdjete.efekty.map(x => x._id), ["e1"]);
  const o = odwrocenie(zapis, po);
  assert.deepEqual(o.stany, { zmrozenie: 2 });
  assert.deepEqual(o.przywrocKrwawienia, [{ id: "k1", poziom: 2, tury: 3 }, { poziom: 1, tury: 2 }]);
  assert.deepEqual(o.przywrocEfekty.map(x => x._id), ["e2"]);
  assert.deepEqual(o.zmienEfekty, [{ id: "e1", stany: [{ stan: "podpalenie", poziom: 2 }] }]);
  const opis = opisCofniecia(o, po, zapis);
  assert.deepEqual(opis.przywrocone, ["zmrozenie", "krwawienie"]);
  assert.deepEqual(opis.przywroconeEfekty, ["Mikstura", "Oliwa"]);
  assert.deepEqual(opis.stany, []);
  assert.equal("przywrocone" in opisCofniecia(odwrocenie(zapisZmian(przed, przed), przed), przed, {}), false, "bez zdejmowania bez nowych pól");
});

test("pule z efektu: poziom atrybutu podnosi pulę i Zdrowie z Krzepy, atrybut równy liczbie zostawia Zdrowie", async () => {
  const { policzPochodne } = await import("../module/rules/pochodne.mjs");
  const { ATRYBUTY } = await import("../module/config.mjs");
  const postac = () => ({
    atrybuty: Object.fromEntries(Object.keys(ATRYBUTY).map(k => [k, { wartosc: 2, mod: 0 }])),
    zdrowie: { fizyczne: 0, obuchowe: 0, sposob: "czlowiek", atrybuty: [], bonusy: [], mutacje1: 0, mutacje2: 0 },
    zatrucie: { atrybuty: [], bonusy: [] },
    pancerz: { mod: 0 }, odpornosc: { mod: 0 }, obrona: { mod: 0 },
    zaslona: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    parowanie: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    unik: { atrybut: "zrecznosc", mod: 0, atrybuty: [], bonusy: [] },
    ruch: { sposob: "podstawowy", atrybut: "", bonusy: [] },
    ciezar: { wlasny: 0, mod: 0 }, splendor: { bazowy: 0 }, heroizm: { wartosc: 0 },
    pd: { start: 0, bonus: 0, przychody: [], rozchody: [] }
  });
  const bez = policzPochodne(postac());
  const pot = policzPochodne(postac(), { atuty: [e("poziomAtrybutu", "krzepa", 2)] });
  assert.equal(pot.atrybuty.krzepa.pula, 4);
  assert.equal(pot.zdrowie.max, bez.zdrowie.max - 4 + 16, "Zdrowie z Krzepy 4 zamiast 2");
  assert.equal(pot.zatrucie.max, bez.zatrucie.max + 4);
  const bestia = policzPochodne(postac(), { atuty: [e("atrybutRowny", "krzepa", 6), e("atrybutRowny", "sila", 5), e("poziomAtrybutu", "sila", 1)] });
  assert.equal(bestia.atrybuty.krzepa.pula, 6);
  assert.equal(bestia.atrybuty.sila.pula, 6, "liczba bestii plus poziom z innego efektu");
  assert.equal(bestia.zdrowie.max, bez.zdrowie.max, "Życie nie ulega zmianie");
});
