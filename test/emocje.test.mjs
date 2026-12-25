import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  skladniki, czyZlozona, czySkupiona, skupienie, inneSkupione, poziomPrzypisany, poziomyPrzypisania, mocEmanacji,
  pasujeEmanacja, pasujaceEmanacje, trudnoscWyladowania, wyladowanie, wzmocnieniaEmanacji, emocjePoWyladowaniu,
  wybuchyPoZerwaniu, limitRozladowania, rozladuj, skutekRozladowania
} from "../module/rules/emocje.mjs";
import { MAGIA, EMOCJE, EMOCJE_ZLOZONE } from "../module/config.mjs";
import { domyslnyKoniec } from "../module/rules/efekty-czasowe.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

const zero = { gniew: 0, smutek: 0, strach: 0, radosc: 0 };
const ogien = { name: "Ogień", emocja: "gniew", poziom: 1, przypisanyPoziom: 0 };
const lanca = { name: "Lanca Gniewu", emocja: "gniew", poziom: 2, przypisanyPoziom: 0 };
const izolacja = { name: "Izolacja", emocja: "wstret", poziom: 2, przypisanyPoziom: 0, wymaganaMoc: { gniew: 1, smutek: 1 } };

test("emocje: emocje złożone powstają z dwóch podstawowych", () => {
  assert.deepEqual(skladniki("gniew"), ["gniew"]);
  assert.deepEqual(skladniki("wstret"), ["gniew", "smutek"]);
  assert.deepEqual(skladniki("zwatpienie"), ["smutek", "strach"]);
  assert.deepEqual(skladniki("oddanie"), ["strach", "radosc"]);
  assert.deepEqual(skladniki("entuzjazm"), ["radosc", "gniew"]);
  assert.deepEqual(skladniki("cokolwiek"), []);
  assert.equal(czyZlozona("wstret"), true);
  assert.equal(czyZlozona("gniew"), false);
  assert.deepEqual(EMOCJE_ZLOZONE, ["wstret", "zwatpienie", "oddanie", "entuzjazm"]);
  for (const k of EMOCJE_ZLOZONE) assert.equal(EMOCJE[k].z.length, 2);
});

test("emocje: Skupienie dodaje 1 punkt Mocy za każdy sukces", () => {
  const r = skupienie({ ...zero, gniew: 1 }, "gniew", 2);
  assert.deepEqual(r, { emocje: { ...zero, gniew: 3 }, dodane: 2, razem: 3 });
  // Brak sukcesów nic nie skupia; ujemne sukcesy to 0.
  assert.deepEqual(skupienie(zero, "strach", 0).emocje, zero);
  assert.equal(skupienie(zero, "strach", -2).dodane, 0);
  // Emocja złożona nie ma własnej Mocy.
  assert.deepEqual(skupienie(zero, "wstret", 3), { emocje: zero, dodane: 0, razem: 0 });
  assert.equal(czySkupiona(zero), false);
  assert.equal(czySkupiona({ radosc: 1 }), true);
  assert.deepEqual(inneSkupione({ gniew: 2, smutek: 1 }, "gniew"), ["smutek"]);
});

test("emocje: Moc Emanacji podstawowej i złożonej", () => {
  const emocje = { gniew: 2, smutek: 1, strach: 0, radosc: 3 };
  assert.equal(mocEmanacji(emocje, ogien), 2);
  assert.equal(mocEmanacji(emocje, izolacja), 3);                       // Gniew + Smutek
  assert.equal(mocEmanacji(emocje, { emocja: "entuzjazm" }), 5);        // Radość + Gniew
  assert.equal(mocEmanacji(emocje, { emocja: "zwatpienie" }), 1);
  assert.equal(trudnoscWyladowania(emocje, izolacja), 3);
});

test("emocje: pasuje Emanacja o poziomie równym Mocy, złożona też z wymaganiami", () => {
  assert.equal(pasujeEmanacja({ gniew: 1 }, ogien), true);
  assert.equal(pasujeEmanacja({ gniew: 2 }, ogien), false);
  assert.equal(pasujeEmanacja({ gniew: 2 }, { ...ogien, przypisanyPoziom: 2 }), true);
  assert.equal(pasujeEmanacja(zero, { ...ogien, poziom: 0 }), false);        // bez Mocy nic nie pasuje
  // Złożona: suma równa poziomowi i każda emocja co najmniej z wymagań.
  assert.equal(pasujeEmanacja({ gniew: 1, smutek: 1 }, izolacja), true);
  assert.equal(pasujeEmanacja({ gniew: 2, smutek: 0 }, izolacja), false);
  assert.equal(pasujeEmanacja({ gniew: 2, smutek: 1 }, izolacja), false);
  assert.equal(pasujeEmanacja({ gniew: 2, smutek: 1 }, { ...izolacja, przypisanyPoziom: 3 }), true);
  const lista = [ogien, lanca, izolacja, { ...lanca, name: "Lanca 3", przypisanyPoziom: 3 }];
  assert.deepEqual(pasujaceEmanacje({ gniew: 2 }, lista).map(e => e.name), ["Lanca Gniewu"]);
  assert.deepEqual(pasujaceEmanacje({ gniew: 1, smutek: 1 }, lista).map(e => e.name), ["Ogień", "Izolacja"]);   // Gniew 1 sam albo ze Smutkiem
  assert.deepEqual(pasujaceEmanacje({ gniew: 3 }, lista).map(e => e.name), ["Lanca 3"]);
});

test("emocje: przypisany poziom jest od poziomu Emanacji do Intuicji, najwyżej 6", () => {
  assert.equal(poziomPrzypisany(ogien), 1);
  assert.equal(poziomPrzypisany({ poziom: 2, przypisanyPoziom: 4 }), 4);
  assert.equal(poziomPrzypisany({ poziom: 3, przypisanyPoziom: 1 }), 3);   // nie niżej niż własny
  assert.deepEqual(poziomyPrzypisania(2, 4), [2, 3, 4]);
  assert.deepEqual(poziomyPrzypisania(1, 9), [1, 2, 3, 4, 5, 6]);
  assert.deepEqual(poziomyPrzypisania(3, 1), [3]);
});

test("emocje: Wyładowanie udane, nieudane i bez Emanacji", () => {
  assert.deepEqual(wyladowanie({ sukcesy: 4, trudnosc: 2, emanacja: lanca }), { udane: true, przesycenia: 2, wybuch: false });
  assert.deepEqual(wyladowanie({ sukcesy: 2, trudnosc: 2, emanacja: lanca }), { udane: true, przesycenia: 0, wybuch: false });
  assert.deepEqual(wyladowanie({ sukcesy: 1, trudnosc: 2, emanacja: lanca }), { udane: false, przesycenia: 0, wybuch: true });
  // Bez pasującej Emanacji Moc wybucha nawet przy wielu sukcesach.
  assert.deepEqual(wyladowanie({ sukcesy: 5, trudnosc: 2, emanacja: null }), { udane: false, przesycenia: 0, wybuch: true });
  assert.equal(wyladowanie({ sukcesy: 0, trudnosc: 0, emanacja: lanca }).udane, false);
  // Po udanym wyładowane emocje wracają do 0, inne zostają.
  assert.deepEqual(emocjePoWyladowaniu({ gniew: 1, smutek: 1, radosc: 2 }, izolacja), { ...zero, radosc: 2 });
});

test("emocje: Wzmocnienia z przypisanego poziomu i z Przesyceń", () => {
  assert.deepEqual(wzmocnieniaEmanacji(ogien, 0), { wzmocnienia: 0, przesycenia: 0, zaPrzesycenia: 0, mozliwe: 0 });
  assert.equal(wzmocnieniaEmanacji({ ...ogien, przypisanyPoziom: 4 }, 0).wzmocnienia, 3);
  // Dzika Emanacja: co 3 Przesycenia jedno Wzmocnienie, reszta zostaje.
  assert.equal(MAGIA.emocje.przesyceniaNaWzmocnienie, 3);
  assert.deepEqual(wzmocnieniaEmanacji({ ...ogien, przypisanyPoziom: 2 }, 7, { zamien: 7 }),
    { wzmocnienia: 3, przesycenia: 1, zaPrzesycenia: 2, mozliwe: 2 });
  assert.deepEqual(wzmocnieniaEmanacji(ogien, 7, { zamien: 3 }), { wzmocnienia: 1, przesycenia: 4, zaPrzesycenia: 1, mozliwe: 2 });
  assert.equal(wzmocnieniaEmanacji(ogien, 2, { zamien: 9 }).zaPrzesycenia, 0);
});

test("emocje: Wybuch Mocy po Zerwaniu dla każdej skupionej emocji", () => {
  assert.deepEqual(wybuchyPoZerwaniu(zero), []);
  assert.deepEqual(wybuchyPoZerwaniu({ gniew: 2, strach: 1 }), [
    { emocja: "gniew", tabele: ["gniew"], moc: 2 },
    { emocja: "strach", tabele: ["strach"], moc: 1 }
  ]);
  // Nieudana Emanacja złożona: jej emocje dają jeden Wybuch z sumą Mocy, pozostałe osobno.
  assert.deepEqual(wybuchyPoZerwaniu({ gniew: 2, smutek: 1, radosc: 3 }, { emanacja: izolacja }), [
    { emocja: "wstret", tabele: ["gniew", "smutek"], moc: 3 },
    { emocja: "radosc", tabele: ["radosc"], moc: 3 }
  ]);
  // Tabele tylko emocji, które miały Moc.
  assert.deepEqual(wybuchyPoZerwaniu({ gniew: 2 }, { emanacja: izolacja }), [{ emocja: "wstret", tabele: ["gniew"], moc: 2 }]);
  // Emanacja podstawowa nie łączy niczego.
  assert.equal(wybuchyPoZerwaniu({ gniew: 1, smutek: 1 }, { emanacja: ogien }).length, 2);
  assert.deepEqual(MAGIA.emocje.zerwanie, { wybuch: true });
});

test("emocje: Rozładowanie zdejmuje najwyżej limit punktów jednej emocji", () => {
  assert.equal(limitRozladowania([]), 2);
  assert.equal(limitRozladowania(["Upust Emocji"]), 4);
  assert.equal(limitRozladowania(["upust emocji", "Potężne Rozładowanie"]), 6);
  assert.deepEqual(rozladuj({ gniew: 5 }, "gniew", 4, 2), { emocje: { ...zero, gniew: 3 }, zdjete: 2 });
  assert.deepEqual(rozladuj({ gniew: 1 }, "gniew", 4, 6), { emocje: zero, zdjete: 1 });
  assert.equal(rozladuj({ gniew: 1 }, "wstret", 1).zdjete, 0);
});

test("emocje: Emanacja domyślnie trwa do następnej tury rzucającego", () => {
  assert.equal(domyslnyKoniec("emanacja"), "nastepnaTuraUzywajacego");
});

const emanacja = (sciezka, naglowek, opis = "Opis.") => dokument(sciezka, { naglowek: { typ: "emanacja", nazwa: "X", poziom: 2, ...naglowek }, opis });

test("pola: Emanacja bierze emocję z folderu i sprawdza wymaganą Moc", () => {
  const d = emanacja("dzika-magia/wstret/x.md", { wymaganaMoc: { gniew: 1, smutek: 1 } });
  assert.equal(d.type, "emanacja");
  assert.equal(d.system.emocja, "wstret");
  assert.deepEqual(d.system.wymaganaMoc, { gniew: 1, smutek: 1, strach: 0, radosc: 0 });
  assert.equal(emanacja("dzika-magia/gniew/x.md", {}).system.emocja, "gniew");
  assert.throws(() => emanacja("dzika-magia/x.md", {}), /folderze emocji/);
  assert.throws(() => emanacja("dzika-magia/zlosc/x.md", {}), /folderze emocji/);
  assert.throws(() => emanacja("dzika-magia/wstret/x.md", {}), /obiema jej emocjami/);
  assert.throws(() => emanacja("dzika-magia/wstret/x.md", { wymaganaMoc: { gniew: 1, strach: 1 } }), /obiema jej emocjami/);
  assert.throws(() => emanacja("dzika-magia/gniew/x.md", { wymaganaMoc: { gniew: 2 } }), /usuń „wymaganaMoc”/);
  assert.throws(() => emanacja("dzika-magia/wstret/x.md", { wymaganaMoc: { gniew: 1, zlosc: 1 } }), /nieznana emocja/);
});

test("pola: tabela z nagłówków „## N – Nazwa” daje RollTable", () => {
  const opis = "Wstęp tabeli.\n\n## 1 – Pierwszy\n\nTekst *jeden*.\n\n## 2–4 – Środek\n\nTekst dwa.\n\n## 5 - Ostatni\n\nTrzy.";
  const t = dokument("tabele/proba.md", { naglowek: { typ: "tabela", nazwa: "Próba", emocja: "gniew" }, opis });
  assert.equal(t._key, `!tables!${t._id}`);
  assert.equal(t.formula, "1d5");
  assert.match(t.description, /Wstęp tabeli/);
  assert.deepEqual(t.flags, { "tales-of-eleora": { emocja: "gniew" } });
  assert.deepEqual(t.results.map(r => [r.name, r.range, r.weight]), [["Pierwszy", [1, 1], 1], ["Środek", [2, 4], 3], ["Ostatni", [5, 5], 1]]);
  assert.match(t.results[0].description, /<em>jeden<\/em>/);
  assert.equal(t.results[1]._key, `!tables.results!${t._id}.${t.results[1]._id}`);
  assert.equal(dokument("tabele/p.md", { naglowek: { typ: "tabela", nazwa: "P", formula: "1d8" }, opis }).formula, "1d8");
  const zla = (o, n = {}) => () => dokument("tabele/p.md", { naglowek: { typ: "tabela", nazwa: "P", ...n }, opis: o });
  assert.throws(zla("Bez wyników."), /nie ma wyników/);
  assert.throws(zla("## 1 – A\n\n## 3 – B"), /oczekiwany numer 2/);
  assert.throws(zla("## Nagłówek\n\nx"), /to nie wynik tabeli/);
  assert.throws(zla("## 1 – A", { emocja: "wstret" }), /emocja/);
  assert.throws(zla("## 1 – A", { inne: 1 }), /nieznane pole/);
});

test("Rozładowanie: skutek emocji do przycisku „Nałóż”", () => {
  const gniew = skutekRozladowania("gniew", 1);
  assert.deepEqual(gniew.obrazenia, [{ typ: "obuchowe", wartosc: 2, nieuniknione: false, rosnie: false }]);
  assert.equal(skutekRozladowania("gniew", 4).obrazenia[0].wartosc, 8);
  assert.deepEqual([gniew.efekty, gniew.stany], [[], []]);
  const smutek = skutekRozladowania("smutek", 2);
  assert.deepEqual(smutek.stany, [{ stan: "unieruchomienie", poziom: 1, sila: 2 }]);
  assert.equal(smutek.tury, 0);
  const strach = skutekRozladowania("strach", 3);
  assert.deepEqual(strach.efekty, [{ rodzaj: "pula", cel: "obrona", wartosc: 3, zawsze: true }]);
  assert.deepEqual([strach.tury, strach.koniec], [1, "turaBiezaca"]);
  assert.equal(skutekRozladowania("radosc", 2), null);
  assert.equal(skutekRozladowania("gniew", 0), null);
});

test("treść: cztery tabele Wybuchu Mocy po 6 wyników i wzorcowe Emanacje", () => {
  for (const emocja of ["gniew", "smutek", "strach", "radosc"]) {
    const sciezka = `tabele/wybuch-mocy-${emocja}.md`;
    const t = dokument(sciezka, rozbierz(fs.readFileSync(new URL(`../content/${sciezka}`, import.meta.url), "utf8")));
    assert.equal(t.formula, "1d6", sciezka);
    assert.equal(t.results.length, 6, sciezka);
    assert.equal(t.flags["tales-of-eleora"].emocja, emocja, sciezka);
  }
  const czytaj = s => dokument(s, rozbierz(fs.readFileSync(new URL(`../content/${s}`, import.meta.url), "utf8")));
  const ogienD = czytaj("dzika-magia/gniew/ogien.md");
  assert.equal(ogienD.system.czasowy.stany.filter(s => s.rosnie).length, 1);
  assert.equal(czytaj("dzika-magia/gniew/lanca-gniewu.md").system.czasowy.obrazenia[1].wartosc, 3);
  assert.equal(czytaj("dzika-magia/wstret/izolacja.md").system.wymaganaMoc.smutek, 1);
});

test("Emanacja złożona z wymaganiami ponad poziom: bez darmowych Wzmocnień", async () => {
  const { poziomBazowy, poziomPrzypisany, wzmocnieniaEmanacji, pasujeEmanacja } = await import("../module/rules/emocje.mjs");
  const igly = { emocja: "wstret", poziom: 2, wymaganaMoc: { gniew: 3, smutek: 2 } };
  assert.equal(poziomBazowy(igly), 5);
  assert.equal(poziomPrzypisany(igly), 5);
  assert.equal(wzmocnieniaEmanacji(igly, 0).wzmocnienia, 0);
  assert.equal(wzmocnieniaEmanacji({ ...igly, przypisanyPoziom: 6 }, 0).wzmocnienia, 1);
  assert.equal(poziomBazowy({ emocja: "gniew", poziom: 3 }), 3);
});
