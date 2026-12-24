// Poprawki walki po uwagach testerów: kolejne Zasłony, Szermiercza przy drugiej broni, drugie Odsłonięcie,
// kości z okrzyku do Hartu.
import { test } from "node:test";
import assert from "node:assert/strict";
import { ATRYBUTY, STANY } from "../module/config.mjs";
import { policzPochodne, migrujZaslone, liczbaZaslon, lacznaZaslona } from "../module/rules/pochodne.mjs";
import { inneWRekach } from "../module/rules/bron.mjs";
import { stanyPoNalozeniu } from "../module/rules/efekty-czasowe.mjs";
import { efektyAtutow, wierszePuliZAtutow } from "../module/rules/atuty.mjs";

/** Minimalny `system` postaci, jak z DataModelu. */
function postac(zaslona = {}) {
  const atrybuty = {};
  for (const k of Object.keys(ATRYBUTY)) atrybuty[k] = { wartosc: 1, mod: 0 };
  return {
    atrybuty,
    zdrowie: { fizyczne: 0, obuchowe: 0, sposob: "czlowiek", atrybuty: [], bonusy: [], mutacje1: 0, mutacje2: 0 },
    zatrucie: { atrybuty: [], bonusy: [] },
    pancerz: { mod: 0 }, odpornosc: { mod: 0 }, obrona: { mod: 0 },
    zaslona: { ile: 0, podstawa: 1, mod: 0, atrybuty: [], bonusy: [], ...zaslona },
    parowanie: { podstawa: 1, mod: 0, atrybuty: [], bonusy: [] },
    unik: { atrybut: "zrecznosc", mod: 0, atrybuty: [], bonusy: [] },
    ruch: { sposob: "podstawowy", atrybut: "", bonusy: [] },
    ciezar: { wlasny: 0, mod: 0 }, splendor: { bazowy: 0 }, heroizm: { wartosc: 0 },
    pd: { start: 0, bonus: 0, przychody: [], rozchody: [] }
  };
}
const atut = (name, efekty) => ({ name, system: { aktywna: true, efekty } });
const efekt = (rodzaj, cel, inne = {}) => ({ rodzaj, cel, wartosc: 1, naPoziom: "", typ: "", zawsze: true, nazwa: "", opis: "", ...inne });

test("Zasłona: stare pole `uzyta` przechodzi na licznik", () => {
  assert.deepEqual(migrujZaslone({ uzyta: true, podstawa: 1 }), { ile: 1, podstawa: 1 });
  assert.deepEqual(migrujZaslone({ uzyta: false }), { ile: 0 });
  // Dane z licznikiem zostają; stare pole znika.
  assert.deepEqual(migrujZaslone({ uzyta: true, ile: 3 }), { ile: 3 });
  assert.deepEqual(migrujZaslone({ ile: 2 }), { ile: 2 });
  assert.equal(migrujZaslone(undefined), undefined);
  assert.equal(liczbaZaslon({ uzyta: true }), 1);
  assert.equal(liczbaZaslon({ ile: 2 }), 2);
  assert.equal(liczbaZaslon({}), 0);
});

test("Kolejne Zasłony: premia tarczy raz na turę, każda następna 1 + reszta", () => {
  assert.equal(lacznaZaslona({ ile: 0, wartosc: 5, podstawa: 1, reszta: 2 }), 0);
  assert.equal(lacznaZaslona({ ile: 1, wartosc: 5, podstawa: 1, reszta: 2 }), 5);
  assert.equal(lacznaZaslona({ ile: 3, wartosc: 5, podstawa: 1, reszta: 2 }), 5 + 3 + 3);

  // Bez tarczy: 1 + 1.
  const bez = policzPochodne(postac({ ile: 2 }));
  assert.equal(bez.zaslona.wartosc, 1);
  assert.equal(bez.zaslona.laczna, 2);
  assert.equal(bez.zaslona.uzyta, true);

  // Tarcza z premią 3: pierwsza Zasłona 3, druga już bez tarczy 1.
  const tarcza = policzPochodne(postac({ ile: 2 }), { tarcze: [{ zaslona: 3, parowanie: 3 }] });
  assert.equal(tarcza.zaslona.wartosc, 3);
  assert.equal(tarcza.zaslona.laczna, 4);

  // Zasłona Lewakiem (+2, zaznaczona) liczy się przy każdej: (1 + 2) + (1 + 2).
  const lewak = efektyAtutow([atut("Zasłona Lewakiem", [efekt("statystyka", "zaslona", { wartosc: 2 })])]);
  const zLewakiem = policzPochodne(postac({ ile: 2 }), { atuty: lewak });
  assert.equal(zLewakiem.zaslona.reszta, 2);
  assert.equal(zLewakiem.zaslona.laczna, 6);

  // Nieużyta: 0 do Obrony; stare `uzyta: true` = jedna.
  assert.equal(policzPochodne(postac()).zaslona.laczna, 0);
  assert.equal(policzPochodne(postac({ ile: undefined, uzyta: true })).zaslona.laczna, 1);
});

test("Szermiercza: inna broń w ręku albo używana tarcza wyłącza premię", () => {
  const szabla = { id: "s", name: "Szabla", type: "bron", system: { zalozona: true } };
  const noz = { id: "n", name: "Nóż", type: "bron", system: { zalozona: true } };
  const wPlecaku = { id: "p", name: "Sztylet", type: "bron", system: { zalozona: false } };
  const piesci = { id: "f", name: "Pięści", type: "bron", system: { zalozona: true, bezBroni: true } };
  const kalkan = { id: "k", name: "Kałkan", type: "tarcza", system: { uzywana: true } };
  const odlozona = { id: "t", name: "Tarcza", type: "tarcza", system: { uzywana: false } };
  assert.deepEqual(inneWRekach([szabla, wPlecaku, piesci, odlozona], "s"), []);
  assert.deepEqual(inneWRekach([szabla, noz], "s"), ["Nóż"]);
  assert.deepEqual(inneWRekach([szabla, kalkan], "s"), ["Kałkan"]);
  assert.deepEqual(inneWRekach([szabla, noz, kalkan], "s"), ["Nóż", "Kałkan"]);
});

test("Drugie Odsłonięcie z tego samego okrzyku dodaje poziom, do limitu stanu", () => {
  const stary = { aktywna: true, stany: [{ stan: "odsloniecie", poziom: 1 }] };
  assert.deepEqual(stanyPoNalozeniu([{ stan: "odsloniecie", poziom: 1 }], [stary], STANY), [{ stan: "odsloniecie", poziom: 2 }]);
  assert.deepEqual(stanyPoNalozeniu([{ stan: "odsloniecie", poziom: 2 }], [{ aktywna: true, stany: [{ stan: "odsloniecie", poziom: 2 }] }], STANY),
    [{ stan: "odsloniecie", poziom: STANY.odsloniecie.max }]);
  // Bez starego efektu, ze starym wyłączonym albo przy stanie bez poziomów: bez zmian.
  assert.deepEqual(stanyPoNalozeniu([{ stan: "odsloniecie", poziom: 1 }], [], STANY), [{ stan: "odsloniecie", poziom: 1 }]);
  assert.deepEqual(stanyPoNalozeniu([{ stan: "odsloniecie", poziom: 1 }], [{ ...stary, aktywna: false }], STANY), [{ stan: "odsloniecie", poziom: 1 }]);
  assert.deepEqual(stanyPoNalozeniu([{ stan: "powalenie", poziom: 1 }], [{ aktywna: true, stany: [{ stan: "powalenie", poziom: 1 }] }], STANY),
    [{ stan: "powalenie", poziom: 1 }]);
  // Inspiracja i Zmrożenie też się sumują.
  assert.deepEqual(stanyPoNalozeniu([{ stan: "inspiracja", poziom: 1 }, { stan: "zmrozenie", poziom: 1 }],
    [{ aktywna: true, stany: [{ stan: "inspiracja", poziom: 1 }, { stan: "zmrozenie", poziom: 2 }] }], STANY),
    [{ stan: "inspiracja", poziom: 2 }, { stan: "zmrozenie", poziom: 3 }]);
});

test("Okrzyk z kośćmi do Hartu: pozycja w rzucie Hartu, zaznaczona, do odznaczenia", () => {
  const e = efektyAtutow([{ name: "Do Boju!", type: "efekt", system: { aktywna: true, efekty: [efekt("pula", "hart", { wartosc: 2 })] } }]);
  const w = wierszePuliZAtutow(e, ["test", "hart"]);
  assert.deepEqual(w.map(x => [x.etykieta, x.wartosc, x.aktywne]), [["Do Boju!", 2, true]]);
  assert.deepEqual(wierszePuliZAtutow(e, ["test", "zwinnosc"]), []);
});

test("po przeglądzie: token z uzyta i ile 0 zachowuje Zasłonę; Kły nie wyłączają Szermierczej", async () => {
  const { migrujZaslone } = await import("../module/rules/pochodne.mjs");
  const { inneWRekach } = await import("../module/rules/bron.mjs");
  assert.equal(migrujZaslone({ uzyta: true, ile: 0 }).ile, 1);
  assert.equal(migrujZaslone({ uzyta: false, ile: 2 }).ile, 2);
  assert.deepEqual(inneWRekach([
    { id: "s", name: "Szabla", type: "bron", system: { zalozona: true } },
    { id: "k", name: "Kły", type: "bron", system: { zalozona: true, naturalna: true } }
  ], "s"), []);
});
