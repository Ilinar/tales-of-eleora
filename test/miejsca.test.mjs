/** Miejsca na rzeczy w Ekwipunku: limity, plecak, pasy, schowek, Kołczan i Zestaw Podróżny (rules/miejsca.mjs). */
import { test } from "node:test";
import assert from "node:assert/strict";
import { rozlozEkwipunek, podzialSztuk, miejscaSztuk, przeniesSztuke, usunSztuke, pasujeDoPasa, miejscePoUpuszczeniu, zmianaReki, pociski, pojemnoscKolczanu,
  kolczanDoStrzalu, rozlozZestaw, nazwyZrodlowe, zawartoscZestawu, kopiePakietu, kopiaDoPakietu, rzeczZPakietu, czyZestaw } from "../module/rules/miejsca.mjs";
import { ATRYBUTY } from "../module/config.mjs";
import { zakupy } from "../module/rules/zakupy.mjs";
import { policzPochodne } from "../module/rules/pochodne.mjs";
import { efektyAtutow } from "../module/rules/atuty.mjs";
import { przedmiotyDobycia } from "../module/rules/zdarzenia-akcji.mjs";

let nr = 0;
const rzecz = (type, name, system = {}, reszta = {}) => ({ id: `r${++nr}`, name, type, sort: nr * 10, system, ...reszta });
const bron = (name, system = {}) => rzecz("bron", name, { miejsce: "uzbrojenie", rodzaje: [], ...system });
const noz = (miejsce = "uzbrojenie") => bron("Nóż", { miejsce, rodzaje: ["krotka", "miotana"] });
const przedmiot = (name, system = {}) => rzecz("przedmiot", name, { miejsce: "podreczny", ilosc: 1, ...system });
const preparat = (ilosc, system = {}) => rzecz("receptura", "Mikstura Lecząca", { ilosc, ...system });
const pas = (pojemnik, naMiejsce = 1, system = {}) => przedmiot("Mój pas", { pojemnik, naMiejsce, ...system });
const nazwy = siatka => siatka.kafelki.map(k => k.rzecz.name);
const nadmiar = items => Object.values(rozlozEkwipunek(items).nadmiar);

test("trzy bronie i trzy przedmioty mieszczą się, czwarta rzecz jest ponad limit", () => {
  const u = rozlozEkwipunek([bron("A"), rzecz("tarcza", "B", { miejsce: "uzbrojenie" }), przedmiot("Kołczan"), bron("D"), przedmiot("Lina")]);
  assert.deepEqual(nazwy(u.uzbrojenie), ["A", "B", "Kołczan"]);
  assert.deepEqual(u.uzbrojenie.ponad.map(k => [k.rzecz.name, k.ile]), [["D", 1]]);
  assert.deepEqual([u.uzbrojenie.ile, u.uzbrojenie.limit, u.uzbrojenie.nadmiar, u.uzytkowe.puste], [4, 3, 1, 2]);
  assert.deepEqual(nadmiar([]), [0, 0, 0]);
});

test("kolejność decyduje, co jest ponad limit", () => {
  const lista = ["A", "B", "C", "D"].map(n => bron(n));
  lista[3].sort = -1;
  assert.deepEqual(rozlozEkwipunek(lista).uzbrojenie.ponad.map(k => k.rzecz.name), ["C"]);
});

test("Pięści, broń naturalna, pancerz, ubiór i schowek nie zajmują miejsc", () => {
  const u = rozlozEkwipunek([bron("Pięści", { bezBroni: true }), bron("Pazury", { naturalna: true }), rzecz("pancerz", "Kolczuga"), przedmiot("Ubiór", { miejsce: "ubior" }),
    bron("Topór", { miejsce: "schowek" }), bron("Oszczep", { miejsce: "rzucona" }), przedmiot("Lina", { miejsce: "schowek", ilosc: 9 })]);
  assert.deepEqual([u.uzbrojenie.ile, u.uzytkowe.ile], [0, 0]);
  assert.deepEqual([u.bezMiejsca.length, u.naSobie.length, u.schowek.length, u.rzucone.length], [2, 2, 2, 1]);
});

test("kilka sztuk zajmuje kilka miejsc, a zero sztuk żadnego, ale rzecz zostaje na karcie", () => {
  const u = rozlozEkwipunek([przedmiot("Pochodnia", { ilosc: 5 }), przedmiot("Bandaż", { ilosc: 0 })]);
  assert.deepEqual([u.uzytkowe.ile, u.uzytkowe.nadmiar, u.uzytkowe.ponad.length, u.uzytkowe.ponad[0].ile], [5, 2, 1, 2]);
  assert.deepEqual(u.zuzyte.map(k => k.rzecz.name), ["Bandaż"]);
});

test("plecak zajmuje miejsce użytkowe i mieści 3 rzeczy; czwarta daje Ciężar, drugi plecak daje następne 3 miejsca", () => {
  const plecak = () => przedmiot("Plecak");
  const wSrodku = n => Array.from({ length: n }, (_, i) => przedmiot(`P${i}`, { miejsce: "plecak" }));
  const u = rozlozEkwipunek([plecak(), ...wSrodku(4)]);
  assert.deepEqual([u.uzytkowe.ile, u.plecak.ile, u.plecak.limit, u.nadmiar.plecak], [1, 4, 3, 1]);
  assert.deepEqual([rozlozEkwipunek([plecak(), plecak(), ...wSrodku(4)]).plecak.limit, ...nadmiar([plecak(), plecak(), ...wSrodku(4)])], [6, 0, 0, 0]);
});

test("rzecz z plecaka bez plecaka wraca na zwykłe miejsce, a z plecakiem w schowku leży w schowku", () => {
  const lista = [bron("Topór", { miejsce: "plecak" }), przedmiot("Lina", { miejsce: "plecak" }), preparat(1, { wPlecaku: 1 })];
  const bez = rozlozEkwipunek(lista);
  assert.deepEqual([bez.plecak, bez.uzbrojenie.ile, bez.uzytkowe.ile], [null, 1, 2]);
  const odlozony = rozlozEkwipunek([...lista, przedmiot("Plecak", { miejsce: "schowek" })]);
  assert.deepEqual([odlozony.plecak, odlozony.uzbrojenie.ile, odlozony.uzytkowe.ile, odlozony.schowek.length], [null, 0, 0, 4]);
});

for (const [naMiejsce, zajete] of [[1, 3], [2, 2], [3, 1]]) {
  test(`Pas Stalomiota: 3 noże po ${naMiejsce} w miejscu zajmują miejsca użytkowe (${zajete}), a nie miejsca na broń`, () => {
    const u = rozlozEkwipunek([pas("pasBroni", naMiejsce), noz("pas"), noz("pas"), noz("pas")]);
    assert.deepEqual([u.pasBroni.ile, u.pasBroni.limit, u.uzbrojenie.ile, u.uzytkowe.ile], [3, 3 * naMiejsce, 0, zajete]);
    assert.equal(u.uzytkowe.kafelki[0].zajete, "pasBroni");
    assert.equal(u.uzytkowe.kafelki[0].rzeczy.length, Math.min(3, naMiejsce));
  });
  test(`Pas Alchemika: 3 preparaty po ${naMiejsce} w miejscu zajmują miejsca na broń (${zajete})`, () => {
    const u = rozlozEkwipunek([pas("pasPreparatow", naMiejsce), preparat(3, { wPasie: 3 })]);
    assert.deepEqual([u.pasPreparatow.ile, u.uzbrojenie.ile, u.uzytkowe.ile], [3, zajete, 0]);
  });
}

test("rzeczy z pasa liczą się do limitu cudzych miejsc, a pas nie dolicza Ciężaru drugi raz", () => {
  assert.deepEqual(nadmiar([pas("pasBroni"), noz("pas"), noz("pas"), przedmiot("Lina"), przedmiot("Łom")]), [0, 1, 0]);
  assert.deepEqual(nadmiar([pas("pasBroni"), noz("pas"), noz("pas"), noz("pas"), noz("pas")]), [0, 1, 0]);
});

test("zdjęty pas oddaje rzeczy na zwykłe miejsca, a pas ze schowka zabiera je do schowka", () => {
  const zdjety = rozlozEkwipunek([pas("pasBroni", 1, { aktywna: false }), noz("pas")]);
  assert.deepEqual([zdjety.pasBroni, zdjety.uzbrojenie.ile, zdjety.uzytkowe.ile, zdjety.naSobie.length], [null, 1, 0, 1]);
  const odlozony = rozlozEkwipunek([pas("pasBroni", 1, { miejsce: "schowek" }), noz("pas")]);
  assert.deepEqual([odlozony.pasBroni, odlozony.uzbrojenie.ile, odlozony.schowek.length], [null, 0, 2]);
});

test("do pasów pasuje broń miotana i jednoręczny pistolet albo preparat i rzecz medyczna", () => {
  assert.deepEqual([noz(), bron("Pistolet", { rodzaje: ["palna"] }), bron("Muszkiet", { rodzaje: ["palna", "dwureczna"] }), bron("Szabla"), rzecz("tarcza", "T")].map(i => pasujeDoPasa(i, "pasBroni")),
    [true, true, false, false, false]);
  assert.deepEqual([preparat(1), przedmiot("Bandaż"), przedmiot("Maść", { medyczny: true }), przedmiot("Lina")].map(i => pasujeDoPasa(i, "pasPreparatow")), [true, true, true, false]);
});

test("sztuki preparatu: suma nigdy nie przekracza ilości, a zużyta schodzi najpierw spod ręki", () => {
  const s = { ilosc: 4, wPasie: 1, wPlecaku: 1, wSchowku: 1 };
  assert.deepEqual(podzialSztuk(s), { reka: 1, pas: 1, plecak: 1, schowek: 1 });
  assert.deepEqual(podzialSztuk({ ...s, ilosc: 3 }), { reka: 0, pas: 1, plecak: 1, schowek: 1 });
  assert.deepEqual(podzialSztuk({ ...s, ilosc: 1 }), { reka: 0, pas: 0, plecak: 0, schowek: 1 });
  assert.deepEqual(przeniesSztuke(s, "reka", "pas"), { "system.wPlecaku": 1, "system.wPasie": 2, "system.wSchowku": 1 });
  assert.equal(przeniesSztuke({ ilosc: 1 }, "pas", "reka"), null);
  assert.deepEqual(usunSztuke(s, "plecak"), { "system.ilosc": 3, "system.wPlecaku": 0, "system.wPasie": 1, "system.wSchowku": 1 });
  assert.deepEqual([rozlozEkwipunek([preparat(0)]).uzytkowe.ile, rozlozEkwipunek([preparat(2)]).uzytkowe.ile], [0, 2]);
});

test("rzecz bez sensu w danym miejscu zostaje tam, gdzie była", () => {
  assert.equal(miejscePoUpuszczeniu(rzecz("pancerz", "Kolczuga"), "plecak"), null);
  assert.equal(miejscePoUpuszczeniu(bron("Topór"), "podreczny"), null);
  assert.equal(miejscePoUpuszczeniu(bron("Topór"), "pasBroni"), "pas");
  assert.equal(miejscePoUpuszczeniu(przedmiot("Plecak"), "plecak"), null);
  assert.equal(miejscePoUpuszczeniu(preparat(1), "pasPreparatow"), "pas");
});

test("dobyta z plecaka broń przechodzi do uzbrojenia, a z pasa zostaje w pasie", () => {
  const a = bron("Topór", { miejsce: "plecak", zalozona: false }), b = noz("pas");
  assert.deepEqual(zmianaReki(a, true, "plecak"), { _id: a.id, "system.zalozona": true, "system.miejsce": "uzbrojenie" });
  assert.deepEqual(zmianaReki(b, true, "pasBroni"), { _id: b.id, "system.zalozona": true });
  const lista = [przedmiot("Plecak"), pas("pasBroni"), a, b, bron("Kosa", { miejsce: "schowek" }), bron("Oszczep", { miejsce: "rzucona" })];
  assert.equal(przedmiotyDobycia([{ id: "s", name: "S", type: "bron", system: { miejsce: "schowek" } }], { miejscaRzeczy: false }).length, 1, "bestia dobywa bez względu na miejsce");
  assert.deepEqual(przedmiotyDobycia(lista).map(p => [p.nazwa, p.gdzie]), [["Topór", "plecak"], ["Nóż", "pasBroni"], ["Oszczep", "rzucone"]]);
  assert.equal(przedmiotyDobycia(lista).at(-1).zalozona, false, "rzucona broń nie jest w ręku");
});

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

test("rozbicie Ciężaru sumuje się do Ciężaru, także z ulgami", () => {
  for (const [cel, wartosc] of [["ciezarPancerza", 0], ["ciezarPancerza", -1], ["ciezar", -9]]) {
    const atuty = efektyAtutow([{ name: "Ulga", system: { efekty: [{ rodzaj: "statystyka", cel, wartosc, zawsze: true }] } }]);
    const s = policzPochodne(postac(), { pancerze: [{ obrona: 0, pancerz: 0, odpornosc: 0, ciezar: 2 }], ciezar: 5, niesie: { tarcze: 1, bron: 2, przedmioty: 0 },
      nadmiar: { bron: 1, przedmioty: 2, plecak: 0 }, atuty });
    assert.equal(s.ciezar.rozbicie.reduce((a, x) => a + x.wartosc, 0), s.ciezar.wartosc);
    assert.ok(s.ciezar.wartosc >= 3, "ulgi nie zmniejszają Ciężaru za rzeczy ponad limit");
  }
});

test("Kołczan: 20 pocisków na sztukę, strzał bierze z pierwszego noszonego, który coś ma", () => {
  assert.deepEqual([pociski(przedmiot("Kołczan")), pojemnoscKolczanu(przedmiot("Kołczan", { ilosc: 2 })), pociski(przedmiot("Kołczan", { pociski: 99 }))], [20, 40, 20]);
  const pusty = przedmiot("Kołczan", { pociski: 0 }), pelny = przedmiot("Kołczan", { pociski: 5 }), odlozony = przedmiot("Kołczan", { miejsce: "schowek" });
  assert.equal(kolczanDoStrzalu([odlozony, pusty, pelny]), pelny);
  assert.equal(kolczanDoStrzalu([odlozony, pusty]), null);
});

test("własny pakiet: kopia bez stanu z karty, notatka MG zostaje", () => {
  const miecz = kopiaDoPakietu({ name: "Miecz", type: "bron", img: "m.webp", flags: { "tales-of-eleora": { skroty: {} } }, system: { miejsce: "pas", zalozona: true, obrazenia: 3, trucizna: { dawki: 2 }, notatkaMG: "x" } }, "Compendium.a");
  assert.deepEqual(miecz, { name: "Miecz", type: "bron", img: "m.webp", system: { miejsce: "uzbrojenie", zalozona: false, obrazenia: 3, notatkaMG: "x" }, zrodlo: "Compendium.a" });
  assert.deepEqual(kopiaDoPakietu({ name: "Mikstura", type: "receptura", system: { ilosc: 0, wPasie: 1 } }).system, { ilosc: 1 });
  assert.equal(kopiaDoPakietu({ name: "Lina", type: "przedmiot", system: { miejsce: "schowek", ilosc: 4 } }).system.ilosc, 4);
  assert.equal(kopiaDoPakietu({ name: "Pierścień", type: "przedmiot", system: { miejsce: "ozdoba" } }).system.miejsce, "ozdoba");
  assert.deepEqual(rzeczZPakietu(miecz)._stats, { compendiumSource: "Compendium.a" });
});

test("własny pakiet: nazwy i kopie razem, a ze schowka wszystko trafia do schowka", () => {
  const kopie = [["Lina", "przedmiot", { ilosc: 3 }], ["Miecz", "bron", { zalozona: true }], ["Mikstura", "receptura", { ilosc: 2 }], ["Kolczuga", "pancerz", {}]]
    .map(([name, type, system]) => kopiaDoPakietu({ name, type, system }));
  const pakiet = przedmiot("Skrzynia", { zawartosc: ["Plecak"], pakiet: kopie });
  assert.ok(czyZestaw(pakiet) && !czyZestaw(przedmiot("Skrzynia")) && !czyZestaw(bron("Miecz")));
  const rozloz = dane => rozlozZestaw(dane, [przedmiot("Plecak"), ...kopiePakietu(dane).map(rzeczZPakietu)], "p1").map(r => r.system);
  const [, lina, miecz, mikstura] = rozloz(pakiet);
  assert.deepEqual([lina.miejsce, lina.ilosc, miecz.miejsce, miecz.zalozona, mikstura.ilosc], ["plecak", 3, "uzbrojenie", false, 2]);
  const schowek = rozloz(przedmiot("Skrzynia", { ...pakiet.system, miejsce: "schowek" }));
  assert.deepEqual([schowek[1].miejsce, schowek[2].miejsce, schowek[3].wSchowku, "miejsce" in schowek[4]], ["schowek", "schowek", 2, false]);
});

test("własny pakiet: sztuki z pakietu nie są dokupione, a ta sama receptura to jeden wpis", () => {
  const torba = przedmiot("Torba", { cena: "1 G" }), pochodnia = przedmiot("Pochodnia", { ilosc: 5, cena: "10 g" });
  const mikstura = { name: "Mikstura", type: "receptura", system: { ilosc: 2, cena: "5 g" } };
  const r = rozlozZestaw(torba, [pochodnia, mikstura, mikstura], "t1").map((x, i) => ({ ...x, id: `t${i}` }));
  assert.deepEqual(r.map(x => x.system.ilosc), [5, 4]);
  assert.equal(zakupy(r).suma, 100);
  r[0].system.ilosc = 7;
  assert.equal(zakupy(r).suma, 120);
});

test("nazwy usunięte z zestawu w oknie nie wracają z jego nazwy", () => {
  const pusty = { ...przedmiot("Zestaw Podróżny", { zawartosc: [] }), flags: { "tales-of-eleora": { wlasnaZawartosc: true } } };
  assert.ok(!czyZestaw(pusty));
});

test("Zestaw Podróżny: trzy rzeczy z jego znacznikiem, za cenę zestawu", () => {
  const F = "tales-of-eleora";
  const zestaw = przedmiot("Zestaw Podróżny", { cena: "1 G" }, {});
  assert.deepEqual(zawartoscZestawu(zestaw), ["Plecak", "Koce i Skóry", "Zestaw Obozowy"]);
  const czesci = [["Plecak", "10 g"], ["Koce i Skóry", "20 g"], ["Zestaw Obozowy", "80 g"]].map(([n, cena]) => przedmiot(n, { cena }));
  const rozloz = dane => rozlozZestaw(dane, czesci, "z1").map((r, i) => ({ ...r, id: `z${i}` }));
  const kupione = rozloz(zestaw);
  assert.deepEqual(kupione.map(r => r.system.miejsce), ["podreczny", "plecak", "plecak"]);
  assert.deepEqual(nazwyZrodlowe(kupione), ["Zestaw Podróżny"]);
  assert.deepEqual([zakupy(kupione).suma, zakupy(kupione).pozycje.length], [100, 1]);
  assert.equal(zakupy([...kupione, przedmiot("Lina", { cena: "50 g" })]).suma, 150);
  // Od stanu za darmo: po znaczniku albo po nazwie z listy stanu.
  const stan = { id: "s1", name: "Kmieć", type: "stan", system: { koszt: 0, limitGryfow: 5, ekwipunek: ["Zestaw Podróżny"] } };
  const odStanu = rozloz({ ...zestaw, flags: { [F]: { odPoczatku: { zrodlo: "s1" } } } });
  assert.ok(odStanu.every(r => r.flags[F].odPoczatku.zrodlo === "s1"));
  assert.equal(zakupy([stan, ...odStanu]).suma, 0);
  assert.equal(zakupy([stan, ...kupione]).suma, 0);
  // Dokupiona sztuka jednej z rzeczy liczy się po jej cenie.
  odStanu[1].system.ilosc = 2;
  assert.equal(zakupy([stan, ...odStanu]).suma, 20);
  assert.deepEqual(rozloz(przedmiot("Zestaw Podróżny", { miejsce: "schowek" })).map(r => r.system.miejsce), ["schowek", "schowek", "schowek"]);
});

test("zużyte sztuki preparatu schodzą z zapisu miejsc", () => {
  assert.deepEqual(miejscaSztuk({ ilosc: 0, wSchowku: 3 }), { "system.wPlecaku": 0, "system.wPasie": 0, "system.wSchowku": 0 });
  assert.deepEqual(miejscaSztuk({ ilosc: 5, wSchowku: 3 }), { "system.wPlecaku": 0, "system.wPasie": 0, "system.wSchowku": 3 });
});
