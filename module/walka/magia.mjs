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
import { wierszeUlg, zapiszDzialanie } from "./ulgi.mjs";
import { kosztZWierszy } from "../rules/ulgi.mjs";
import { zdarzenieOkrzyku, zdarzenieUzycia } from "../rules/pamiec.mjs";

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
 * sporny, a cel odpowiada Hartem. Zużywa Akcję albo koszt pozycji listy akcji, z której idzie: Reakcję (Wybrany
 * Okrzyk, Zamęt) albo nic (Drwina). Efekty „ulga” (Przemowa, Swobodna Melodia, Wieczny Zamęt) to wiersze kosztu
 * w oknie (walka/ulgi.mjs); zaznaczony wiersz zmienia to, co ubywa.
 * @param {{szybki?: boolean, koszt?: string, pozycja?: string, grupa?: string}} [o]  `pozycja`: nazwa pozycji listy
 *   akcji, z której idzie Okrzyk (do ulg zdolności o tej nazwie, np. Wyzywająca Postawa dla Wyzwania); `grupa`: jej grupa
 */
export async function rzutOkrzyku(aktor, item, { szybki = false, koszt = "akcja", pozycja = "", grupa = "" } = {}) {
  const o = item.system;

  const atrybut = ATRYBUTY[o.atrybut] ? o.atrybut : "charyzma";
  const umiejetnosc = UMIEJETNOSCI[o.umiejetnosc] ? o.umiejetnosc : null;
  const okrzyk = { wymagane: o.wymagane, auto: o.auto };
  const co = [{ cel: "okrzyk" }, ...(pozycja ? [{ cel: "zdolnosc", nazwa: pozycja, grupa }] : [])];
  const wynik = await przeprowadzTest(aktor, {
    tytul: item.name,
    podtytul: game.i18n.localize(umiejetnosc ? UMIEJETNOSCI[umiejetnosc].etykieta : ATRYBUTY[atrybut].etykieta),
    // Kości z atutów dla okrzyków (cel puli „okrzyk”, np. Czarciousty −1).
    // Atuty i zdolności, po których wzmocnienie wymaga mniej sukcesów (Silny Krzyk), też jako wiersze okna.
    wiersze: [...wierszeTestu(aktor, { atrybut, umiejetnosc }), ...wierszePuliZAtutow(aktor.system.atuty ?? [], ["okrzyk"], puleAtrybutow(aktor.system)),
      ...(o.wymagane > 0 ? wierszeTrudnosciZAtutow(aktor.system.atuty ?? [], ["okrzyk"])
        .map(w => ({ ...w, opis: game.i18n.format(w.ulgaOkrzyku < 0 ? "EL.Okrzyk.wzrostOpis" : "EL.Okrzyk.ulgaOpis", { ile: Math.abs(w.ulgaOkrzyku) }) })) : []),
      ...wierszeUlg(aktor, co, koszt)],
    szybki, trudnosc: false,
    przedRzutem: wybor => { okrzyk.wymagane = wymaganePoAtutach(o.wymagane, wybor.wiersze); },
    spor: o.przeciw === "hart" ? "s:hart" : null, umiejetnosc,
    dodatki: { img: item.img, opis: await wzbogac(o.opis, item), auto: o.auto, okrzyk,
      nakladanie: daneNakladania(aktor, item) }
  });
  if (!wynik) return null;
  const { koszt: zaplata } = kosztZWierszy(wynik.wybor?.wiersze ?? [], koszt);
  if (zaplata === "akcja") await aktor.uzyjAkcji();
  else if (zaplata === "reakcja") await aktor.uzyjReakcji();
  // Okrzyk z pozycji listy akcji (Zamęt, Wybrany Okrzyk): także użycie tej pozycji.
  await zapiszDzialanie(aktor, co, [zdarzenieOkrzyku(item.name), ...(pozycja ? [zdarzenieUzycia(pozycja)] : [])]);
  return wynik;
}

/**
 * Okrzyk z pozycji listy akcji (efekt „darmowe: okrzyk | okrzykReakcja”, ramka Zamęt): wybór Okrzyku z karty postaci
 * i rzut z kosztem tej pozycji. `z.umiejetnosc` zawęża listę (Dowodzenie Polowe: Perswazja); gdy nic nie pasuje,
 * lista jest pełna. Shift bierze pierwszy Okrzyk z listy.
 */
export async function okrzykZPozycji(aktor, z, { szybki = false, koszt = z.koszt?.rodzaj ?? "akcja" } = {}) {
  const wszystkie = aktor.items.filter(i => i.type === "okrzyk").sort((a, b) => a.name.localeCompare(b.name, "pl"));
  if (!wszystkie.length) { ui.notifications.warn(game.i18n.localize("EL.Okrzyk.brakNaKarcie")); return null; }
  const pasujace = z.umiejetnosc ? wszystkie.filter(i => i.system.umiejetnosc === z.umiejetnosc) : wszystkie;
  const lista = pasujace.length ? pasujace : wszystkie;
  let item = lista[0];
  if (!szybki && lista.length > 1) {
    const e = foundry.utils.escapeHTML;
    const opcje = lista.map(i => `<option value="${i.id}">${e(i.name)}</option>`).join("");
    const id = await foundry.applications.api.DialogV2.wait({
      window: { title: z.nazwa || game.i18n.localize("TYPES.Item.okrzyk") },
      content: `<label>${game.i18n.localize("EL.Okrzyk.wybierz")} <select name="okrzyk">${opcje}</select></label>`,
      buttons: [{ action: "ok", label: game.i18n.localize("EL.Okrzyk.rzuc"), default: true,
        callback: (ev, b) => b.form?.elements.okrzyk?.value ?? null }],
      rejectClose: false
    });
    if (!id) return null;
    item = aktor.items.get(id) ?? item;
  }
  return rzutOkrzyku(aktor, item, { szybki, koszt, pozycja: z.nazwa ?? "", grupa: z.grupa ?? "" });
}
