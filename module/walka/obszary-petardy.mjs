/**
 * Petardy i Miny na mapie (obszar `petarda` i `mina`, config.OBSZARY) oraz Akademia Wojenna w Żagwi przy wybuchu Oliwy,
 * Pyłu i Petardy. Po wybuchu karta w czacie wypisuje żetony według stref, z przyciskami „Zadaj” (obrażenia strefy
 * z pola receptury `wybuch`, Pełna Moc, premia Miny, punkt Akademii) i „Nałóż” (efekt receptury, osobno dla każdej
 * strefy, gdy receptura ma liczby stref). System nic nie zadaje sam (śledzi, nie blokuje).
 * Mina (Saper) czeka na mapie bez czasu; wybucha po kliknięciu „Wybuch” w panelu „Obszary na mapie” albo reakcją Boom!.
 * Moduł zapisuje się sam przy imporcie (tales-of-eleora.mjs): haki rodzajów, prośba do MG i przyciski karty.
 * Obliczenia: rules/wybuch.mjs.
 */
import { SYSTEM_ID, OBSZARY, TYPY_OBRAZEN } from "../config.mjs";
import { zarejestrujRodzajObszaru } from "./obszary-haki.mjs";
import { polozObszar, obszaryNaScenie, zetonyWStrefach, zetonyWObszarze, usunObszar, flagaRegionu } from "./obszary.mjs";
import { zetonAktora } from "./polozenie.mjs";
import { daneNakladania } from "./efekty-czasowe.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonajUMG, zarejestrujWKolejce, uprawniony, autorWiarygodny, wykonawcaMoze, wiadomoscDoZapisu } from "../czat/socket.mjs";
import { zapiszZastosowanie, zarejestrujRodzajCofania, utworzNapis } from "../czat/cofanie.mjs";
import { ochronaZAtutow } from "../rules/atuty.mjs";
import { pozycjeWybuchu, nakladanieStref, obrazeniaPozycji, kluczWybuchu, PREMIA_MINY, STREFA_PREMII_MINY } from "../rules/wybuch.mjs";
import { PENETRACJA_PELNEJ_MOCY, OBRAZENIA_AKADEMII } from "../rules/rzut.mjs";
import { ZDARZENIE_PREPARATU } from "../rules/pamiec.mjs";
import { oknoDialogu } from "../wyglad.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Rodzaje obszarów, których położenie z karty rzutu to wybuch dla Akademii w Żagwi (Petarda ma ją na karcie wybuchu). */
const WYBUCH_AKADEMII = ["oliwa", "pyl"];

/** Skrypt postaci (pierwszy wpis) albo null. */
const skryptPostaci = (aktor, nazwa) => (aktor?.system?.skrypty ?? []).find(s => s?.skrypt === nazwa) ?? null;

/** Dane przycisku „Połóż obszar” z karty czatu, z której położono obszar (null: obszar spoza karty). */
function obszarZKarty(dane) {
  const message = dane?.dodatki?.wiadomosc ? game.messages.get(dane.dodatki.wiadomosc) : null;
  return message ? (message.getFlag(SYSTEM_ID, "karta")?.obszar ?? message.getFlag(SYSTEM_ID, "obszar") ?? null) : null;
}

/* ---------- Karta wybuchu ---------- */

/**
 * Karta wybuchu w czacie: kto stoi w której strefie, przyciski „Zadaj” i „Nałóż”.
 * @param {RegionDocument} region  obszar Petardy albo Miny
 * @param {{mina?: boolean, tytul?: string}} [o]  `mina`: wybucha Mina (premia Opóźnionego zapłonu); `tytul`: np. „Boom!”
 */
export async function kartaWybuchu(region, { mina = false, tytul = "" } = {}) {
  const f = flagaRegionu(region);
  if (!f) return null;
  const aktor = fromUuidSync(f.aktor, { strict: false });
  const pelnaMoc = skryptPostaci(aktor, "pelnaMoc");
  const zaplon = mina ? skryptPostaci(aktor, "opoznionyZaplon") : null;
  // Akademia przy prawdziwym wybuchu: Petarda z karty rzutu preparatem (`rzut`) albo Mina tej postaci (nie obszar z panelu).
  const akademia = (mina || f.rzut) ? skryptPostaci(aktor, "akademiaZagwi") : null;
  const cele = zetonyWStrefach(region).filter(({ zeton, strefa }) => zeton.actor && strefa > 0)
    .map(({ zeton, strefa }) => ({ aktor: zeton.actor.uuid, nazwa: zeton.name, strefa }));
  const pozycje = pozycjeWybuchu({ wybuch: f.wybuch ?? null, cele, pelnaMoc: !!pelnaMoc, mina: !!zaplon, akademia: !!akademia });
  const nakladanie = nakladanieStref(f.nakladanie ?? [], f.wybuch ?? null, cele, s => F("EL.Obszar.Petarda.strefaNr", { nr: s }));

  const strefy = [...new Set(cele.map(c => c.strefa))].sort((a, b) => a - b);
  const wiersze = strefy.map(s => `<li>${e(F("EL.Obszar.Petarda.wStrefie", { nr: s, cele: cele.filter(c => c.strefa === s).map(c => c.nazwa).join(", ") }))}</li>`);
  const dopiski = [
    pelnaMoc ? F("EL.Obszar.Petarda.pelnaMoc", { zrodlo: pelnaMoc.zrodlo || "Pełna Moc", ile: PENETRACJA_PELNEJ_MOCY }) : "",
    zaplon ? F("EL.Obszar.Mina.premia", { zrodlo: zaplon.zrodlo || "Opóźniony zapłon", ile: PREMIA_MINY, nr: STREFA_PREMII_MINY }) : "",
    akademia ? F("EL.Obszar.Petarda.akademia", { zrodlo: akademia.zrodlo || "Akademia Wojenna w Żagwi", ile: OBRAZENIA_AKADEMII }) : "",
    akademia && f.wiadomosc && game.messages.get(f.wiadomosc)?.getFlag(SYSTEM_ID, "karta")?.atak ? L("EL.Obszar.Petarda.akademiaCelRzutu") : ""
  ].filter(Boolean);
  const naglowek = tytul ? `${tytul}: ${region.name}` : F("EL.Obszar.Petarda.wybuch", { nazwa: region.name });
  const tresc = `<h3>${e(naglowek)}</h3>`
    + (wiersze.length ? `<ul class="strefy-wybuchu">${wiersze.join("")}</ul>` : `<p>${e(L("EL.Obszar.Petarda.nikogo"))}</p>`)
    + dopiski.map(d => `<p><em>${e(d)}</em></p>`).join("");
  return naCzat(tresc, { aktor: aktor ?? null, nakladanie: nakladanie.length ? nakladanie : null,
    flagi: { ...(pozycje.length ? { wybuch: { aktor: f.aktor, zrodlo: region.name, akademia: akademia?.zrodlo ?? "", cele: pozycje } } : {}),
      // Wybuch to atak obszarowy: każdy w strefach ma przycisk „Odskok” (walka/odskok.mjs).
      ...(cele.length ? { odskok: { cele: cele.map(({ aktor: a, nazwa }) => ({ aktor: a, nazwa })) } } : {}) } });
}

/**
 * Akademia w Żagwi po położeniu Oliwy albo Pyłu z karty rzutu preparatem (`rzut` w danych obszaru karty, walka/preparaty.mjs):
 * „Zadaj 1 bez Pancerza” dla każdego w obszarze. Pył z Prószenia i Oliwa z Wybuchu Salamandry nie są rzutem preparatem.
 */
async function akademiaPoPolozeniu(region, dane, aktor) {
  const akademia = skryptPostaci(aktor, "akademiaZagwi");
  if (!akademia || !obszarZKarty(dane)?.rzut) return null;
  const cele = zetonyWObszarze(region).filter(z => z.actor).map(z => ({ aktor: z.actor.uuid, nazwa: z.name, strefa: 1 }));
  const pozycje = pozycjeWybuchu({ cele, akademia: true });
  const zrodlo = akademia.zrodlo || "Akademia Wojenna w Żagwi";
  const tresc = `<h3>${e(F("EL.Obszar.Petarda.wybuch", { nazwa: region.name }))}</h3>`
    + `<p><em>${e(F("EL.Obszar.Petarda.akademia", { zrodlo, ile: OBRAZENIA_AKADEMII }))}</em></p>`
    + (pozycje.length ? (game.messages.get(dane.dodatki.wiadomosc)?.getFlag(SYSTEM_ID, "karta")?.atak ? `<p><em>${e(L("EL.Obszar.Petarda.akademiaCelRzutu"))}</em></p>` : "")
      : `<p>${e(L("EL.Obszar.Petarda.nikogo"))}</p>`);
  return naCzat(tresc, { aktor, flagi: pozycje.length ? { wybuch: { aktor: aktor.uuid, zrodlo: region.name, akademia: zrodlo, cele: pozycje } } : {} });
}

/* ---------- Przyciski „Zadaj” ---------- */

/** Napis po zadaniu obrażeń z przycisku wybuchu; prawy klik na nim cofa (czat/cofanie.mjs). */
const napisWybuchu = (p, nazwa) => F(p.bezPancerza ? "EL.Obszar.Petarda.zadanoBezPancerza" : "EL.Obszar.Petarda.zadano", { ile: p.wartosc, nazwa });

/**
 * Obrażenia jednego przycisku: Pancerz, Odporność i atuty celu w chwili kliknięcia. Prośby idą przez kolejkę zastosowań
 * u aktywnego MG (czat/socket.mjs), więc dwa kliknięcia naraz nie zadają tego samego dwa razy.
 */
async function wykonajWybuch({ wiadomosc, cel, klucz }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const w = message?.getFlag(SYSTEM_ID, "wybuch");
  const p = w?.cele?.find(c => c.aktor === cel)?.pozycje.find(x => x.klucz === klucz);
  if (!p) return;
  const zrobione = message.getFlag(SYSTEM_ID, "wybuchZrobione") ?? [];
  const k = kluczWybuchu(cel, klucz);
  if (zrobione.includes(k)) return;
  const aktor = await fromUuid(cel);
  // Przyciski widzą MG, właściciel rzucającego i właściciel celu.
  // Dane wybuchu są we flagach wiadomości: liczą się tylko wiadomości MG albo właściciela rzucającego.
  if (!autorWiarygodny(message, w.aktor)) return;
  // Bez MG w grze gracz zadaje u siebie: musi móc zmienić cel i wiadomość, inaczej przycisk zostaje.
  if (!aktor?.zadajObrazenia || !uprawniony(nadawca, cel, w.aktor) || !wykonawcaMoze(cel) || !wiadomoscDoZapisu(message)) return;
  await message.setFlag(SYSTEM_ID, "wybuchZrobione", [...zrobione, k]);
  const s = aktor.system;
  const wynik = obrazeniaPozycji(p, { pancerz: s.pancerz?.wartosc ?? 0, odpornosc: s.odpornosc?.wartosc ?? 0,
    oszolomiony: aktor.maStan?.("oszolomienie") ?? false, ochrona: ochronaZAtutow(s.atuty ?? []) });
  const zmiany = await aktor.zadajObrazenia([wynik], { zrodlo: p.klucz === "akademia" && w.akademia ? `${w.zrodlo}, ${w.akademia}` : w.zrodlo });
  const nazwa = w.cele.find(c => c.aktor === cel)?.nazwa ?? aktor.name;
  await zapiszZastosowanie(message, { klucz: `wybuch:${k}`, rodzaj: "wybuch", kto: nadawca, aktor, zmiany, dane: { k },
    opis: napisWybuchu(p, nazwa) });
}

/**
 * Hook renderChatMessageHTML: przyciski „Zadaj N” i „Zadaj 1 bez Pancerza” przy każdym żetonie z karty wybuchu.
 * Widzą je MG, właściciel rzucającego i właściciel celu.
 */
export function podepnijWybuch(message, html) {
  const w = message.getFlag(SYSTEM_ID, "wybuch");
  if (!w?.cele?.length || !message.isContentVisible) return;
  const rzucajacy = fromUuidSync(w.aktor, { strict: false });
  const zrobione = message.getFlag(SYSTEM_ID, "wybuchZrobione") ?? [];
  const div = document.createElement("div");
  div.className = "eleora-nakladanie eleora-wybuch";
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  for (const c of w.cele) {
    const cel = fromUuidSync(c.aktor, { strict: false });
    if (!game.user.isGM && !rzucajacy?.isOwner && !cel?.isOwner) continue;
    for (const p of c.pozycje) {
      const k = kluczWybuchu(c.aktor, p.klucz);
      // Po zadaniu: napis, a prawy klik na nim cofa (czat/cofanie.mjs).
      if (zrobione.includes(k)) {
        przyciski.append(utworzNapis(message, napisWybuchu(p, c.nazwa), `wybuch:${k}`));
        continue;
      }
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = F(p.bezPancerza ? "EL.Obszar.Petarda.zadajBezPancerza" : "EL.Obszar.Petarda.zadaj", { ile: p.wartosc, nazwa: c.nazwa });
      const opis = [F("EL.Obszar.Petarda.opisTypu", { typ: L(TYPY_OBRAZEN[p.typ] ?? p.typ), nr: c.strefa }),
        p.penetracja ? F("EL.Obszar.Petarda.opisPenetracji", { ile: p.penetracja }) : "",
        p.bezPancerza ? L("EL.Obszar.Petarda.opisBezPancerza") : ""].filter(Boolean).join(" ");
      b.dataset.tooltip = opis;
      b.addEventListener("click", async ev => {
        ev.preventDefault();
        b.disabled = true;
        try {
          await wykonajUMG("zadajWybuch", { wiadomosc: message.id, cel: c.aktor, klucz: p.klucz });
        } catch (err) { console.error(err); ui.notifications.error(err.message); }
        // Wykonane tutaj i odrzucone (bez MG, cudzy cel): przycisk wraca. Po zadaniu karta i tak rysuje się od nowa.
        finally { if (game.user.isActiveGM || !game.users.activeGM) b.disabled = false; }
      });
      przyciski.append(b);
    }
  }
  if (!przyciski.children.length) return;
  div.append(przyciski);
  (html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html).append(div);
}

/* ---------- Mina (Saper) ---------- */

/**
 * Zostaw Minę (Saper, poziom 2): obszar Miny na polu żetonu postaci, bez czasu i bez kładzenia myszą. Ubywa jedna
 * sztuka Petardy (gdy postać je liczy). Akcji system nie zabiera: dobycie Petardy liczy gracz.
 * @param {Actor} aktor
 * @param {Item} receptura  Petarda
 * @param {{zrodlo?: string}} [o]
 */
export async function zostawMine(aktor, receptura, { zrodlo = "" } = {}) {
  const zeton = zetonAktora(aktor);
  if (!zeton) {
    ui.notifications.warn(L("EL.Obszar.Mina.brakZetonu"));
    return null;
  }
  const nakladanie = daneNakladania(aktor, receptura);
  const region = await polozObszar(aktor, { rodzaj: "mina", nazwa: F("EL.Obszar.Mina.nazwaMiny", { nazwa: receptura.name }), zrodlo: zrodlo || receptura.name,
    nakladanie: nakladanie ? [nakladanie] : [], przypnij: zeton.document, pytaj: false,
    dodatki: { wybuch: receptura.system.wybuch ?? null, receptura: receptura.uuid, naPolu: true } });
  if (!region) return null;
  const ilosc = receptura.system.ilosc ?? 0;
  if (ilosc > 0) await receptura.update({ "system.ilosc": ilosc - 1 });
  await aktor.zapiszZdarzenia([ZDARZENIE_PREPARATU]);
  return region;
}

/** Mina wybucha: karta wybuchu z premią Opóźnionego zapłonu i Mina znika z mapy. */
export async function wybuchMiny(region, { tytul = "" } = {}) {
  if (flagaRegionu(region)?.rodzaj !== "mina") return null;
  const karta = await kartaWybuchu(region, { mina: true, tytul });
  await usunObszar(region);
  return karta;
}

/** Okno wyboru Miny, gdy postać ma kilka na scenie. */
async function wybierzMine(miny, tytul) {
  const opcje = miny.map((r, i) => `<option value="${r.id}">${i + 1}. ${e(r.name)}</option>`).join("");
  return foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: tytul },
    content: `<div class="form-group"><label>${e(L("EL.Obszar.Mina.wybierz"))}</label><select name="mina">${opcje}</select></div>`,
    buttons: [{ action: "ok", label: L("EL.Obszar.Mina.odpal"), default: true, callback: (ev, przycisk) => przycisk.form?.elements.mina?.value ?? null }],
    rejectClose: false
  }));
}

/**
 * Boom! (Saper, Opóźniony zapłon): wybór Miny postaci na bieżącej scenie, koszt (śledzi, nie blokuje) i wybuch.
 * @param {Actor} aktor
 * @param {{nazwa: string}} z  pozycja listy reakcji
 * @param {"akcja"|"reakcja"|"darmowa"} koszt
 * @returns {Promise<ChatMessage|null>}  null: brak Miny albo zamknięte okno
 */
export async function boom(aktor, z, koszt = "reakcja", { szybki = false } = {}) {
  const miny = obszaryNaScenie({ rodzaj: "mina", aktor });
  if (!miny.length) {
    ui.notifications.warn(L("EL.Obszar.Mina.brak"));
    return null;
  }
  let region = miny[0];
  if (miny.length > 1 && !szybki) {
    const id = await wybierzMine(miny, z?.nazwa ?? L("EL.Obszar.Mina.nazwa"));
    if (!id) return null;
    region = miny.find(r => r.id === id) ?? region;
  }
  if (koszt === "akcja") await aktor.uzyjAkcji();
  else if (koszt === "reakcja") await aktor.uzyjReakcji();
  return wybuchMiny(region, { tytul: z?.nazwa ?? "" });
}

/* ---------- Haki obszarów i rejestracja ---------- */

/**
 * Petarda i Mina z karty rzutu: liczby wybuchu, receptura i znak rzutu preparatem (`rzut`: Akademia w Żagwi) z karty
 * trafiają do flagi obszaru.
 */
function przedPolozeniem(dane) {
  const o = obszarZKarty(dane);
  if (!o?.wybuch && !o?.receptura && !o?.rzut) return dane;
  return { ...dane, dodatki: { ...dane.dodatki, wybuch: o.wybuch ?? null, receptura: o.receptura ?? "", ...(o.rzut ? { rzut: true } : {}) } };
}

zarejestrujRodzajObszaru("petarda", { przedPolozeniem, poPolozeniu: region => kartaWybuchu(region) });
zarejestrujRodzajObszaru("mina", {
  przedPolozeniem,
  poPolozeniu: async (region, dane, aktor) => {
    // Mina na polu postaci: kształt wokół żetonu, ale bez przypięcia, żeby została, gdy postać odejdzie.
    if (dane?.dodatki?.naPolu && region.attachment?.token && region.isOwner) await region.update({ "attachment.token": null });
    await naCzat(`<p>${e(F("EL.Obszar.Mina.polozona", { aktor: aktor?.name ?? "", nazwa: region.name }))}</p>`, { aktor: aktor ?? null });
  }
});
for (const rodzaj of WYBUCH_AKADEMII) if (OBSZARY[rodzaj]) zarejestrujRodzajObszaru(rodzaj, { poPolozeniu: akademiaPoPolozeniu });
zarejestrujWKolejce("zadajWybuch", wykonajWybuch);
// Cofnięcie prawym klikiem (czat/cofanie.mjs): przycisk „Zadaj” wraca.
zarejestrujRodzajCofania("wybuch", (message, { dane }) =>
  message.setFlag(SYSTEM_ID, "wybuchZrobione", (message.getFlag(SYSTEM_ID, "wybuchZrobione") ?? []).filter(x => x !== dane.k)));
Hooks.on("renderChatMessageHTML", podepnijWybuch);
