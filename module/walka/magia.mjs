/**
 * Zaklęcia i okrzyki.
 *
 * Inkantacja zaklęcia (karta Roll20: przycisk „Rzut” przy czarze). Pula = Moc (z rozbiciem na źródła), Trudność
 * = Trudność + Poziom × Wzmocnienia (pole Wzmocnień w oknie przelicza ją na bieżąco).
 * W oknie do zaznaczenia: Gesty (+kości z ustawień magii, zużywają Reakcję) i Zachowanie Koncentracji.
 * Po rzucie: −1 Akcji i −1 Koncentracji (chyba że zaznaczono zachowanie).
 * Założenie (do potwierdzenia z autorem): Koncentracja spada przy każdej Inkantacji, także z Gestami
 * (w Roll20 przycisk Gesty jej nie odejmował; zasady: „1 punkt za akcję zaklęcia”).
 * Eksperyment z Roll20 wróci w etapie 7 jako zdolność typu.
 */
import { ATRYBUTY, UMIEJETNOSCI } from "../config.mjs";
import { przeprowadzTest, wierszeStanow, wierszeTestu } from "./testy.mjs";
import { wierszePuliZAtutow } from "../rules/atuty.mjs";
import { trudnoscZaklecia } from "../rules/magia.mjs";

const wzbogac = (html, item) => foundry.applications.ux.TextEditor.implementation.enrichHTML(html ?? "", { relativeTo: item });

/** Wiersze puli Inkantacji. Gesty i zachowanie Koncentracji są nieaktywne, do zaznaczenia. */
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
  w.push(...wierszePuliZAtutow(s.atuty ?? [], ["test"]));
  const gesty = (m.gesty ?? []).reduce((a, b) => a + (Number(b.wartosc) || 0), 0);
  w.push({ etykieta: "EL.Magia.gesty", wartosc: gesty, aktywne: false, gesty: true, opis: game.i18n.localize("EL.Magia.gestyOpis") });
  w.push({ etykieta: "EL.Magia.zachowaj", wartosc: 0, aktywne: false, zachowaj: true, opis: game.i18n.localize("EL.Magia.zachowajOpis") });
  return w;
}

/** Rzut zaklęcia z karty. */
export async function rzutZaklecia(aktor, item, { szybki = false } = {}) {
  const z = item.system;
  const opcje = { gesty: false, zachowaj: false };
  const info = { id: item.id, wzmocnienia: z.wzmocnienia };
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
      opcje.gesty = wybor.wiersze.some(w => w.gesty && w.aktywne);
      opcje.zachowaj = wybor.wiersze.some(w => w.zachowaj && w.aktywne);
      info.wzmocnienia = wybor.wzmocnienia ?? z.wzmocnienia;
      info.gesty = opcje.gesty;
      info.zachowaj = opcje.zachowaj;
    },
    // `info` jest uzupełniane w przedRzutem, zanim karta powstanie.
    dodatki: { img: item.img, opis: opis.join(""), zaklecie: info }
  });
  if (!wynik) return null;

  const s = aktor.system;
  const zmiany = { "system.akcje.wartosc": s.akcje.wartosc - 1 };
  if (!opcje.zachowaj) zmiany["system.magia.koncentracjaMod"] = s.magia.koncentracjaMod - 1;
  await aktor.update(zmiany);
  if (opcje.gesty) await aktor.uzyjReakcji();
  return wynik;
}

/**
 * Okrzyk (karta Roll20: sekcja Okrzyki). Test atrybutu z umiejętnością, sukcesy automatyczne doliczane do wyniku,
 * karta pokazuje „Efekt ×N” = ⌊sukcesy / wymagane⌋. Okrzyk „przeciw Hartowi” z zaznaczonym celem idzie jako test
 * sporny, a cel odpowiada Hartem. Zużywa Akcję.
 */
export async function rzutOkrzyku(aktor, item, { szybki = false } = {}) {
  const o = item.system;

  const atrybut = ATRYBUTY[o.atrybut] ? o.atrybut : "charyzma";
  const umiejetnosc = UMIEJETNOSCI[o.umiejetnosc] ? o.umiejetnosc : null;
  const wynik = await przeprowadzTest(aktor, {
    tytul: item.name,
    podtytul: game.i18n.localize(umiejetnosc ? UMIEJETNOSCI[umiejetnosc].etykieta : ATRYBUTY[atrybut].etykieta),
    wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc }),
    szybki, trudnosc: false,
    spor: o.przeciw === "hart" ? "s:hart" : null,
    dodatki: { img: item.img, opis: await wzbogac(o.opis, item), auto: o.auto, okrzyk: { wymagane: o.wymagane, auto: o.auto } }
  });
  if (wynik) await aktor.update({ "system.akcje.wartosc": aktor.system.akcje.wartosc - 1 });
  return wynik;
}
