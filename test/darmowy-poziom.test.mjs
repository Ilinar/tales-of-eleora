// Darmowy poziom umiejętności: Trening Bojowy i Wzrost Mocy (partia 4.10p w docs/PODRECZNIK-STAN.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { przedmiotNaPlik, doPorownania } from "../tools/import-tresci.mjs";
import { daneEksportu } from "../module/rules/eksport.mjs";
import { GRUPY_DARMOWEGO_POZIOMU } from "../module/config.mjs";
import { bezLiczby } from "../module/rules/efekty-czasowe.mjs";
import {
  oczekiwaneZdolnosci, darmowePoziomy, podniesDarmowy, cofnijDarmowy, rabatyDarmowychPoziomow, kosztPostaci, zmianyKosztu, limitZAtrybutu, limitDarmowego
} from "../module/rules/rozwoj.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));
const darmowy = umiejetnosc => ({ rodzaj: "kosztRozwoju", cel: "darmowyPoziom", wartosc: 1, umiejetnosc });

/** Zdolności archetypu na danym poziomie, jak na karcie (przedmioty „zdolnosc”). */
function zdolnosci(plik, poziom) {
  const archetyp = { id: "a", ...tresc(plik) };
  return oczekiwaneZdolnosci([{ archetyp, typ: null, poziom }]).map((o, i) => ({ id: `z${i}`, name: o.nazwa, type: "zdolnosc", system: { ...o, wybor: [] } }));
}

test("grupy: bojowa jak w Treningu Bojowym, Charyzma bez umiejętności Magii", () => {
  assert.deepEqual(GRUPY_DARMOWEGO_POZIOMU.bojowa, ["alchemia", "bronCiezka", "bronLekka", "walkaWrecz"]);
  assert.deepEqual(GRUPY_DARMOWEGO_POZIOMU.charyzma, ["perswazja", "blef", "zastraszanie", "handel"]);
  assert.equal(bezLiczby(darmowy("bojowa")), true);
  // Darmowy poziom nie zmienia kosztu atrybutów.
  assert.deepEqual(zmianyKosztu([darmowy("bojowa")]), { atrybuty: {}, nowaUmiejetnosc: 0 });
});

test("Podnieś: umiejętność o 1 wyżej, zdolność pamięta wybór, drugi raz nie działa; Cofnij przywraca", () => {
  const system = { efekty: [darmowy("bojowa")], wybor: [] };
  assert.deepEqual(darmowePoziomy(system), [{ nr: 0, opcje: GRUPY_DARMOWEGO_POZIOMU.bojowa, umiejetnosc: "", poziom: 0 }]);
  assert.equal(podniesDarmowy(system, 0, "perswazja", 2), null, "spoza grupy");
  const w = podniesDarmowy(system, 0, "bronLekka", 2);
  assert.deepEqual(w, { umiejetnosc: "bronLekka", poziom: 3, wybor: [{ umiejetnosc: "bronLekka", poziom: 3 }] });
  const po = { ...system, wybor: w.wybor };
  assert.deepEqual(darmowePoziomy(po)[0], { nr: 0, opcje: GRUPY_DARMOWEGO_POZIOMU.bojowa, umiejetnosc: "bronLekka", poziom: 3 });
  assert.equal(podniesDarmowy(po, 0, "bronLekka", 3), null, "ten poziom już wykorzystany");
  assert.deepEqual(cofnijDarmowy(po, 0, 3), { umiejetnosc: "bronLekka", poziom: 2, wybor: [{ umiejetnosc: "", poziom: 0 }] });
  // Gracz zmienił umiejętność ręcznie: cofnięcie zwalnia przycisk, poziomu nie rusza.
  assert.equal(cofnijDarmowy(po, 0, 5).poziom, null);
  assert.equal(cofnijDarmowy(system, 0, 3), null, "nic do cofnięcia");
});

test("Kawalerzysta: dwa efekty na jednym poziomie, każdy z jedną umiejętnością; drugi zapisuje się bez dziury", () => {
  const system = { efekty: [{ rodzaj: "pula", cel: "atak" }, darmowy("bronCiezka"), darmowy("bronLekka")], wybor: [] };
  const d = darmowePoziomy(system);
  assert.deepEqual(d.map(x => [x.nr, x.opcje, x.umiejetnosc]), [[0, ["bronCiezka"], "bronCiezka"], [1, ["bronLekka"], "bronLekka"]]);
  const w = podniesDarmowy(system, 1, "bronLekka", 1);
  assert.deepEqual(w.wybor, [{ umiejetnosc: "", poziom: 0 }, { umiejetnosc: "bronLekka", poziom: 2 }]);
});

test("koszt PD: podniesiony poziom nic nie kosztuje, dopóki umiejętność go ma", () => {
  const zd = poziom => ({ type: "zdolnosc", system: { efekty: [darmowy("bojowa")], wybor: [{ umiejetnosc: "bronLekka", poziom }] } });
  // Broń Lekka 3: 5 + 10 + 15 = 30 PD, z czego poziom 3 (15 PD) darmowy.
  const koszt = (przedmioty, poziom = 3) => kosztPostaci({ umiejetnosci: { bronLekka: { poziom } }, przedmioty })
    .grupy.find(g => g.klucz === "umiejetnosci").razem;
  assert.equal(koszt([]), 30);
  assert.equal(koszt([zd(3)]), 15);
  // Dwa Treningi na tej samej umiejętności (poziomy 3 i 4): oba darmowe.
  assert.equal(koszt([zd(3), zd(4)], 4), 50 - 15 - 20);
  // Umiejętność spadła poniżej zapamiętanego poziomu: rabatu nie ma.
  assert.equal(koszt([zd(3)], 2), 15);
  // Ten sam poziom zapisany dwa razy liczy się raz; poziom startowy nie daje rabatu.
  assert.deepEqual(rabatyDarmowychPoziomow([zd(3), zd(3)], { bronLekka: { poziom: 3 } }), { bronLekka: 15 });
  assert.deepEqual(rabatyDarmowychPoziomow([zd(3)], { bronLekka: { poziom: 3 } }, { bronLekka: 3 }), {});
  // Inne przedmioty niż zdolność nie dają rabatu.
  assert.deepEqual(rabatyDarmowychPoziomow([{ type: "cecha", system: zd(3).system }], { bronLekka: { poziom: 3 } }), {});
});

test("treść: Trening Bojowy i Wzrost Mocy mają darmowy poziom na poziomach 3, 6 i 9", () => {
  const oczekiwane = {
    "archetypy/wojownik/_archetyp.md": ["Trening Bojowy", ["bojowa"]],
    "archetypy/strzelec/_archetyp.md": ["Trening Bojowy", ["bojowa"]],
    "archetypy/kawalerzysta/_archetyp.md": ["Trening Bojowy", ["bronCiezka", "bronLekka"]],
    "archetypy/herold/_archetyp.md": ["Wzrost Mocy", ["charyzma"]],
    "archetypy/czarownik/_archetyp.md": ["Wzrost Mocy", ["empatia"]],
    "archetypy/guslarz/_archetyp.md": ["Wzrost Mocy", ["blef"]],
    "archetypy/kaplan/_archetyp.md": ["Wzrost Mocy", ["perswazja"]],
    "archetypy/mag/_archetyp.md": ["Wzrost Mocy", ["arkana"]]
  };
  for (const [plik, [nazwa, umiejetnosci]] of Object.entries(oczekiwane)) {
    const lista = zdolnosci(plik, 10);
    for (const z of lista) {
      const d = darmowePoziomy(z.system);
      if ([3, 6, 9].includes(z.system.poziom)) {
        assert.equal(z.name, nazwa, `${plik} poziom ${z.system.poziom}`);
        assert.deepEqual(z.system.efekty.filter(e => e.cel === "darmowyPoziom").map(e => e.umiejetnosc), umiejetnosci, `${plik} poziom ${z.system.poziom}`);
        assert.equal(d.length, umiejetnosci.length);
      } else assert.equal(d.length, 0, `${plik} poziom ${z.system.poziom}: darmowy poziom tylko na 3, 6 i 9`);
    }
    assert.doesNotMatch(fs.readFileSync(path.join(TRESC, plik), "utf8"), /ręczną poprawkę/);
  }
});

test("plik → Foundry → plik: darmowy poziom wraca z umiejętnością; złe zapisy dają błąd po polsku", () => {
  const opis = "## Poziom 1 – Pierwsza\n\nA.\n\n## Poziom 3 – Trening\n\nB.";
  const plik = efekty => dokument("archetypy/x/_archetyp.md", { naglowek: { typ: "archetyp", nazwa: "X", efekty }, opis });
  const d = plik([{ kosztRozwoju: "darmowyPoziom", umiejetnosc: "bojowa", odPoziomu: 3 }, { kosztRozwoju: "darmowyPoziom", umiejetnosc: "bronLekka", odPoziomu: 3 }]);
  assert.deepEqual(d.system.poziomy[2].efekty.map(e => [e.rodzaj, e.cel, e.umiejetnosc]),
    [["kosztRozwoju", "darmowyPoziom", "bojowa"], ["kosztRozwoju", "darmowyPoziom", "bronLekka"]]);
  const p = przedmiotNaPlik(daneEksportu([d]).wpisy[0]);
  assert.deepEqual(p.ostrzezenia, []);
  assert.match(p.tresc, /- kosztRozwoju: darmowyPoziom\n {4}umiejetnosc: bojowa\n/);
  assert.doesNotMatch(p.tresc, /wartosc/);
  assert.deepEqual(doPorownania(dokument("archetypy/x/_archetyp.md", rozbierz(p.tresc))), doPorownania(d));

  assert.throws(() => plik([{ kosztRozwoju: "darmowyPoziom", odPoziomu: 3 }]), /podaj „umiejetnosc”/);
  assert.throws(() => plik([{ kosztRozwoju: "darmowyPoziom", umiejetnosc: "magia", odPoziomu: 3 }]), /umiejetnosc/);
  assert.throws(() => plik([{ kosztRozwoju: "darmowyPoziom", umiejetnosc: "bojowa", wartosc: 1, odPoziomu: 3 }]), /nie ma liczby/);
  assert.throws(() => plik([{ kosztRozwoju: "darmowyPoziom", umiejetnosc: "bojowa", mnoznik: 5, odPoziomu: 3 }]), /mnoznik/);
  assert.throws(() => dokument("atuty/x.md", { naglowek: { typ: "cecha", nazwa: "X", efekty: [{ kosztRozwoju: "darmowyPoziom", umiejetnosc: "bojowa" }] }, opis: "" }),
    /tylko w poziomie archetypu albo typu/);
});

test("limit z poziomu atrybutu przy „Podnieś”: najwyżej 2 × atrybut, ostrzeżenie zamiast blokady", () => {
  const atrybuty = { sila: { wartosc: 2 }, intuicja: { wartosc: 1 } };
  assert.equal(limitZAtrybutu("bronCiezka", atrybuty), 4);
  assert.deepEqual(limitDarmowego("bronCiezka", 3, atrybuty), { poziom: 4, limit: 4, ponad: false });
  assert.deepEqual(limitDarmowego("bronCiezka", 4, atrybuty), { poziom: 5, limit: 4, ponad: true });
  assert.deepEqual(limitDarmowego("empatia", 2, atrybuty), { poziom: 3, limit: 2, ponad: true });
  // Podniesienie ponad limit i tak się udaje (system śledzi, nie blokuje).
  const z = { efekty: [darmowy("empatia")], wybor: [] };
  assert.equal(podniesDarmowy(z, 0, "empatia", 2).poziom, 3);
});
