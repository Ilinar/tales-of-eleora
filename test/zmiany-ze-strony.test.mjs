// Zasady zmienione na stronie: Uraza, znaczniki Inspiracji i Osłabienia, takie same Okrzyki, Specjalizacja w Broni
// Uniwersalnej, Wyzwolenie, typy Herolda i Kołczan.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { STANY, SKRYPTY_ATUTOW } from "../module/config.mjs";
import { celPozaUraza } from "../module/rules/sprawcy.mjs";
import { znacznikiZostaja } from "../module/rules/efekty-czasowe.mjs";
import { silaOkrzyku, takiSamOkrzyk } from "../module/rules/okrzyki.mjs";
import { maObaAtrybuty, zamianyUmiejetnosci } from "../module/rules/bron.mjs";
import { trudnoscWyzwolenia } from "../module/rules/koniec-stanu.mjs";
import { poprawkaKosci } from "../module/postac/kosci-znacznikow.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = p => dokument(p, rozbierz(fs.readFileSync(path.join(TRESC, p), "utf8")));

test("Uraza: kara tylko przeciw komuś innemu niż źródło, a bez źródła albo celu nic", () => {
  assert.equal(celPozaUraza(["Actor.a"], "Actor.b"), true);
  assert.equal(celPozaUraza(["Actor.a"], "Actor.a"), false);
  assert.equal(celPozaUraza(["Actor.a", "Actor.b"], "Actor.b"), false);
  assert.equal(celPozaUraza([], "Actor.b"), false);
  assert.equal(celPozaUraza(["Actor.a"], ""), false);
});

test("znaczniki Inspiracji i Osłabienia: 1 kość za każdy, znikają po turze, chyba że źródło trwa dłużej", () => {
  assert.equal(STANY.inspiracja.kosci[0].wartosc, 1);
  assert.equal(STANY.oslabienie.kosci[0].wartosc, -1);
  assert.ok(STANY.inspiracja.znikaPoTurze && STANY.oslabienie.znikaPoTurze);
  assert.equal(znacznikiZostaja({ tury: 1 }), false);
  assert.equal(znacznikiZostaja({}), false);
  assert.equal(znacznikiZostaja({ tury: 3 }), true);
  assert.equal(znacznikiZostaja({ trwaDo: "walka" }), true);
});

test("takie same Okrzyki: zostaje silniejszy, przy równych nowy, a „Tam!” się sumuje", () => {
  const obelga = (id, wartosc) => ({ id, nazwa: "Obelga!", okrzyk: true, efekty: [{ wartosc }] });
  assert.equal(silaOkrzyku({ efekty: [{ wartosc: -2 }], stany: [{ poziom: 1 }] }), 3);
  assert.equal(takiSamOkrzyk({ nazwa: "Obelga", efekty: [{ wartosc: -1 }] }, [obelga("e1", -3)]).silniejszy, "e1");
  assert.deepEqual(takiSamOkrzyk({ nazwa: "Obelga", efekty: [{ wartosc: -3 }] }, [obelga("e1", -1)]), { silniejszy: null, zastap: ["e1"], sumuje: false });
  assert.deepEqual(takiSamOkrzyk({ nazwa: "Obelga", efekty: [{ wartosc: -1 }] }, [obelga("e1", -1)]).zastap, ["e1"]);
  assert.deepEqual(takiSamOkrzyk({ nazwa: "Groźba", efekty: [] }, [obelga("e1", -3)]).zastap, []);
  assert.deepEqual(takiSamOkrzyk({ nazwa: "Trafna Obelga", efekty: [{ wartosc: -2 }] }, [obelga("e1", -1)]).zastap, ["e1"]);
  assert.equal(takiSamOkrzyk({ nazwa: "Tam!", stany: [{ stan: "odsloniecie", poziom: 1 }] }, []).sumuje, true);
});

test("Specjalizacja w Broni Uniwersalnej: oba atrybuty w puli, więc zamiana liczy same umiejętności", () => {
  const { efekty } = tresc("atuty/specjalizacja-w-broni-uniwersalna.md").system;
  assert.equal(maObaAtrybuty(efekty, "bronLekka"), true);
  assert.equal(maObaAtrybuty(efekty, "bronCiezka"), true);
  assert.equal(maObaAtrybuty([], "bronLekka"), false);
  const o = { atrybut: "zrecznosc", pule: { sila: 5, zrecznosc: 3 } };
  const poziomy = { bronLekka: 1, bronCiezka: 3 };
  assert.equal(zamianyUmiejetnosci("bronLekka", ["uniwersalna"], poziomy, o)[0].wartosc, 4);
  assert.equal(zamianyUmiejetnosci("bronLekka", ["uniwersalna"], poziomy, { ...o, obaAtrybuty: true })[0].wartosc, 2);
});

test("Wyzwolenie Hartem: Przerażenie 2, Szał 3, najwyższa z aktywnych", () => {
  assert.equal(trudnoscWyzwolenia({ przerazenie: 1 }), 2);
  assert.equal(trudnoscWyzwolenia({ przerazenie: 1, szal: 1 }), 3);
  assert.equal(trudnoscWyzwolenia({ szal: 0, powalenie: 1 }), 0);
  assert.equal(trudnoscWyzwolenia(), 0);
});

test("jednorazowa poprawka kart: tylko dawne 2 i −2, własnych wartości nie rusza", () => {
  assert.deepEqual(poprawkaKosci({ inspiracja: { wszystkie: 2 }, oslabienie: { wszystkie: -2 } }),
    { "system.modDomyslne.stany.inspiracja.wszystkie": 1, "system.modDomyslne.stany.oslabienie.wszystkie": -1 });
  assert.equal(poprawkaKosci({ inspiracja: { wszystkie: 3 }, oslabienie: { wszystkie: -1 } }), null);
  assert.equal(poprawkaKosci(), null);
});

test("treść: skrypty Oprawcy i Chorążego na swoich poziomach, Kołczan za 1 G", () => {
  const skrypty = plik => tresc(plik).system.poziomy.map(p => [p.nazwa, p.skrypt ?? ""]);
  const o = skrypty("archetypy/herold/oprawca.md");
  assert.deepEqual([o[2], o[5], o[9]], [["Pognębienie", "pognebienie"], ["Rozjuszenie", "rozjuszenie"], ["Rzeźnia", "rzeznia"]]);
  const c = skrypty("archetypy/herold/chorazy.md");
  assert.deepEqual([c[6], c[7], c[8]], [["Wieczny Sztandar", "wiecznySztandar"], ["Za mną", ""], ["Obdarowanie", ""]]);
  for (const k of ["rzeznia", "rozjuszenie", "wiecznySztandar"]) assert.ok(SKRYPTY_ATUTOW[k], k);
  assert.equal(tresc("przedmioty/kolczan.md").system.cena, "1 G");
});
