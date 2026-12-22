/**
 * Zaklęcia i okrzyki.
 *
 * Inkantacja zaklęcia (karta Roll20: przycisk „Rzut” przy czarze). Pula = Moc (z rozbiciem na źródła), Trudność
 * = Trudność + Poziom × Wzmocnienia (pole Wzmocnień w oknie przelicza ją na bieżąco).
 * Po rzucie: −1 Akcji i −1 Koncentracji. Koncentracja nie spada, gdy przed Inkantacją użyto reakcji Magiczne Gesty
 * (lista reakcji na zakładce Bitwa, Mag poziom 1; kości Gestów z ustawień magii dochodzą wtedy do puli) albo gdy
 * w oknie zaznaczono „Zachowaj Koncentrację” (ręczne pominięcie, np. dla innych zdolności).
 * Eksperyment z Roll20 wróci w etapie 7 jako zdolność typu.
 */
import { ATRYBUTY, UMIEJETNOSCI } from "../config.mjs";
import { przeprowadzTest, wierszeStanow, wierszeTestu } from "./testy.mjs";
import { wierszePuliZAtutow, puleAtrybutow, puleIPoziomy, wierszeTrudnosciZAtutow, wymaganePoAtutach, napisTrudnosci } from "../rules/atuty.mjs";
import { trudnoscZaklecia } from "../rules/magia.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";

const wzbogac = (html, item) => foundry.applications.ux.TextEditor.implementation.enrichHTML(html ?? "", { relativeTo: item });

/** Wiersze puli Inkantacji. Kości Gestów tylko po reakcji Magiczne Gesty; zachowanie Koncentracji do zaznaczenia. */
export function wierszeZaklecia(aktor, item) {
  const s = aktor.system;
  const m = s.magia;
  const w = [];
  if (ATRYBUTY[m.atrybut]) w.push({ etykieta: ATRYBUTY[m.atrybut].etykieta, wartosc: s.atrybuty[m.atrybut].pula });
  if (UMIEJETNOSCI[m.umiejetnosc]) w.push({ etykieta: UMIEJETNOSCI[m.umiejetnosc].etykieta, wartosc: m.umiejetnoscPoziom });
  for (const k of m.atrybuty ?? []) if (ATRYBUTY[k]) w.push({ etykieta: ATRYBUTY[k].etykieta, wartosc: s.atrybuty[k].pula });
  for (const b of m.bonusyMocy ?? []) if (b.nazwa || b.wartosc) w.push({ etykieta: b.nazwa || "EL.Magia.bonusMocy", wartosc: b.wartosc });
  if (m.mocMod) w.push({ etykieta: "EL.Magia.mocMod", wartosc: m.mocMod });
  w.push({ etykieta: "EL.Magia.koncentracja", wartosc: m.koncentracja });
  if (item.system.mod) w.push({ etykieta: "EL.Zaklecie.mod", wartosc: item.system.mod });
  if (s.modyfikatory.psychiczny) w.push({ etykieta: "EL.Mod.psychiczny", wartosc: s.modyfikatory.psychiczny });
  if (s.modyfikatory.globalny) w.push({ etykieta: "EL.Mod.globalny", wartosc: s.modyfikatory.globalny });
  w.push(...wierszeStanow(aktor, ["wszystkie", "psychiczne"]));
  // Kości z atutów do każdego testu i do testów Magii (cel `magia`, np. Siła Mgły), a także atuty, które zmieniają
  // Trudność testów Magii (Uświęcony); okno odejmuje je od Trudności (walka/testy.mjs → trudnoscPoAtutach).
  w.push(...wierszePuliZAtutow(s.atuty ?? [], ["test", "magia"], puleIPoziomy(s)));
  w.push(...wierszeTrudnosciZAtutow(s.atuty ?? [], ["test", "magia"])
    .map(x => ({ ...x, opis: game.i18n.format(napisTrudnosci(x.ulgaTrudnosci), { ile: Math.abs(x.ulgaTrudnosci) }) })));
  const gesty = (m.gesty ?? []).reduce((a, b) => a + (Number(b.wartosc) || 0), 0);
  if (m.gestyGotowe && gesty) w.push({ etykieta: "EL.Magia.gesty", wartosc: gesty });
  if (!m.gestyGotowe) w.push({ etykieta: "EL.Magia.zachowaj", wartosc: 0, aktywne: false, zachowaj: true, bezWarunku: true, opis: game.i18n.localize("EL.Magia.zachowajOpis") });
  return w;
}

/** Rzut zaklęcia z karty. */
export async function rzutZaklecia(aktor, item, { szybki = false } = {}) {
  const z = item.system;
  const gesty = !!aktor.system.magia.gestyGotowe;
  const opcje = { zachowaj: false };
  const info = { id: item.id, wzmocnienia: z.wzmocnienia, gesty };
  const opis = [await wzbogac(z.opis, item)];
  const adnotacje = aktor.system.magia.adnotacje?.trim();
  if (adnotacje) opis.push(`<p><em>${foundry.utils.escapeHTML(adnotacje)}</em></p>`);
  const L = k => game.i18n.localize(k);

  const wynik = await przeprowadzTest(aktor, {
    tytul: item.name,
    podtytul: [z.typMagii, `${L("EL.Zaklecie.poziom")} ${z.poziom}`].filter(Boolean).join(" · "),
    wiersze: wierszeZaklecia(aktor, item), szybki,
    domyslnaTrudnosc: trudnoscZaklecia(z, z.wzmocnienia),
    wzmocnienia: { wartosc: z.wzmocnienia, poziom: z.poziom, trudnosc: z.trudnosc },
    przedRzutem: wybor => {
      opcje.zachowaj = wybor.wiersze.some(w => w.zachowaj && w.aktywne);
      info.wzmocnienia = wybor.wzmocnienia ?? z.wzmocnienia;
      info.zachowaj = opcje.zachowaj;
    },
    // `info` jest uzupełniane w przedRzutem, zanim karta powstanie.
    dodatki: { img: item.img, opis: opis.join(""), zaklecie: info, nakladanie: daneNakladania(aktor, item) }
  });
  if (!wynik) return null;

  const s = aktor.system;
  const zmiany = { "system.akcje.wartosc": s.akcje.wartosc - 1 };
  if (gesty) zmiany["system.magia.gestyGotowe"] = false;
  else if (!opcje.zachowaj) zmiany["system.magia.koncentracjaMod"] = s.magia.koncentracjaMod - 1;
  await aktor.update(zmiany);
  return wynik;
}

/**
 * Okrzyk (karta Roll20: sekcja Okrzyki). Test atrybutu z umiejętnością, sukcesy automatyczne doliczane do wyniku,
 * karta pokazuje „Zaliczenia: N” = ⌊sukcesy / wymagane⌋. Okrzyk „przeciw Hartowi” z zaznaczonym celem idzie jako test
 * sporny, a cel odpowiada Hartem. Zużywa Akcję.
 */
export async function rzutOkrzyku(aktor, item, { szybki = false } = {}) {
  const o = item.system;

  const atrybut = ATRYBUTY[o.atrybut] ? o.atrybut : "charyzma";
  const umiejetnosc = UMIEJETNOSCI[o.umiejetnosc] ? o.umiejetnosc : null;
  const okrzyk = { wymagane: o.wymagane, auto: o.auto };
  const wynik = await przeprowadzTest(aktor, {
    tytul: item.name,
    podtytul: game.i18n.localize(umiejetnosc ? UMIEJETNOSCI[umiejetnosc].etykieta : ATRYBUTY[atrybut].etykieta),
    // Kości z atutów dla okrzyków (cel puli „okrzyk”, np. Czarciousty −1).
    // Atuty i zdolności, po których wzmocnienie wymaga mniej sukcesów (Silny Krzyk), też jako wiersze okna.
    wiersze: [...wierszeTestu(aktor, { atrybut, umiejetnosc }), ...wierszePuliZAtutow(aktor.system.atuty ?? [], ["okrzyk"], puleAtrybutow(aktor.system)),
      ...(o.wymagane > 0 ? wierszeTrudnosciZAtutow(aktor.system.atuty ?? [], ["okrzyk"])
        .map(w => ({ ...w, opis: game.i18n.format(w.ulgaOkrzyku < 0 ? "EL.Okrzyk.wzrostOpis" : "EL.Okrzyk.ulgaOpis", { ile: Math.abs(w.ulgaOkrzyku) }) })) : [])],
    szybki, trudnosc: false,
    przedRzutem: wybor => { okrzyk.wymagane = wymaganePoAtutach(o.wymagane, wybor.wiersze); },
    spor: o.przeciw === "hart" ? "s:hart" : null, umiejetnosc,
    dodatki: { img: item.img, opis: await wzbogac(o.opis, item), auto: o.auto, okrzyk,
      nakladanie: daneNakladania(aktor, item) }
  });
  if (wynik) await aktor.update({ "system.akcje.wartosc": aktor.system.akcje.wartosc - 1 });
  return wynik;
}
