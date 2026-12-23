// Poprawki według odpowiedzi doświadczonych graczy (docs/ODPOWIEDZI-GRACZY.md).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { dokument, rozbierz } from "../tools/pola.mjs";
import { efektyAtutow, wierszeStanowZAtutow } from "../module/rules/atuty.mjs";
import { stanyZAtutow, polaczStany } from "../module/rules/obrazenia.mjs";
import { koniecStanu } from "../module/rules/koniec-stanu.mjs";

const TRESC = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "content");
const tresc = sciezka => dokument(sciezka, rozbierz(fs.readFileSync(path.join(TRESC, sciezka), "utf8")));

test("gracze 9: Unieruchomienie, Przerażenie i Szał do Wyzwolenia, stany z własnym końcem bez dopisku, reszta do usunięcia", () => {
  assert.equal(koniecStanu("unieruchomienie").koniec, "wyzwolenie");
  assert.equal(koniecStanu("przerazenie").koniec, "wyzwolenie");
  assert.equal(koniecStanu("szal").koniec, "wyzwolenie");
  assert.equal(koniecStanu("oszolomienie").koniec, "usuniecie");
  assert.equal(koniecStanu("paraliz").koniec, "usuniecie");
  for (const id of ["krwawienie", "oslabienie", "powalenie", "rozproszenie"]) assert.equal(koniecStanu(id).koniec, null, id);
  assert.deepEqual(koniecStanu("nieMa"), { koniec: null, sila: null });
  assert.equal(koniecStanu("przerazenie").sila, null);
});

test("gracze 9: Siła Unieruchomienia z Przebić, z opisu albo (gdy źródło nie podaje) Siła unieruchamiającego", () => {
  assert.deepEqual(koniecStanu("unieruchomienie", { silaAtakujacego: 4 }).sila, { skad: "sila", wartosc: 4 });
  assert.deepEqual(koniecStanu("unieruchomienie").sila, { skad: "sila", wartosc: null });
  assert.deepEqual(koniecStanu("unieruchomienie", { silaUnieruchomienia: "przebicia", przebicie: 2, silaAtakujacego: 4 }).sila,
    { skad: "przebicia", wartosc: 2 });
  assert.deepEqual(koniecStanu("unieruchomienie", { silaUnieruchomienia: "przebicia" }).sila, { skad: "przebicia", wartosc: null });
  assert.deepEqual(koniecStanu("unieruchomienie", { silaUnieruchomienia: "opis", silaAtakujacego: 4 }).sila, { skad: "opis", wartosc: null });
});

test("karta ataku: Przyszpilenie niesie Przebicia jako Siłę Unieruchomienia, Owinięcie nie (Siła atakującego)", () => {
  const wiersz = sciezka => wierszeStanowZAtutow(efektyAtutow([tresc(sciezka)]), { rodzaje: ["rzemieniowa"] })[0].stanAtutu;
  const przyszpilenie = wiersz("atuty/przyszpilenie.md"), owiniecie = wiersz("atuty/owiniecie.md");
  assert.equal(przyszpilenie.silaUnieruchomienia, "przebicia");
  assert.equal(owiniecie.silaUnieruchomienia, undefined);
  const trafienie = { zadane: 3, typ: "fizyczne", przebicie: 2 };
  assert.deepEqual(stanyZAtutow([przyszpilenie], trafienie), [{ id: "unieruchomienie", poziom: 1, silaUnieruchomienia: "przebicia", przebicie: 2 }]);
  assert.deepEqual(stanyZAtutow([owiniecie], trafienie), [{ id: "unieruchomienie", poziom: 1 }]);
  // Z Potężnym Unieruchomieniem poziom rośnie, a Siła z Przebić zostaje.
  const potezne = { id: "unieruchomienie", poziom: 1, coIlePrzebic: 2 };
  assert.deepEqual(polaczStany(stanyZAtutow([przyszpilenie, potezne], { ...trafienie, przebicie: 4 })),
    [{ id: "unieruchomienie", poziom: 3, silaUnieruchomienia: "przebicia", przebicie: 4 }]);
  assert.deepEqual(polaczStany([{ id: "krwawienie", poziom: 1 }], [{ id: "krwawienie", poziom: 2 }]), [{ id: "krwawienie", poziom: 2 }]);
});

test("treść: Chwyt i receptury podają Siłę w opisie; pole działa tylko przy Unieruchomieniu", () => {
  assert.equal(tresc("arkana/intencje-bractw/chwyt.md").system.czasowy.stany[0].silaUnieruchomienia, "opis");
  assert.equal(tresc("receptury/trucizny/trucizna-z-jadu-bazyliszka.md").system.czasowy.stany[0].silaUnieruchomienia, "opis");
  assert.equal(tresc("atuty/szkoly-fechtunku/petla.md").system.czasowy.stany[0].silaUnieruchomienia, undefined);
  const atut = pole => `---\ntyp: cecha\nnazwa: Próba\nrodzaj: bojowa\nefekty:\n  - stan: ${pole}\n    silaUnieruchomienia: przebicia\n---\nOpis.`;
  assert.throws(() => dokument("atuty/proba.md", rozbierz(atut("powalenie"))), /tylko przy stanie unieruchomienie/);
  assert.throws(() => dokument("atuty/proba.md", rozbierz(atut("unieruchomienie").replace("przebicia", "sila"))), /nieznana wartość/);
});
