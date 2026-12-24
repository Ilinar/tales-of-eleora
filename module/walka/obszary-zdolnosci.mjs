/**
 * Zdolności z obszarem na mapie (skrypty z config.SKRYPTY_ATUTOW, część „Obszary na mapie”): Zionięcie i Trujący Rzyg
 * (stożek), Język Płomieni (linia), Prószenie i Taniec Motyla (Pył), Ostrze Pyłu (Zaskoczenie w Pyle). Gracz kładzie
 * obszar sam przyciskiem „Połóż obszar” (walka/obszary.mjs), żetony w środku stają się celami, a efekt nakłada przycisk
 * „Nałóż”. System nic nie nakłada sam (śledzi, nie blokuje). Obliczenia: rules/obszary-zdolnosci.mjs.
 */
import { UMIEJETNOSCI, RODZAJE_RECEPTUR } from "../config.mjs";
import { ZDOLNOSCI_Z_OBSZAREM, metryZSukcesow, celeTanca } from "../rules/obszary-zdolnosci.mjs";
import { preparatyPostaci } from "../rules/skrypty.mjs";
import { zdarzenieUzycia, ZDARZENIE_PREPARATU } from "../rules/pamiec.mjs";
import { pelneUsta, zuzyjZUst } from "../rules/tatuaze.mjs";
import { zasiegBroni, zasiegZAtutow } from "../rules/polozenie.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { daneObszaruKarty, obszaryNaScenie, obszarZetonu, zetonyWObszarze } from "./obszary.mjs";
import { wybierzRecepture, nakladanieReceptury } from "./preparaty.mjs";
import { przeprowadzTest, wierszeTestu } from "./testy.mjs";
import { zapiszDzialanie } from "./ulgi.mjs";
import { zetonAktora, zetonyWokol } from "./polozenie.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Opis receptury jako zwykły tekst. */
function samTekst(html) {
  const div = document.createElement("div");
  div.innerHTML = html ?? "";
  return div.textContent.replace(/\s+/g, " ").trim();
}

/** Skrypt postaci (pierwszy o tej nazwie) albo null. */
const skryptPostaci = (aktor, nazwa) => (aktor?.system?.skrypty ?? []).find(x => x.skrypt === nazwa) ?? null;

/**
 * Receptura danego rodzaju: jedyna albo wybrana w oknie. null: postać nie zna żadnej (z ostrzeżeniem), false: zamknięte okno.
 */
async function recepturaRodzaju(aktor, rodzaj, tytul, szybki) {
  const receptury = aktor.items.filter(i => i.type === "receptura" && i.system.rodzaj === rodzaj).sort((a, b) => a.name.localeCompare(b.name, "pl"));
  if (!receptury.length) {
    ui.notifications.warn(F("EL.Preparat.brak", { rodzaj: L(RODZAJE_RECEPTUR[rodzaj]?.etykieta ?? "") }));
    return null;
  }
  if (szybki || receptury.length === 1) return receptury[0];
  const id = await wybierzRecepture({ name: tytul }, receptury);
  return id ? aktor.items.get(id) ?? receptury[0] : false;
}

/** Czy żeton postaci stoi w obszarze Pyłu na bieżącej scenie (dowolnego Pyłu, nie tylko jej). */
export function postacWPyle(aktor) {
  const zeton = zetonAktora(aktor);
  return !!zeton && !!obszarZetonu(zeton, "pyl");
}

/* ---------- Zionięcie, Trujący Rzyg, Język Płomieni: test, potem stożek albo linia ---------- */

/** Skrypty zdolności, których pozycja na liście akcji to test z obszarem (ZDOLNOSCI_Z_OBSZAREM). */
export const czyZdolnoscZObszarem = skrypt => !!ZDOLNOSCI_Z_OBSZAREM[skrypt];

/**
 * Akcja zdolności z obszarem: wybór receptury (albo Oliwa z Tatuażu Salamandry), test umiejętności, koszt Akcji Ataku
 * (śledzi, nie blokuje), sztuka Oliwy przy Zionięciu i wpis w czacie z długością obszaru, przyciskiem „Połóż obszar”
 * i przyciskiem „Nałóż” efektu na zaznaczonych (po położeniu obszaru zaznaczeni są ci w środku).
 * @param {Actor} aktor
 * @param {object} z  pozycja listy akcji (nazwa, koszt)
 * @param {string} skrypt  klucz ZDOLNOSCI_Z_OBSZAREM
 * @param {{szybki?: boolean}} [o]
 */
export async function zdolnoscZObszarem(aktor, z, skrypt, { szybki = false } = {}) {
  const cfg = ZDOLNOSCI_Z_OBSZAREM[skrypt];
  if (!cfg) return null;
  let receptura = null, nakladanie = null, opis = "", nazwaEfektu = "";
  // Trujący Rzyg: trucizna z ust, tylko póki nie zużyto z niej dawki (śledzi, nie blokuje: samo ostrzeżenie).
  const usta = cfg.usta ? aktor.system.usta : null;
  if (usta && !pelneUsta(usta)) ui.notifications.warn(F((Number(usta.dawki) || 0) > 0 ? "EL.Trucizna.ustaZaczete" : "EL.Trucizna.ustaPuste", { zrodlo: z.nazwa }));
  const zUst = (Number(usta?.dawki) || 0) > 0 ? aktor.items.get(usta.receptura) : null;
  if (cfg.receptura) {
    receptura = zUst ?? await recepturaRodzaju(aktor, cfg.receptura, z.nazwa, szybki);
    if (!receptura) return null;
    nakladanie = daneNakladania(aktor, receptura);
    opis = samTekst(receptura.system.opis);
    nazwaEfektu = receptura.name;
  } else if (cfg.preparat) {
    // Oliwa, którą postać jest natarta: bez niej test i obszar i tak są (śledzi, nie blokuje), ale bez efektu.
    const p = preparatyPostaci(aktor.items.contents).find(x => x.skrypt === cfg.preparat);
    if (p) {
      nakladanie = nakladanieReceptury(aktor, p.receptura);
      opis = p.opis ?? "";
      nazwaEfektu = p.nazwa ?? "";
    } else ui.notifications.warn(F("EL.Obszar.Linia.bezOliwy", { zrodlo: z.nazwa }));
  }
  const umiejetnosc = cfg.umiejetnosc;
  const atrybut = UMIEJETNOSCI[umiejetnosc].atrybut;
  const tytul = nazwaEfektu ? `${z.nazwa}: ${nazwaEfektu}` : z.nazwa;
  const wynik = await przeprowadzTest(aktor, {
    tytul, podtytul: L(UMIEJETNOSCI[umiejetnosc].etykieta), szybki, trudnosc: false,
    wiersze: wierszeTestu(aktor, { atrybut, umiejetnosc }),
    dodatki: { img: receptura?.img ?? aktor.img, opis: opis ? `<p>${e(opis)}</p>` : "", test: { atrybut, umiejetnosc } }
  });
  if (!wynik) return null;

  // Koszt (akcja Ataku) i pamięć walki jednym zapisem, jak przy ataku.
  const rodzaj = ["akcja", "reakcja", "darmowa"].includes(z.koszt?.rodzaj) ? z.koszt.rodzaj : "akcja";
  const zmiany = {};
  if (rodzaj === "akcja") zmiany["system.akcje.wartosc"] = aktor.system.akcje.wartosc - 1;
  else if (rodzaj === "reakcja") zmiany["system.reakcje.wartosc"] = aktor.system.reakcje.wartosc - 1;
  // Trujący Rzyg wypluwa całą truciznę z ust.
  if (usta && (Number(usta.dawki) || 0) > 0) zmiany["system.usta"] = zuzyjZUst(usta, usta.dawki);
  await zapiszDzialanie(aktor, [], ["atak", zdarzenieUzycia(z.nazwa), ...(cfg.zuzywa && receptura ? [ZDARZENIE_PREPARATU] : [])], { zmiany });
  // Sztuki przy sobie: 0 znaczy, że postać ich nie liczy.
  const ilosc = receptura?.system.ilosc ?? 0;
  if (cfg.zuzywa && ilosc > 0) await receptura.update({ "system.ilosc": ilosc - 1 });

  const sukcesy = wynik.ocena?.sukcesy ?? 0;
  const metry = metryZSukcesow(sukcesy, cfg.sukcesyNaMetr);
  const klucz = cfg.obszar === "linia" ? "Linia" : "Stozek";
  if (!metry) {
    await naCzat(`<p><strong>${e(tytul)}</strong>: ${e(F(`EL.Obszar.${klucz}.zaMalo`, { sukcesy }))}</p>`, { aktor });
    return wynik;
  }
  // Efekt bez celów: przycisk „Nałóż na zaznaczone” działa na tych, których obszar zaznaczył przy kładzeniu.
  const d = nakladanie ? { ...nakladanie, cele: [] } : null;
  const obszar = daneObszaruKarty(aktor, { rodzaj: cfg.obszar, nazwa: tytul, zrodlo: z.nazwa, nakladanie: d ?? [], metry });
  await naCzat(`<p><strong>${e(tytul)}</strong>: ${e(F(`EL.Obszar.${klucz}.wynik`, { metry, sukcesy }))}</p>`,
    { aktor, nakladanie: d, flagi: { obszar } });
  return wynik;
}

/* ---------- Prószenie, Taniec Motyla: przed oknem ataku ---------- */

/**
 * Przed oknem ataku zdolności z Pyłem (pole `skrypt` pozycji): Prószenie dokłada „Nałóż” efektu Pyłu na trafionym
 * i przycisk „Połóż obszar” Pyłu na jedno pole; Taniec Motyla wskazuje jako cele żetony w obszarach Pyłu w zasięgu broni.
 * Zmienia `zdolnosc` na miejscu.
 * @param {Actor} aktor
 * @param {{nazwa: string, skrypt?: string, nakladanie?: object|object[]|null}} zdolnosc  zdolność dla okna ataku
 * @param {Item|null} bron  broń ataku (null: bez broni)
 * @returns {Promise<boolean>}  false: gracz zamknął okno wyboru (bez ataku)
 */
export async function przedAtakiemZObszarem(aktor, zdolnosc, bron, { szybki = false } = {}) {
  if (zdolnosc?.skrypt === "proszenie") {
    const receptura = await recepturaRodzaju(aktor, "pyl", zdolnosc.nazwa, szybki);
    if (receptura === false) return false;
    const pyl = receptura ? daneNakladania(aktor, receptura) : null;
    // Garść z tego Pyłu: po ataku licznik Prószeń, co czwarte ubywa sztuki (walka/zdarzenia-zapisane.mjs → garscPylu).
    if (receptura) zdolnosc.pylProszenia = receptura.id;
    // Efekt Pyłu tylko na trafionym (jak efekt broni), a obszar to pole, na którym stoi cel.
    if (pyl) zdolnosc.nakladanie = [zdolnosc.nakladanie, { ...pyl, bron: true, prog: 0 }].flat().filter(Boolean);
    zdolnosc.obszar = daneObszaruKarty(aktor, { rodzaj: "pyl", nazwa: receptura?.name ?? "", zrodlo: zdolnosc.nazwa,
      nakladanie: pyl ? { ...pyl, cele: [] } : [], metry: 0, skutki: receptura?.system.skutkiObszaru ?? null });
  }
  if (zdolnosc?.skrypt === "taniecMotyla") wskazCeleTanca(aktor, bron, zdolnosc.nazwa);
  return true;
}

/** Strona żetonu jak w walka/polozenie.mjs: 1 przyjazny, −1 wrogi (także ukryty), 0 neutralny. */
const strona = t => Math.sign(Math.max(-1, Number(t?.disposition ?? t?.document?.disposition) || 0));

/**
 * Taniec Motyla: zaznacz jako cele żetony w obszarach Pyłu w zasięgu broni białej, bez sojuszników. Bez mapy albo bez
 * nikogo w Pyle zostają cele wskazane przez gracza (z ostrzeżeniem).
 */
function wskazCeleTanca(aktor, bron, zrodlo) {
  const wokol = zetonyWokol(aktor);
  if (!wokol) return ui.notifications.warn(F("EL.Obszar.Pyl.taniecBezMapy", { zrodlo }));
  const wPyle = new Set(obszaryNaScenie({ rodzaj: "pyl" }).flatMap(r => zetonyWObszarze(r).map(t => t.uuid)));
  const zetony = wokol.zetony.map(z => ({ ...z, strona: strona(fromUuidSync(z.token, { strict: false })) }));
  const s = bron?.system ?? {};
  const zasieg = ((bron && !s.bezBroni ? zasiegBroni(s.zasieg) : null) ?? 1) + zasiegZAtutow(aktor.system.atuty ?? [], s.rodzaje ?? []);
  const cele = celeTanca(zetony, { A: wokol.A, siatka: wokol.siatka, zasieg, wPyle, strona: strona(zetonAktora(aktor)) });
  if (!cele.length) return ui.notifications.warn(F("EL.Obszar.Pyl.taniecBrak", { zrodlo }));
  canvas.tokens.setTargets(cele.map(u => fromUuidSync(u, { strict: false })?.id).filter(Boolean));
  ui.notifications.info(F("EL.Obszar.Pyl.taniecCele", { zrodlo, ile: cele.length }));
}

/* ---------- Wybuch (Salamandra) ---------- */

/**
 * Wybuch (Mazari, Droga Salamandra): dane przycisku „Połóż obszar” podstawowej Oliwy dla karty natarcia Oliwą, gdy
 * postać ma skrypt `wybuchSalamandry`; null bez niego.
 * @param {Actor} aktor
 * @param {Item} receptura  Oliwa, którą postać się naciera
 */
export function obszarWybuchu(aktor, receptura) {
  const wybuch = skryptPostaci(aktor, "wybuchSalamandry");
  if (!wybuch) return null;
  const d = daneNakladania(aktor, receptura);
  return daneObszaruKarty(aktor, { rodzaj: "oliwa", nazwa: receptura.name, zrodlo: wybuch.zrodlo, nakladanie: d ? { ...d, cele: [] } : [],
    skutki: receptura.system.skutkiObszaru ?? null });
}
