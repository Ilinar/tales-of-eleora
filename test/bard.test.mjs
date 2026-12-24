import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { piesn, dodajMoc, emocjePiesni, cosDoNalozenia, premiaInstrumentu } from "../module/rules/bard.mjs";
import { policzMagie } from "../module/rules/magia.mjs";
import { MAGIA, FOLDER_PIESNI, ZDOLNOSCI_BARDA, KOMPENDIA_DO_WYBORU } from "../module/config.mjs";
import { domyslnyKoniec } from "../module/rules/efekty-czasowe.mjs";
import { dokument, rozbierz } from "../tools/pola.mjs";

const zero = { gniew: 0, smutek: 0, strach: 0, radosc: 0 };
const rawita = { trudnosc: 2, skupia: { radosc: 2 }, zaWzmocnienie: { gniew: 1 } };
const silacz = { trudnosc: 5, skupia: { smutek: 2, gniew: 2 }, zaWzmocnienie: { smutek: 1, gniew: 1 } };

test("Pieśń Barda: udana skupia Moc z Pieśni, a każde przebicie Trudności to Wzmocnienie", () => {
  assert.deepEqual(piesn(2, 2, rawita), { udana: true, przebicia: 0, wzmocnienia: 0, punkty: { ...zero, radosc: 2 } });
  // 4 sukcesy przy Trudności 2: dwa Wzmocnienia, każde skupia 1 Gniewu.
  assert.deepEqual(piesn(4, 2, rawita), { udana: true, przebicia: 2, wzmocnienia: 2, punkty: { ...zero, radosc: 2, gniew: 2 } });
  // Dwie emocje naraz i dwie za Wzmocnienie.
  assert.deepEqual(piesn(6, 5, silacz).punkty, { ...zero, smutek: 3, gniew: 3 });
});

test("Pieśń Barda: nieudana nic nie skupia, darmowe Wzmocnienia tylko przy udanej", () => {
  assert.deepEqual(piesn(1, 2, rawita), { udana: false, przebicia: 0, wzmocnienia: 0, punkty: zero });
  assert.deepEqual(piesn(0, 0, rawita).udana, false, "bez sukcesów Pieśń się nie udaje");
  assert.deepEqual(piesn(1, 2, rawita, { darmowe: 2 }).punkty, zero);
  // Mistrzostwo Pieśni: dwa darmowe Wzmocnienia dochodzą do przebić.
  const r = piesn(3, 2, rawita, { darmowe: MAGIA.bard.mistrzostwoPiesni });
  assert.equal(r.wzmocnienia, 3);
  assert.equal(r.punkty.gniew, 3);
  // Pieśń bez pól (np. nowa, pusta) nie psuje liczenia.
  assert.deepEqual(piesn(3, 1, {}).punkty, zero);
});

test("Pieśń Barda: Moc dochodzi do skupionej, lista emocji Pieśni", () => {
  assert.deepEqual(dodajMoc({ ...zero, radosc: 1 }, { radosc: 2, gniew: 1 }), { ...zero, radosc: 3, gniew: 1 });
  assert.deepEqual(dodajMoc(undefined, {}), zero);
  assert.deepEqual(emocjePiesni(rawita), ["gniew", "radosc"]);
  assert.deepEqual(emocjePiesni(silacz), ["gniew", "smutek"]);
});

test("Pieśń Barda: ramka „Nałóż” tylko wtedy, gdy jest co nałożyć", () => {
  const premia = { efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: 1, rosnie: true }], stany: [], obrazenia: [] };
  assert.equal(cosDoNalozenia(premia, 0), false);
  assert.equal(cosDoNalozenia(premia, 1), true);
  // Szał Pieśni o Spaleniu Siłacza działa bez Wzmocnień.
  assert.equal(cosDoNalozenia({ efekty: [], stany: [{ stan: "szal" }] }, 0), true);
  assert.equal(cosDoNalozenia({ efekty: [], stany: [], obrazenia: [] }, 3), false);
  assert.equal(cosDoNalozenia(undefined, 2), false);
});

test("Pieśń Barda: efekt trwa do końca tury, w której ją zaśpiewano", () => {
  assert.equal(domyslnyKoniec("piesn"), "turaBiezaca");
  assert.equal(domyslnyKoniec("emanacja"), "nastepnaTuraUzywajacego");
});

const zdolnosc = (name, aktywna = true) => ({ type: "zdolnosc", name, system: { aktywna } });
const instrument = (name, wartosc, system = {}) => ({ type: "przedmiot", name,
  system: { miejsce: "podreczny", aktywna: true, efekty: [{ rodzaj: "pula", cel: "wystepy", wartosc, zawsze: false }], ...system } });
const atut = (name, efekty) => ({ type: "cecha", name, system: { aktywna: true, efekty } });

test("premia Instrumentu do Koncentracji: tylko z Muzyką Duszy, najlepszy Instrument", () => {
  const prosty = instrument("Instrument Prosty", 1), zaawansowany = instrument("Lutnia", 2);
  assert.deepEqual(premiaInstrumentu([prosty, zaawansowany]), { wartosc: 0, zrodlo: "" }, "bez Muzyki Duszy nic");
  const bard = zdolnosc(ZDOLNOSCI_BARDA.muzykaDuszy);
  assert.deepEqual(premiaInstrumentu([bard, prosty]), { wartosc: 1, zrodlo: "Instrument Prosty" });
  // Liczy się jeden Instrument, najlepszy; premie się nie sumują.
  assert.deepEqual(premiaInstrumentu([bard, prosty, zaawansowany]), { wartosc: 2, zrodlo: "Lutnia" });
  // Instrument w schowku się nie liczy.
  assert.equal(premiaInstrumentu([bard, instrument("Lutnia", 2, { miejsce: "schowek" })]).wartosc, 0);
  // Pieśniarz: głos to Instrument Prosty; Muzyk (premia za grę na wybranym Instrumencie) nie jest Instrumentem.
  const piesniarz = atut(ZDOLNOSCI_BARDA.glos, [{ rodzaj: "pula", cel: "wystepy", wartosc: 1, zawsze: false }]);
  const muzyk = atut("Muzyk", [{ rodzaj: "pula", cel: "wystepy", wartosc: 1, zawsze: false }]);
  assert.deepEqual(premiaInstrumentu([bard, piesniarz]), { wartosc: 1, zrodlo: "Pieśniarz" });
  assert.equal(premiaInstrumentu([bard, muzyk]).wartosc, 0);
  // Wyłączona zdolność nie działa; przedmiot bez kości do Występów to nie Instrument.
  assert.equal(premiaInstrumentu([zdolnosc("Muzyka Duszy", false), prosty]).wartosc, 0);
  assert.equal(premiaInstrumentu([bard, { type: "przedmiot", name: "Lina", system: { miejsce: "podreczny", efekty: [] } }]).wartosc, 0);
});

test("premia Instrumentu dochodzi do Koncentracji i do Mocy", () => {
  const s = () => ({
    atrybuty: { wola: { pula: 3 }, intuicja: { pula: 2 } }, umiejetnosci: { wystepy: { poziom: 2, bonus: 0 } },
    magia: { atrybut: "intuicja", umiejetnosc: "wystepy", atrybutKoncentracji: "wola", bonusyKoncentracji: [], bonusyMocy: [], atrybuty: [], koncentracjaMod: 0, mocMod: 0 }
  });
  const bez = policzMagie(s());
  const z = policzMagie(s(), { premiaInstrumentu: 2 });
  assert.equal(z.premiaInstrumentu, 2);
  assert.equal(z.koncentracja, bez.koncentracja + 2);
  if (MAGIA.koncentracjaWMocy === "cala") assert.equal(z.moc, bez.moc + 2);
});

const PIESNI = `content/dzika-magia/${FOLDER_PIESNI.folder}/`;

test("Pieśni Barda w treści: 12 Pieśni, każda się buduje, Trudność 2–5 i coś skupia", () => {
  const pliki = fs.readdirSync(new URL(`../${PIESNI}`, import.meta.url)).filter(f => f.endsWith(".md"));
  assert.equal(pliki.length, 12);
  const trudnosci = {};
  for (const f of pliki) {
    const d = dokument(`dzika-magia/${FOLDER_PIESNI.folder}/${f}`, rozbierz(fs.readFileSync(new URL(`../${PIESNI}${f}`, import.meta.url), "utf8")));
    assert.equal(d.type, "piesn", f);
    assert.ok(d.system.trudnosc >= 2 && d.system.trudnosc <= 5, f);
    assert.ok(Object.values(d.system.skupia).some(v => v > 0), f);
    assert.match(d.system.opis, /W Foundry:/, f);
    trudnosci[d.system.trudnosc] = (trudnosci[d.system.trudnosc] ?? 0) + 1;
  }
  assert.deepEqual(trudnosci, { 2: 5, 3: 3, 4: 3, 5: 1 });
  assert.equal(KOMPENDIA_DO_WYBORU.piesn.pack, "dzika-magia");
});

test("Pieśń Barda: zły folder, brak „skupia” i zerowa Trudność to błąd budowania", () => {
  const plik = (sciezka, naglowek) => dokument(sciezka, { naglowek, opis: "" });
  const dobry = { typ: "piesn", nazwa: "X", trudnosc: 2, skupia: { radosc: 2 } };
  assert.equal(plik("dzika-magia/piesni-barda/x.md", dobry).system.skupia.radosc, 2);
  assert.throws(() => plik("dzika-magia/radosc/x.md", dobry), /piesni-barda/);
  assert.throws(() => plik("dzika-magia/piesni-barda/x.md", { ...dobry, skupia: undefined }), /skupia/);
  assert.throws(() => plik("dzika-magia/piesni-barda/x.md", { ...dobry, skupia: {} }), /skupiać/);
  assert.throws(() => plik("dzika-magia/piesni-barda/x.md", { ...dobry, trudnosc: 0 }), /trudnosc/);
  assert.throws(() => plik("dzika-magia/piesni-barda/x.md", { ...dobry, zaWzmocnienie: { zlosc: 1 } }), /nieznana emocja/);
});
