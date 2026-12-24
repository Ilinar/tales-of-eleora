// Praca w Oknie: Praca Zarobkowa, Walki, Kradzież, Alchemia i zdolności plemion do Okna (partia 6.5).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { importuj } from "../tools/import-tresci.mjs";
import { daneEksportu } from "../module/rules/eksport.mjs";
import { efektyAtutow, wierszePuliZAtutow } from "../module/rules/atuty.mjs";
import { bezLiczby } from "../module/rules/efekty-czasowe.mjs";
import {
  RODZAJE_PRACY, rodzajePracy, umiejetnosciPracy, rzemiosloDla, zarobekPracy, walki, kradziez, narzedziaAlchemii,
  sukcesyAlchemii, dodajDoSakiewki, maEfektOkna
} from "../module/rules/okno.mjs";
import { EFEKTY_ATUTOW, MIEJSCA_KRADZIEZY, NARZEDZIA_ALCHEMII, UMIEJETNOSCI_BOJOWE, ZAROBEK_OKNA } from "../module/config.mjs";

const plik = s => dokument(s, rozbierz(fs.readFileSync(new URL(`../content/${s}`, import.meta.url), "utf8")));
const lang = JSON.parse(fs.readFileSync(new URL("../lang/pl.json", import.meta.url), "utf8"));
const okno = cel => ({ rodzaj: "okno", cel, wartosc: 1 });

test("liczby Pracy są w jednym miejscu i zgadzają się z tabelami ze strony", () => {
  assert.deepEqual(ZAROBEK_OKNA, { praca: 5, walki: 10 });
  assert.deepEqual(Object.fromEntries(Object.entries(MIEJSCA_KRADZIEZY).map(([k, m]) => [k, [m.nagroda, m.trudnosc, m.kara]])),
    { wies: [5, 1, "chlosta"], miasteczko: [10, 2, "wiezienie"], miasto: [20, 3, "wiezienie"], dwor: [30, 4, "reka"] });
  assert.deepEqual(NARZEDZIA_ALCHEMII.map(x => [x.nazwa, x.kosci]), [["Zestaw Alchemiczny", 2], ["Pracownia Alchemiczna", 5]]);
});

test("Praca Zarobkowa: 5 groszy za sukces, z Rzemiosłem razy dwa (przykłady ze strony)", () => {
  assert.deepEqual(zarobekPracy(5), { sukcesy: 5, zaSukces: 5, grosze: 25 });
  assert.deepEqual(zarobekPracy(3, true), { sukcesy: 3, zaSukces: 10, grosze: 30 });
  assert.equal(zarobekPracy(-1).grosze, 0);
});

test("Walki: 10 groszy za sukces, 1 obrażenie za każdą kość bez sukcesu; Heroizm nie zmniejsza obrażeń", () => {
  // Przykład ze strony: 8 kości, 4 sukcesy → 40 groszy i 4 obrażenia.
  assert.deepEqual(walki([1, 2, 3, 3, 4, 5, 6, 6], 4, 4), { sukcesy: 4, zaSukces: 10, grosze: 40, obrazenia: 4 });
  // Kość Heroizmu: sukces więcej, obrażenia te same.
  assert.deepEqual(walki([1, 2, 3, 3, 4, 5, 6, 6], 4, 5), { sukcesy: 5, zaSukces: 10, grosze: 50, obrazenia: 4 });
  assert.equal(walki([1, 2, 3], 3, 1).obrazenia, 2);
});

test("Kradzież: nagroda za każdy sukces albo kara z tabeli", () => {
  // Przykład ze strony: miasteczko, 4 sukcesy → 40 groszy; 1 sukces → jedno Okno w więzieniu.
  assert.deepEqual(kradziez("miasteczko", 4), { udana: true, grosze: 40, brakuje: 0, kara: null, obrazenia: 0, okien: 0 });
  assert.deepEqual(kradziez("miasteczko", 1), { udana: false, grosze: 0, brakuje: 1, kara: "wiezienie", obrazenia: 0, okien: 1 });
  // Miasto: 2 Okna za brakujący sukces.
  assert.equal(kradziez("miasto", 1).okien, 4);
  // Wieś: Chłosta to połowa Zdrowia maksymalnego w dół.
  assert.deepEqual(kradziez("wies", 0, { zdrowieMax: 25 }), { udana: false, grosze: 0, brakuje: 1, kara: "chlosta", obrazenia: 12, okien: 0 });
  assert.equal(kradziez("dwor", 3).kara, "reka");
  assert.equal(kradziez("dwor", 4).grosze, 120);
  // Trudność poprawiona w oknie testu wygrywa z tabelą (najmniej 1).
  assert.equal(kradziez("miasto", 2, { trudnosc: 2 }).udana, true);
  assert.equal(kradziez("wies", 0, { trudnosc: 0 }).udana, false);
});

test("umiejętności Pracy: niebojowe, bojowe, Kradzież z Tołhajem, Polowanie z cechą Luborian", () => {
  const zarobkowa = umiejetnosciPracy("zarobkowa");
  assert.ok(!UMIEJETNOSCI_BOJOWE.some(u => zarobkowa.includes(u)));
  assert.ok(zarobkowa.includes("percepcja") && zarobkowa.includes("alchemia"));
  assert.deepEqual(umiejetnosciPracy("walki"), UMIEJETNOSCI_BOJOWE);
  assert.deepEqual(umiejetnosciPracy("kradziez"), ["kradziez"]);
  assert.deepEqual(umiejetnosciPracy("kradziez", [okno("kradziezBojowa")]), ["kradziez", ...UMIEJETNOSCI_BOJOWE, "alchemia"]);
  assert.deepEqual(umiejetnosciPracy("polowanie"), ["percepcja", "zwierzeta"]);
  assert.deepEqual(umiejetnosciPracy("alchemia"), ["alchemia"]);
  assert.deepEqual(rodzajePracy([]), RODZAJE_PRACY.filter(r => r !== "polowanie"));
  assert.deepEqual(rodzajePracy([okno("polowanie")]), RODZAJE_PRACY);
  for (const r of RODZAJE_PRACY) assert.ok(lang.EL.Praca.rodzaj[r], r);
});

test("Rzemiosło rozpoznane po umiejętności z atutu", () => {
  const przedmioty = [
    { name: "Bogaty", type: "cecha", system: { poczatek: { umiejetnosci: [{ umiejetnosc: "handel", poziom: 1 }] } } },
    { name: "Rzemiosło: Miecznik", type: "cecha", system: { poczatek: { umiejetnosci: [{ umiejetnosc: "atletyka", poziom: 2 }] } } },
    { name: "Rzemiosło: Skryba", type: "przedmiot", system: { poczatek: { umiejetnosci: [{ umiejetnosc: "wiedza", poziom: 2 }] } } }
  ];
  assert.equal(rzemiosloDla("atletyka", przedmioty), "Rzemiosło: Miecznik");
  assert.equal(rzemiosloDla("handel", przedmioty), "");
  assert.equal(rzemiosloDla("wiedza", przedmioty), "");
  // Atuty Rzemiosła z treści mają umiejętność startową w „poczatek.umiejetnosci”.
  const kowal = plik("atuty/rzemioslo-miecznik.md");
  assert.equal(rzemiosloDla("atletyka", [{ name: kowal.name, type: kowal.type, system: kowal.system }]), "Rzemiosło: Miecznik");
});

test("Narzędzia Alchemiczne: pozycje zaznaczone, bez dublowania pozycji z efektu Zestawu", () => {
  const zwykle = [{ etykieta: "Alchemia", wartosc: 2, aktywne: true }];
  const a = narzedziaAlchemii(["Pracownia Alchemiczna", "Lina"], zwykle);
  assert.deepEqual(a.nowe, [{ etykieta: "Pracownia Alchemiczna", wartosc: 5, aktywne: true }]);
  assert.deepEqual(a.wiersze, zwykle);
  // Zestaw jako przedmiot podręczny daje już pozycję efektem „pula: alchemia” (do zaznaczenia): okno ją zaznacza.
  const zestaw = plik("przedmioty/zestaw-alchemiczny.md");
  const zEfektu = wierszePuliZAtutow(efektyAtutow([{ name: zestaw.name, system: zestaw.system }]), ["alchemia"]);
  assert.equal(zEfektu[0].aktywne, false);
  const b = narzedziaAlchemii(["Zestaw Alchemiczny"], [...zwykle, ...zEfektu]);
  assert.deepEqual(b.nowe, []);
  assert.equal(b.wiersze[1].aktywne, true);
  // Zestaw w schowku (bez efektu na liście): własna pozycja +2.
  assert.deepEqual(narzedziaAlchemii(["Zestaw Alchemiczny"], zwykle).nowe, [{ etykieta: "Zestaw Alchemiczny", wartosc: 2, aktywne: true }]);
});

test("sakiewka: grosze ponad 100 zamieniają się w Gryfy, cofnięcie nie schodzi poniżej zera", () => {
  assert.deepEqual(dodajDoSakiewki({ gryfy: 1, grosze: 90 }, 25), { gryfy: 2, grosze: 15 });
  assert.deepEqual(dodajDoSakiewki({ gryfy: 0, grosze: 0 }, 40), { gryfy: 0, grosze: 40 });
  assert.deepEqual(dodajDoSakiewki({ gryfy: 1, grosze: 10 }, -30), { gryfy: 0, grosze: 80 });
  assert.deepEqual(dodajDoSakiewki({ gryfy: 0, grosze: 10 }, -30), { gryfy: 0, grosze: 0 });
  assert.deepEqual(dodajDoSakiewki(undefined, 5), { gryfy: 0, grosze: 5 });
});

test("zdolności do Okna z treści dają efekty „okno”", () => {
  const efekty = s => { const d = plik(s); return efektyAtutow([{ name: d.name, system: d.system }]); };
  assert.ok(maEfektOkna(efekty("plemiona/kharowie.md"), "kradziezBojowa"));
  assert.ok(maEfektOkna(efekty("plemiona/luborianie.md"), "polowanie"));
  assert.ok(maEfektOkna(efekty("plemiona/beregowie.md"), "plotkowanieWPracy"));
  const panorianie = efekty("plemiona/panorianie.md");
  assert.ok(maEfektOkna(panorianie, "pracaWOdpoczynku"));
  // Kara 2 kości w teście Odpoczynku do zaznaczenia.
  assert.deepEqual(wierszePuliZAtutow(panorianie, ["odpoczynek"]).map(w => [w.etykieta, w.wartosc, w.aktywne]),
    [["Panorianie: Trochę boli, ale dam radę…", -2, false]]);
  assert.equal(sukcesyAlchemii(efekty("plemiona/mazowie.md")), 1);
  const alchemik = plik("archetypy/alchemik/_archetyp.md");
  assert.ok(JSON.stringify(alchemik).includes('"rodzaj":"okno","cel":"arcyalchemia"'));
});

test("efekt „okno”: cele z nazwą w lang, liczba tylko przy darmowych sukcesach, nie w efekcie nakładanym", t => {
  for (const c of EFEKTY_ATUTOW.okno.cele) assert.ok(lang.EL.Atut.celOkna[c], c);
  assert.ok(lang.EL.Atut.rodzaj.okno);
  assert.equal(bezLiczby({ rodzaj: "okno", cel: "polowanie" }), true);
  assert.equal(bezLiczby({ rodzaj: "okno", cel: "sukcesAlchemii" }), false);
  const atut = e => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [e] }, opis: "" });
  assert.throws(() => atut({ okno: "polowanie", wartosc: 1 }), /nie ma liczby/);
  assert.throws(() => atut({ okno: "zbieranie" }), /nieznany cel/);
  assert.equal(atut({ okno: "sukcesAlchemii", wartosc: 2 }).system.efekty[0].wartosc, 2);
  assert.throws(() => dokument("preparaty/x.md", { naglowek: { typ: "receptura", nazwa: "X", czasowy: { tury: 1, efekty: [{ okno: "polowanie" }] } }, opis: "" }),
    /okno/);
  // Import z Foundry: efekt wraca do pliku bez zmian.
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "eleora-praca-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const efekt = e => ({ wartosc: 1, naPoziom: "", typ: "", zawsze: true, nazwa: "", opis: "", atrybut: "", atak: "", ...e });
  const wpis = { name: "Próba Okna", type: "cecha", system: { opis: "", rodzaj: "pozytywna", koszt: 0,
    efekty: [efekt({ rodzaj: "okno", cel: "polowanie" }), efekt({ rodzaj: "okno", cel: "sukcesAlchemii", wartosc: 2 })],
    czasowy: { nazwa: "", tury: 1, koniec: "turaCelu", efekty: [], stany: [] } } };
  const r = importuj(daneEksportu([wpis]), { tresc: dir });
  assert.deepEqual(r.bledy, []);
  const tresc = fs.readFileSync(path.join(dir, "atuty/proba-okna.md"), "utf8");
  assert.match(tresc, /- okno: polowanie\n {2}- okno: sukcesAlchemii\n {4}wartosc: 2\n/);
});
