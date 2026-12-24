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
  // Szał, Flankowanie i Osaczenie nie są do wyboru negatywnej Przypadłości.
  assert.deepEqual(wyborStanow([{ stan: "negatywny" }], { szal: 1, flankowanie: 1, osaczenie: 1, powalenie: 1 }).dostepne, ["powalenie"]);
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

test("odporność na stan: stan z listy, negatywne bez stanów pozytywnych, źródła po nazwie", async () => {
  const { odpornoscNaStan } = await import("../module/rules/efekty-rodzaje.mjs");
  const { STANY_POZYTYWNE } = await import("../module/config.mjs");
  const atuty = [e("odpornoscNaStan", "krwawienie", 1, { zrodlo: "Maść" }), e("odpornoscNaStan", "krwawienie", 1, { zrodlo: "Litania" })];
  assert.deepEqual(odpornoscNaStan(atuty, "krwawienie"), ["Maść", "Litania"]);
  assert.equal(odpornoscNaStan(atuty, "zmrozenie"), null);
  const raroga = [e("odpornoscNaStan", "negatywne", 1, { zrodlo: "Lot Raroga" })];
  assert.deepEqual(odpornoscNaStan(raroga, "oslabienie"), ["Lot Raroga"]);
  if (STANY_POZYTYWNE.length) assert.equal(odpornoscNaStan(raroga, STANY_POZYTYWNE[0]), null, "stan pozytywny wchodzi");
  assert.equal(odpornoscNaStan([e("odpornoscNaStan", "krwawienie", 1, { zawsze: false })], "krwawienie"), null, "warunkowa nie działa sama");
  assert.equal(odpornoscNaStan(atuty, "nieznany"), null);
});

test("Siła Unieruchomienia: najwyższa ze źródeł, spadek obniża źródła ponad nową Siłę, wzrost podnosi najsilniejsze", async () => {
  const { silaUnieruchomienia, planZmianySily } = await import("../module/rules/efekty-rodzaje.mjs");
  const ef = (id, sila, aktywna = true) => ({ id, system: { aktywna, stany: [{ stan: "unieruchomienie", poziom: 1, sila }] } });
  const efekty = [ef("a", 4), ef("b", 6), ef("c", 9, false), { id: "d", system: { stany: [{ stan: "oslabienie", poziom: 1 }] } }];
  assert.equal(silaUnieruchomienia(efekty), 6, "wyłączony efekt się nie liczy");
  const spadek = planZmianySily(efekty, -3);
  assert.equal(spadek.przed, 6);
  assert.equal(spadek.po, 3);
  assert.deepEqual(spadek.zmiany.map(z => [z.id, z.stany[0].sila]), [["a", 3], ["b", 3]]);
  const wzrost = planZmianySily(efekty, 2);
  assert.deepEqual(wzrost.zmiany.map(z => [z.id, z.stany[0].sila]), [["b", 8]]);
  assert.equal(planZmianySily(efekty, -10).po, -4, "Siła 0 i mniej: postać się wyzwala");
  assert.equal(planZmianySily([ef("x", 0)], -1), null, "Siła nieznana");
});

test("Siła w efekcie nakładanym: rośnie o silaRosnie za każdy raz, zostaje przy zmianie listy stanów", async () => {
  const { zmienListeStanow, stanyPoNalozeniu } = await import("../module/rules/efekty-czasowe.mjs");
  const d = { efekty: [], stany: [{ stan: "unieruchomienie", poziom: 1, sila: 2, silaRosnie: 2, silaDodaj: true }] };
  assert.ok(rosnie(d), "Siła rosnąca to część rosnąca");
  assert.deepEqual(pomnozEfekt(d, 3, STANY).stany, [{ stan: "unieruchomienie", poziom: 1, sila: 8, silaDodaj: true }]);
  assert.deepEqual(pomnozEfekt({ efekty: [], stany: [{ stan: "unieruchomienie", poziom: 1, silaRosnie: 1 }] }, 5, STANY).stany[0].sila, 5, "strefa Petardy");
  assert.deepEqual(zmienListeStanow([{ stan: "unieruchomienie", poziom: 2, sila: 4 }], "unieruchomienie", 1), [{ stan: "unieruchomienie", poziom: 1, sila: 4 }]);
  assert.equal(stanyPoNalozeniu([{ stan: "unieruchomienie", poziom: 1, sila: 3 }], [], STANY)[0].sila, 3);
});

test("podnoszenie stanów: każda Przypadłość z poziomami, którą cel ma, albo wskazany stan; rośnie z Wzmocnieniami", async () => {
  const { planPodnoszenia } = await import("../module/rules/efekty-rodzaje.mjs");
  const { STANY_POZYTYWNE } = await import("../module/config.mjs");
  const stany = { oslabienie: 1, zmrozenie: 2, powalenie: 1, krwawienie: 0 };
  const zPoziomami = Object.keys(stany).filter(id => STANY[id]?.max > 1 && stany[id] > 0 && !STANY_POZYTYWNE.includes(id));
  const podnies = pomnozEfekt({ efekty: [], stany: [], podnies: [{ stan: "posiadane", poziom: 1 }, { stan: "posiadane", poziom: 1, rosnie: true }] }, 2, STANY).podnies;
  assert.deepEqual(planPodnoszenia(podnies, stany), Object.fromEntries(zPoziomami.map(id => [id, 3])));
  assert.deepEqual(planPodnoszenia([{ stan: "oslabienie", poziom: 2 }], {}), { oslabienie: 2 });
  assert.ok(maCzasowy({ podnies: [{ stan: "posiadane", poziom: 1 }] }));
});

test("Pancerz i Odporność z efektów: co najmniej jak rzucającego, bez nich wygrywa; Obrona bez premii z pancerzy", async () => {
  const { policzPochodne } = await import("../module/rules/pochodne.mjs");
  const { ATRYBUTY } = await import("../module/config.mjs");
  const postac = () => ({
    atrybuty: Object.fromEntries(Object.keys(ATRYBUTY).map(k => [k, { wartosc: 2, mod: 0 }])),
    zdrowie: { fizyczne: 0, obuchowe: 0, sposob: "czlowiek", atrybuty: [], bonusy: [], mutacje1: 0, mutacje2: 0 },
    zatrucie: { atrybuty: [], bonusy: [] },
    pancerz: { mod: 0 }, odpornosc: { mod: 0 }, obrona: { mod: 0, atrybuty: [], bonusy: [] },
    zaslona: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    parowanie: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    unik: { atrybut: "zrecznosc", mod: 0, atrybuty: [], bonusy: [] },
    ruch: { sposob: "podstawowy", atrybut: "", bonusy: [] },
    ciezar: { wlasny: 0, mod: 0 }, splendor: { bazowy: 0 }, heroizm: { wartosc: 0 },
    pd: { start: 0, bonus: 0, przychody: [], rozchody: [] }
  });
  const pancerze = [{ pancerz: 3, odpornosc: 1, obrona: 2 }];
  const bez = policzPochodne(postac(), { pancerze });
  const lojalnosc = policzPochodne(postac(), { pancerze, atuty: [e("statystykaCoNajmniej", "pancerz", 5), e("statystykaCoNajmniej", "odpornosc", 0)] });
  assert.equal(lojalnosc.pancerz.wartosc, 5);
  assert.equal(lojalnosc.odpornosc.wartosc, 1, "wyższa własna zostaje");
  const zemsta = policzPochodne(postac(), { pancerze, atuty: [e("bezPremii", "pancerz", 1), e("bezPremii", "odpornosc", 1), e("statystykaCoNajmniej", "pancerz", 5)] });
  assert.equal(zemsta.pancerz.wartosc, 0);
  assert.equal(zemsta.odpornosc.wartosc, 0);
  const ziemia = policzPochodne(postac(), { pancerze, atuty: [e("bezPremii", "obronaPancerza", 1)] });
  assert.equal(ziemia.obrona.wartosc, bez.obrona.wartosc - 2);
  assert.equal(ziemia.pancerz.wartosc, 3);
});

test("obrażenia zaklęć z premią, utrata Koncentracji i ramki Wyzwolenia", async () => {
  const { obrazeniaZPremia, premiaObrazenZaklec, utrataKoncentracji, ramkiWyzwolenia } = await import("../module/rules/efekty-rodzaje.mjs");
  assert.equal(premiaObrazenZaklec([e("obrazeniaZaklec", "wszystkie", 2), e("obrazeniaZaklec", "wszystkie", 1, { zawsze: false })]), 2);
  assert.deepEqual(obrazeniaZPremia([{ typ: "leczenie", wartosc: 2 }, { typ: "fizyczne", wartosc: 3 }], 2),
    [{ typ: "leczenie", wartosc: 2 }, { typ: "fizyczne", wartosc: 5 }]);
  assert.deepEqual(obrazeniaZPremia([{ typ: "odtrucie", wartosc: 2 }], 2), [{ typ: "odtrucie", wartosc: 2 }], "samo leczenie bez premii");
  assert.equal(utrataKoncentracji(3, 5), 3, "Koncentracja nie spada poniżej 0");
  assert.equal(utrataKoncentracji(4, 2), 2);
  assert.equal(utrataKoncentracji(-1, 2), 0);
  const [udany, porazka] = ramkiWyzwolenia({ uuid: "A", nazwa: "Ola", tytul: "W", tytulPorazki: "P" });
  assert.deepEqual(udany.zdejmij, [{ stan: "unieruchomienie", poziom: 0 }]);
  assert.deepEqual(udany.cele, [{ aktor: "A", nazwa: "Ola" }]);
  assert.equal(porazka.poPorazce, true);
  assert.equal(porazka.zmianaSily, "sukcesy");
  assert.notEqual(udany.klucz, porazka.klucz);
});

test("cofanie utraty Koncentracji: wartość sprzed kliknięcia, tylko gdy nikt jej od tego czasu nie zmienił", () => {
  const przed = { koncentracjaMod: -2 }, po = { koncentracjaMod: -5 };
  const zapis = zapisZmian(przed, po);
  assert.deepEqual(zapis.koncentracja, { przed: -2, po: -5 });
  assert.equal(odwrocenie(zapis, po).koncentracjaMod, -2);
  // Drugie cofnięcie (albo cofnięcie po zmianie z innego źródła) nie oddaje drugi raz.
  assert.equal("koncentracjaMod" in odwrocenie(zapis, { koncentracjaMod: -2 }), false);
  assert.equal("koncentracjaMod" in odwrocenie(zapisZmian(przed, przed), przed), false);
  // Zapis sprzed tej zmiany (sama różnica) nadal się cofa.
  assert.equal(odwrocenie({ koncentracja: -3 }, po).koncentracjaMod, -2);
});

test("cofanie zdjęcia: efekt usunięty w całości wraca, choć nie ma innych zdjętych stanów", () => {
  const bazyleum = { _id: "b1", name: "Bazyleum", system: { stany: [{ stan: "unieruchomienie", poziom: 1, sila: 4 }] } };
  const przed = { efekty: { b1: bazyleum } }, po = { efekty: {} };
  const zapis = zapisZmian(przed, po, { zdjecie: true });
  assert.ok(zapis.zdjete);
  const o = odwrocenie(zapis, po);
  assert.deepEqual(o.przywrocEfekty.map(e => e._id), ["b1"]);
  assert.deepEqual(opisCofniecia(o, po, zapis).przywroconeEfekty, ["Bazyleum"]);
  // Bez zdejmowania (efekt minął sam) nic nie wraca.
  assert.deepEqual(odwrocenie(zapisZmian(przed, po), po).przywrocEfekty, []);
});

test("cofanie zdjęcia: efekt odzyskuje tylko to, co zmieniło to kliknięcie", () => {
  const ef = stany => ({ _id: "e1", name: "Pęd", system: { stany } });
  const przed = { efekty: { e1: ef([{ stan: "unieruchomienie", poziom: 1, sila: 5 }, { stan: "oslabienie", poziom: 2 }]) } };
  const po = { efekty: { e1: ef([{ stan: "unieruchomienie", poziom: 1, sila: 2 }, { stan: "oslabienie", poziom: 2 }]) } };
  const zapis = zapisZmian(przed, po, { zdjecie: true });
  // Po kliknięciu ktoś zdjął Osłabienie i dodał Siłę z innego źródła: zostaje, wraca tylko 3 Siły.
  const teraz = { efekty: { e1: ef([{ stan: "unieruchomienie", poziom: 1, sila: 3 }]) } };
  assert.deepEqual(odwrocenie(zapis, teraz).zmienEfekty, [{ id: "e1", stany: [{ stan: "unieruchomienie", poziom: 1, sila: 6 }] }]);
  // Siła dodana kliknięciem (silaDodaj) cofa się o tyle, ile dodano.
  const dodana = zapisZmian(po, przed, { zdjecie: true });
  assert.deepEqual(odwrocenie(dodana, teraz).zmienEfekty[0].stany, [{ stan: "unieruchomienie", poziom: 1, sila: 0 }]);
});

test("koniec Unieruchomienia: Siła zapisana w stanie ma pierwszeństwo przed źródłem", async () => {
  const { koniecStanu } = await import("../module/rules/koniec-stanu.mjs");
  assert.deepEqual(koniecStanu("unieruchomienie", { sila: 4, silaUnieruchomienia: "przebicia", przebicie: 2 }).sila, { skad: "liczba", wartosc: 4 });
  assert.deepEqual(koniecStanu("unieruchomienie", { sila: 0, silaUnieruchomienia: "przebicia", przebicie: 2 }).sila, { skad: "przebicia", wartosc: 2 });
});

test("Siła dodana do Unieruchomienia trafia do nowego wpisu, więc nie znika z krótszym źródłem", async () => {
  const { dodanieSily, silaUnieruchomienia } = await import("../module/rules/efekty-rodzaje.mjs");
  const nic = [{ stan: "unieruchomienie", poziom: 1, sila: 3, silaDodaj: true }];
  const d = dodanieSily(nic, 4);
  assert.deepEqual([d.przed, d.po], [4, 7]);
  assert.equal(d.stan, nic[0]);
  // Bazyleum (Siła 4, 3 tury) minęło: zostaje wpis Nici z całą Siłą.
  assert.equal(silaUnieruchomienia([{ system: { stany: [{ stan: "unieruchomienie", poziom: 1, sila: d.po }] } }]), 7);
  assert.equal(dodanieSily(nic, 0), null);
  assert.equal(dodanieSily([{ stan: "unieruchomienie", poziom: 1, sila: 3 }], 4), null);
});

test("Pętanie na już Unieruchomionym: rośnie Siła, poziom stanu zostaje", async () => {
  const { sumaStanow } = await import("../module/rules/efekty-czasowe.mjs");
  const { silaUnieruchomienia, planZmianySily } = await import("../module/rules/efekty-rodzaje.mjs");
  const lancuch = { stany: [{ stan: "unieruchomienie", poziom: 1, sila: 6 }] };
  const petanie = { stany: [{ stan: "unieruchomienie", poziom: 1, sila: 8, bezPoziomu: true }] };
  const oba = sumaStanow([lancuch, petanie], STANY);
  assert.equal(Math.max(oba.suma.unieruchomienie ?? 0, oba.minimum.unieruchomienie ?? 0), 1);
  assert.equal(silaUnieruchomienia([{ system: lancuch }, { system: petanie }]), 8);
  // Łańcuch zdjęty: Pętanie trzyma stan z całą Siłą.
  const sam = sumaStanow([petanie], STANY);
  assert.deepEqual([sam.suma.unieruchomienie, sam.minimum.unieruchomienie], [undefined, 1]);
  // Zwykłe dwa źródła dalej się sumują.
  assert.equal(sumaStanow([lancuch, lancuch], STANY).suma.unieruchomienie, 2);
  // Wyzwolenie obniża Siłę i zostawia znacznik wpisu.
  const plan = planZmianySily([{ id: "a", system: lancuch }, { id: "b", system: petanie }], -3);
  assert.equal(plan.po, 5);
  assert.equal(plan.zmiany.find(z => z.id === "b").stany[0].bezPoziomu, true);
});

test("trwanie do końca zaklęcia: liczy się tylko zaklęcie, z którego jest efekt", async () => {
  const { trwaToZaklecie } = await import("../module/rules/efekty-rodzaje.mjs");
  const ink = { forma: "arkana", zrodlo: "F1", kroki: [{ przedmiot: "S1", wiadomosc: "M1" }] };
  assert.equal(trwaToZaklecie(ink, { wiadomosc: "M1", klucz: "Actor.A.Item.X" }), true);
  assert.equal(trwaToZaklecie(ink, { wiadomosc: "M9", klucz: "Actor.A.Item.S1" }), true);
  assert.equal(trwaToZaklecie(ink, { wiadomosc: "M9", klucz: "Actor.A.Item.F1" }), true);
  assert.equal(trwaToZaklecie(ink, { wiadomosc: "M9", klucz: "Actor.A.Item.Inne" }), false, "inne trwające zaklęcie");
  assert.equal(trwaToZaklecie({ forma: "", kroki: [{ wiadomosc: "M1" }] }, { wiadomosc: "M1" }), false, "nic nie trwa");
  assert.equal(trwaToZaklecie(null, { wiadomosc: "M1" }), false);
});

test("atak bez Pancerza i Odporności (Litania Niepowstrzymanego Gniewu) także na linii strzału", async () => {
  const { wynikCelu } = await import("../module/czat/karty.mjs");
  const przed = { nazwa: "P", linia: "przestrzal", obrona: { sukcesy: 0, pancerz: 5, odpornosc: 3 } };
  const karta = bezOchrony => ({ atak: { bron: { obrazenia: 6, typ: "fizyczne", penetracja: 0, rodzaje: ["dystansowa"] },
    efekty: { linia: { przestrzal: "NP", bazowe: 2 }, ...(bezOchrony ? { bezOchrony: true } : {}) }, cele: [{ nazwa: "G", obrona: null }, przed] } });
  assert.equal(wynikCelu(karta(false), przed, { sukcesy: 1 }).obrazenia[0].wynik, 0, "Pancerz 5 zatrzymuje 2");
  assert.equal(wynikCelu(karta(true), przed, { sukcesy: 1 }).obrazenia[0].wynik, 2);
});

test("Pancerz co najmniej: naPoziom w atucie mnoży przez pulę atrybutu postaci", async () => {
  const { statystykiCoNajmniej } = await import("../module/rules/efekty-rodzaje.mjs");
  const ef = [e("statystykaCoNajmniej", "pancerz", 1, { naPoziom: "krzepa" }), e("statystykaCoNajmniej", "odpornosc", 2)];
  assert.deepEqual(statystykiCoNajmniej(ef, { krzepa: 3 }), { pancerz: 3, odpornosc: 2 });
  assert.deepEqual(statystykiCoNajmniej(ef), { pancerz: 0, odpornosc: 2 });
});

test("Wyładowanie: Dźwięk Emocji daje Wzmocnienie sąsiadom, Radosna Ofiara przepuszcza tylko sojuszników", async () => {
  const { premiaSasiadow, trafiaCelWyladowania } = await import("../module/rules/efekty-rodzaje.mjs");
  const bard = { wzmocnienieSasiadow: "Dźwięk Emocji" };
  assert.equal(premiaSasiadow(bard, true), 1);
  assert.equal(premiaSasiadow(bard, false), 0);
  assert.equal(premiaSasiadow(bard, null), 0, "bez mapy");
  assert.equal(premiaSasiadow({}, true), 0);
  const mnich = { tylkoSojusznicy: true };
  assert.equal(trafiaCelWyladowania(mnich, "sojusznik"), true);
  assert.equal(trafiaCelWyladowania(mnich, "przeciwnik"), false);
  assert.equal(trafiaCelWyladowania(mnich, ""), false, "bez nastawienia żetonów");
  assert.equal(trafiaCelWyladowania(mnich, "", true), true, "na siebie");
  assert.equal(trafiaCelWyladowania({}, "przeciwnik"), true);
});
