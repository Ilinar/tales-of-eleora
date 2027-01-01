/**
 * Wykup poziomu za PD w Foundry (liczenie w rules/wykup.mjs): z karty Treningu w czacie, z listy zebranych zniżek i z zakładki
 * Doświadczenie. Zakup podnosi umiejętność, atrybut albo typ o 1 i dopisuje się do listy „Wykupione poziomy”. System
 * ostrzega o braku PD i o limicie z atrybutu, ale pozwala kupić.
 */
import { SYSTEM_ID, UMIEJETNOSCI, ATRYBUTY } from "../config.mjs";
import { opcjeWykupu, wpisZakupu, cofniecieZakupu, poprawZakup, zmienKoszt } from "../rules/wykup.mjs";
import { poziomyStartowe, FLAGA_TRENINGI, MNOZNIK_TYPU, darmowePoziomy, cofnijDarmowy } from "../rules/rozwoj.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { oknoDialogu } from "../wyglad.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));
const SCIEZKI = { atrybut: k => `system.atrybuty.${k}.wartosc`, umiejetnosc: k => `system.umiejetnosci.${k}.poziom` };

/** Nazwa tego, co się kupuje: umiejętność, atrybut albo przedmiot typu. */
const nazwaPozycji = o => o.rodzaj === "typ" ? o.nazwa : L((o.rodzaj === "atrybut" ? ATRYBUTY : UMIEJETNOSCI)[o.klucz]?.etykieta ?? o.klucz);

/** Wszystko, co postać może kupić, z nazwą i ceną od obecnego stanu karty. */
export function opcjePostaci(aktor) {
  const s = aktor.system;
  return opcjeWykupu({
    atrybuty: s.atrybuty, umiejetnosci: s.umiejetnosci, efekty: s.atuty ?? [], startowe: poziomyStartowe(aktor.items),
    treningi: aktor.getFlag(SYSTEM_ID, FLAGA_TRENINGI) ?? [], wolne: Number(s.pd?.wartosc) || 0,
    typy: aktor.items.filter(i => i.type === "typ").map(i => ({ id: i.id, nazwa: i.name, poziom: i.system.poziom })),
    mnoznik: Number(game.settings.get(SYSTEM_ID, "kosztPoziomuTypu")) || MNOZNIK_TYPU
  }).map(o => ({ ...o, nazwa: nazwaPozycji(o) }));
}

/** Pozycja do kupienia; `poziom`: tylko gdy to nadal następny poziom postaci. */
export const opcjaPostaci = (aktor, { rodzaj, klucz, poziom = null }) =>
  opcjePostaci(aktor).find(o => o.rodzaj === rodzaj && o.klucz === klucz && (poziom === null || o.poziom === Number(poziom))) ?? null;

/** Obecny poziom tego, co kupiono; undefined, gdy typu już nie ma. */
const obecnyPoziom = (aktor, { rodzaj, klucz }) => rodzaj === "typ" ? aktor.items.get(klucz)?.system.poziom : foundry.utils.getProperty(aktor, SCIEZKI[rodzaj](klucz));

const zapiszPoziom = (aktor, { rodzaj, klucz }, poziom, zakupy) => rodzaj === "typ"
  ? aktor.items.get(klucz).update({ "system.poziom": poziom }).then(() => aktor.update({ "system.pd.zakupy": zakupy }))
  : aktor.update({ [SCIEZKI[rodzaj](klucz)]: poziom, "system.pd.zakupy": zakupy });

const zakupyPostaci = aktor => aktor._source.system.pd?.zakupy ?? [];

/** Kup pozycję (z opcjaPostaci): poziom w górę i wpis na liście. Zwraca wpis. */
export async function kupPoziom(aktor, opcja, { wiadomosc = "" } = {}) {
  const wpis = { ...wpisZakupu(opcja, { id: foundry.utils.randomID() }), wiadomosc };
  await zapiszPoziom(aktor, opcja, opcja.poziom, [...zakupyPostaci(aktor), wpis]);
  return wpis;
}

/** Zniżka zapisana albo cofnięta po zakupie tego poziomu: popraw cenę na liście „Wykupione poziomy”. */
export async function poprawCeneZakupu(aktor, cel, ile) {
  const zakupy = poprawZakup(zakupyPostaci(aktor), cel, ile);
  if (zakupy) await aktor.update({ "system.pd.zakupy": zakupy });
}

/** Ręczna zmiana kosztu albo powodu na liście „Wykupione poziomy”. Puste pole kosztu przywraca koszt wyliczony. */
export function zmienZakup(aktor, id, { koszt, powod }) {
  const zmien = z => ({ ...(koszt === undefined ? z : koszt === "" ? { ...z, korekta: 0 } : zmienKoszt(z, koszt)), ...(powod === undefined ? {} : { powod }) });
  return aktor.update({ "system.pd.zakupy": zakupyPostaci(aktor).map(z => z.id === id ? zmien(z) : z) });
}

/** Wpis zakupu, którego nie można jeszcze cofnąć, bo postać ma wyższy poziom; inaczej null. */
export function zakupPonizej(aktor, id) {
  const wpis = zakupyPostaci(aktor).find(z => z.id === id);
  return wpis && cofniecieZakupu(wpis, obecnyPoziom(aktor, wpis)) === "wyzszy" ? wpis : null;
}

/**
 * Darmowe poziomy umiejętności ze zdolności cofanego poziomu typu (np. Trening Bojowy) też wracają: zdolność zaraz zniknie,
 * a bez tego umiejętność zostałaby podniesiona i kosztowałaby PD.
 */
async function cofnijDarmoweZTypu(aktor, { klucz, poziom }) {
  for (const item of aktor.items.filter(i => i.type === "zdolnosc" && i.system.zrodlo === klucz && Number(i.system.poziom) === poziom)) {
    for (const d of darmowePoziomy(item.system)) {
      const w = cofnijDarmowy(item.system, d.nr, aktor.system.umiejetnosci[d.umiejetnosc]?.poziom);
      if (!w) continue;
      await item.update({ "system.wybor": w.wybor });
      if (w.poziom !== null) await aktor.update({ [`system.umiejetnosci.${w.umiejetnosc}.poziom`]: w.poziom });
    }
  }
}

/**
 * Cofnij zakup: poziom w dół i wpis znika. Gdy postać ma już wyższy poziom, nic nie zmienia.
 * @returns {Promise<{stan: "obniz"|"wpis"|"wyzszy"|"brak", wpis: object|null}>}
 */
export async function cofnijZakup(aktor, id) {
  const zakupy = zakupyPostaci(aktor);
  const wpis = zakupy.find(z => z.id === id) ?? null;
  if (!wpis) return { stan: "brak", wpis };
  const stan = cofniecieZakupu(wpis, obecnyPoziom(aktor, wpis));
  const reszta = zakupy.filter(z => z.id !== id);
  if (stan === "obniz" && wpis.rodzaj === "typ") await cofnijDarmoweZTypu(aktor, wpis);
  if (stan === "obniz") await zapiszPoziom(aktor, wpis, wpis.poziom - 1, reszta);
  if (stan === "wpis") await aktor.update({ "system.pd.zakupy": reszta });
  return { stan, wpis };
}

/** Pytanie przed zakupem: cena, wolne PD przed i po, ostrzeżenia. */
export function potwierdzZakup(aktor, o) {
  const wolne = Number(aktor.system.pd?.wartosc) || 0;
  const linie = [F(o.znizka ? "EL.Wykup.cenaZeZnizka" : "EL.Wykup.cena", o), F("EL.Wykup.wolne", { przed: wolne, po: wolne - o.cena })];
  const uwagi = [o.brakuje && F("EL.Wykup.brakPd", o), o.ponad && F("EL.Wykup.ponadLimit", { ...o, limit: o.ponad })].filter(Boolean);
  return foundry.applications.api.DialogV2.confirm(oknoDialogu({
    window: { title: F("EL.Wykup.pytanie", o) },
    position: { width: 420 },
    content: `${linie.map(t => `<p>${esc(t)}</p>`).join("")}${uwagi.map(t => `<p class="uwaga"><strong>${esc(t)}</strong></p>`).join("")}`,
    yes: { label: L("EL.Wykup.kup"), icon: "fa-solid fa-cart-shopping" },
    no: { label: L("EL.Wykup.anuluj") },
    rejectClose: false
  }));
}

/** Wybór z listy wszystkiego, co postać może kupić (zakładka Doświadczenie). */
async function wybierzZakup(aktor) {
  const opcje = opcjePostaci(aktor);
  const grupa = (rodzaj, etykieta) => {
    const lista = opcje.filter(o => o.rodzaj === rodzaj);
    return lista.length ? `<optgroup label="${esc(L(etykieta))}">${lista.map(o => `<option value="${o.rodzaj}:${o.klucz}">${
      esc(F("EL.Wykup.opcja", o))}${o.brakuje ? esc(F("EL.Trening.celBrakPd", { brakuje: o.brakuje })) : ""}</option>`).join("")}</optgroup>` : "";
  };
  const wybrane = await foundry.applications.api.DialogV2.prompt(oknoDialogu({
    window: { title: L("EL.Wykup.tytul") },
    classes: ["eleora", "eleora-okno-testu"],
    position: { width: 420 },
    content: `<div class="eleora-test eleora-okno-czasu"><p class="uwaga">${esc(F("EL.Wykup.opis", { wolne: Number(aktor.system.pd?.wartosc) || 0 }))}</p>
      <div class="pola"><label>${esc(L("EL.Wykup.co"))} <select name="cel">${grupa("umiejetnosc", "EL.PD.grupa.umiejetnosci")}${
        grupa("atrybut", "EL.PD.grupa.atrybuty")}${grupa("typ", "EL.PD.grupa.typy")}</select></label></div></div>`,
    rejectClose: false,
    ok: { label: L("EL.Wykup.dalej"), icon: "fa-solid fa-cart-shopping", callback: (ev, przycisk) => przycisk.form.elements.cel.value }
  }));
  return opcje.find(o => `${o.rodzaj}:${o.klucz}` === wybrane) ?? null;
}

/** Postacie, które właśnie zapisują zakup: drugi klik odpada. */
const wTrakcie = new Set();

/** „Wykup” z karty postaci. Bez `cel`: najpierw wybór z listy. */
export async function wykupZKartyPostaci(aktor, cel = null) {
  const wybrana = cel ? opcjaPostaci(aktor, cel) : await wybierzZakup(aktor);
  if (!wybrana) return cel ? ui.notifications.warn(L("EL.Wykup.nieaktualne")) : null;
  if (!await potwierdzZakup(aktor, wybrana) || wTrakcie.has(aktor.uuid)) return null;
  wTrakcie.add(aktor.uuid);
  try {
    // W czasie otwartego okna karta mogła się zmienić: liczy się obecna cena, o ile to nadal następny poziom.
    const o = opcjaPostaci(aktor, wybrana);
    if (!o) return ui.notifications.warn(L("EL.Wykup.nieaktualne"));
    const wpis = await kupPoziom(aktor, o);
    await naCzat(`<p>${esc(F(wpis.znizka ? "EL.Wykup.czatZeZnizka" : "EL.Wykup.czat", wpis))}</p>`, { aktor });
    return wpis;
  } finally {
    wTrakcie.delete(aktor.uuid);
  }
}
