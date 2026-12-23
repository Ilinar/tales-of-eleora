import { test } from "node:test";
import assert from "node:assert/strict";
import {
  czyWezwanie, wzmocnieniaWiary, trudnoscModlitwy, trudnoscDoksologii, trudnoscWywolania, ocenModlitwe,
  pasujeLitania, pasujaceLitanie, wypowiedzianeWezwania, trzymaKolejnosc, wezwaniaDoPonowienia
} from "../module/rules/wiara.mjs";
import { MAGIA, FORMY_MAGII, folderWiary } from "../module/config.mjs";
import { domyslnyKoniec } from "../module/rules/efekty-czasowe.mjs";

const inwokacja = { nazwa: "Podstawowa Inwokacja", rodzaj: "inwokacja", udany: true };
const wezwanie = (nazwa, rodzaj = "blogoslawienstwo", udany = true) => ({ nazwa, rodzaj, udany });
const wedrowiec = { name: "Litania Niepowstrzymanego Wędrowca", wezwania: ["Ukazujący Prawdę", "Pokonujący Przeszkody", "Bieżący Wśród Błękitu"] };
const krok = { name: "Litania Spokojnego Kroku", wezwania: ["Płynący Powoli", "Nieprzenikniony Ojcze", "Niepojęty Władco"] };

test("wiara: Wzmocnienia to pełne wielokrotności Poziomu ponad pierwszą", () => {
  assert.equal(wzmocnieniaWiary(0, 2), 0);
  assert.equal(wzmocnieniaWiary(2, 2), 0);   // sam sukces
  assert.equal(wzmocnieniaWiary(3, 2), 0);
  assert.equal(wzmocnieniaWiary(4, 2), 1);
  assert.equal(wzmocnieniaWiary(7, 2), 2);
  assert.equal(wzmocnieniaWiary(3, 1), 2);
  assert.equal(wzmocnieniaWiary(9, 3), 2);
  // Brak Poziomu albo ujemne sukcesy: bez Wzmocnień.
  assert.equal(wzmocnieniaWiary(5, 0), 0);
  assert.equal(wzmocnieniaWiary(-3, 1), 0);
});

test("wiara: Trudność modlitwy, Doksologii i Wywołania", () => {
  assert.equal(trudnoscModlitwy({ poziom: 2 }), 2);
  assert.equal(trudnoscModlitwy({ poziom: 2, trudnosc: 4 }), 4);
  assert.equal(trudnoscDoksologii(), MAGIA.wiara.trudnoscDoksologii);
  assert.equal(trudnoscDoksologii(), 3);
  // Wywołanie: tyle, ile Wezwań padło; Inwokacja się nie liczy.
  assert.equal(trudnoscWywolania([]), 0);
  assert.equal(trudnoscWywolania([inwokacja]), 0);
  assert.equal(trudnoscWywolania([inwokacja, wezwanie("Płynący Powoli", "przeklenstwo"), wezwanie("Ukazujący Prawdę")]), 2);
});

test("wiara: Wezwanie to Błogosławieństwo albo Przekleństwo", () => {
  assert.equal(czyWezwanie("blogoslawienstwo"), true);
  assert.equal(czyWezwanie({ rodzaj: "przeklenstwo" }), true);
  assert.equal(czyWezwanie(inwokacja), false);
  assert.equal(czyWezwanie(""), false);
});

test("wiara: ocena modlitwy przed rzutem (nowa Inwokacja, powtórzone Wezwanie, Wezwanie bez Inwokacji)", () => {
  // Inwokacja bez Litanii zaczyna nową, w trakcie Litanii ją zrywa.
  assert.deepEqual(ocenModlitwe([], inwokacja), { zrywa: false, powtorzone: false, bezInwokacji: false });
  assert.equal(ocenModlitwe([inwokacja], inwokacja).zrywa, true);
  // Powtórzone Wezwanie: bez wielkości liter i polskich znaków.
  const kroki = [inwokacja, wezwanie("Bieżący Wśród Błękitu")];
  assert.equal(ocenModlitwe(kroki, { nazwa: "biezacy wsrod blekitu", rodzaj: "blogoslawienstwo" }).powtorzone, true);
  assert.equal(ocenModlitwe(kroki, { nazwa: "Ukazujący Prawdę", rodzaj: "blogoslawienstwo" }).powtorzone, false);
  // Wezwanie bez Inwokacji: ostrzeżenie, ale nie blokada.
  assert.equal(ocenModlitwe([], { nazwa: "Płynący Powoli", rodzaj: "przeklenstwo" }).bezInwokacji, true);
  assert.equal(ocenModlitwe(kroki, { nazwa: "Płynący Powoli", rodzaj: "przeklenstwo" }).bezInwokacji, false);
});

test("wiara: Litania pasuje do trzech ostatnich Wezwań (Kapłan w kolejności, Guślarz w dowolnej)", () => {
  const wKolejnosci = [inwokacja, wezwanie("Ukazujący Prawdę"), wezwanie("Pokonujący Przeszkody"), wezwanie("Bieżący Wśród Błękitu")];
  const pomieszane = [inwokacja, wezwanie("Bieżący Wśród Błękitu"), wezwanie("Ukazujący Prawdę"), wezwanie("Pokonujący Przeszkody")];
  assert.equal(pasujeLitania(wedrowiec, wKolejnosci), true);
  assert.equal(pasujeLitania(wedrowiec, pomieszane), false);
  assert.equal(pasujeLitania(wedrowiec, pomieszane, { kolejnosc: false }), true);
  // Liczą się tylko ostatnie Wezwania: wcześniejsze nie przeszkadzają.
  const dluzsza = [inwokacja, wezwanie("Płynący Powoli", "przeklenstwo"), ...wKolejnosci.slice(1)];
  assert.equal(pasujeLitania(wedrowiec, dluzsza), true);
  // Za mało Wezwań albo Litania bez Wezwań.
  assert.equal(pasujeLitania(wedrowiec, wKolejnosci.slice(0, 3), { kolejnosc: false }), false);
  assert.equal(pasujeLitania({ wezwania: [] }, wKolejnosci), false);

  assert.deepEqual(pasujaceLitanie([wedrowiec, krok], wKolejnosci).map(l => l.name), [wedrowiec.name]);
  assert.deepEqual(pasujaceLitanie([wedrowiec, krok], pomieszane).map(l => l.name), []);
  assert.deepEqual(pasujaceLitanie([wedrowiec, krok], pomieszane, { kolejnosc: false }).map(l => l.name), [wedrowiec.name]);
});

test("wiara: zaznaczone Wezwania Litanii, które już padły", () => {
  const kroki = [inwokacja, wezwanie("Bieżący Wśród Błękitu"), wezwanie("Ukazujący Prawdę")];
  assert.deepEqual(wypowiedzianeWezwania(wedrowiec, kroki), [true, false, true]);
  assert.deepEqual(wypowiedzianeWezwania(wedrowiec, []), [false, false, false]);
});

test("wiara: Kapłan trzyma kolejność, Guślarz nie", () => {
  assert.equal(FORMY_MAGII.wiara.kolejnosc, "Kapłan");
  assert.equal(trzymaKolejnosc(["Kapłan"]), true);
  assert.equal(trzymaKolejnosc(["Wojownik", "kaplan"]), true);
  assert.equal(trzymaKolejnosc(["Guślarz"]), false);
  assert.equal(trzymaKolejnosc([]), false);
});

test("wiara: na początku tury Kapłan ponawia udane Wezwania, Guślarz nic", () => {
  const ink = { forma: "wiara", kroki: [inwokacja, wezwanie("Ukazujący Prawdę"), wezwanie("Płynący Powoli", "przeklenstwo", false), wezwanie("Pokonujący Przeszkody")] };
  assert.deepEqual(wezwaniaDoPonowienia(ink, { kaplan: true }).map(k => k.nazwa), ["Ukazujący Prawdę", "Pokonujący Przeszkody"]);
  assert.deepEqual(wezwaniaDoPonowienia(ink, { kaplan: false }), []);
  assert.deepEqual(wezwaniaDoPonowienia(ink), []);
  // Bez Litanii albo przy innym zaklęciu nic.
  assert.deepEqual(wezwaniaDoPonowienia({ forma: "arkana", kroki: ink.kroki }, { kaplan: true }), []);
  assert.deepEqual(wezwaniaDoPonowienia({ forma: "", kroki: [] }, { kaplan: true }), []);
  assert.deepEqual(wezwaniaDoPonowienia(undefined, { kaplan: true }), []);
});

test("wiara: efekty modlitw i Litanii trwają domyślnie do następnej tury rzucającego", () => {
  assert.equal(domyslnyKoniec("modlitwa"), "nastepnaTuraUzywajacego");
  assert.equal(domyslnyKoniec("litania"), "nastepnaTuraUzywajacego");
  assert.equal(domyslnyKoniec("zdolnosc"), "turaCelu");
});

test("wiara: folder content/wiara z typu i rodzaju", () => {
  assert.equal(folderWiary("modlitwa", "inwokacja"), "inwokacje");
  assert.equal(folderWiary("modlitwa", "przeklenstwo"), "przeklenstwa");
  assert.equal(folderWiary("litania", "klatwa"), "litanie-klatwy");
  assert.equal(folderWiary("litania", "inwokacja"), null);
  assert.equal(folderWiary("modlitwa", ""), null);
});
