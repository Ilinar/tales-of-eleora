/**
 * Zwierzęcy Towarzysze w Foundry: Komendy z listy akcji właściciela i Więź Empatyczna w czacie.
 * Czyste reguły są w rules/towarzysze.mjs.
 */
import { SYSTEM_ID, IKONY_PRZEDMIOTOW, KOMENDY } from "../config.mjs";
import { naCzat } from "../czat/wiadomosci.mjs";
import { wykonaj, zarejestruj } from "../czat/socket.mjs";
import {
  partnerzyWiezi, policzAtakKomendy, efektyOdWlascicieli, OBRAZENIA_WIEZI, OBRAZENIA_SMIERCI, TRUDNOSC_WOLI_SMIERCI
} from "../rules/towarzysze.mjs";
import { atakuj } from "./atak.mjs";
import { testAtrybutu } from "./testy.mjs";
import { kartaZdolnosci } from "./zdolnosci.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const e = s => foundry.utils.escapeHTML(String(s ?? ""));

/** Towarzysze postaci: aktorzy świata z listy `system.towarzysze` (usunięci aktorzy znikają z listy). */
export function towarzyszePostaci(aktor) {
  return (aktor?.system?.towarzysze ?? []).map(u => fromUuidSync(u, { strict: false })).filter(a => a instanceof Actor);
}

/**
 * Aktor, na którym coś się dzieje: żeton bestii na bieżącej scenie (żeton niepowiązany ma własne Zdrowie i stany),
 * a bez żetonu aktor świata.
 */
export function naScenie(aktor) {
  if (!aktor || aktor.isToken) return aktor;
  return aktor.getActiveTokens?.(false)?.find(t => t.scene === canvas?.scene)?.actor ?? aktor;
}

/** Wybór towarzysza, gdy jest kilku (Mistrz Stada). null: okno zamknięte. */
async function wybierzTowarzysza(towarzysze, nazwa) {
  if (towarzysze.length < 2) return towarzysze[0] ?? null;
  const opcje = towarzysze.map(t => `<option value="${t.uuid}">${e(t.name)}</option>`).join("");
  const uuid = await foundry.applications.api.DialogV2.wait({
    window: { title: nazwa },
    content: `<label>${L("EL.Towarzysz.ktory")} <select name="towarzysz">${opcje}</select></label>`,
    buttons: [{ action: "ok", label: L("EL.Zdolnosc.uzyj"), default: true, callback: (ev, b) => b.form.elements.towarzysz.value }],
    rejectClose: false
  });
  return towarzysze.find(t => t.uuid === uuid) ?? null;
}

/** Chwila walki do liczenia ataków z Komendy: „walka:runda:tura”, poza walką pusta. */
function chwilaWalki() {
  const c = game.combat;
  return c?.started ? `${c.id}:${c.round}:${c.turn}` : "";
}

/** Koszt Komendy po stronie właściciela (śledzi, nie blokuje). */
async function zaplac(aktor, rodzaj) {
  if (rodzaj === "akcja") await aktor.uzyjAkcji();
  else if (rodzaj === "reakcja") await aktor.uzyjReakcji();
}

/**
 * Komenda z listy akcji właściciela (efekt „komenda”, config.KOMENDY). Atak otwiera okno ataku towarzysza z jego
 * żetonu, „obrona” nakłada na towarzysza efekt czasowy, reszta (Ruszaj, Szybkie Komendy) tylko karta w czacie.
 * Właściciel płaci koszt Komendy; atak towarzysza nie zużywa jego Akcji.
 * @param {Actor} aktor  właściciel
 * @param {object} z     pozycja z listy (rules/zdolnosci.mjs, `komenda`: cel efektu)
 */
export async function uzyjKomendy(aktor, z, { szybki = false } = {}) {
  const towarzysze = towarzyszePostaci(aktor);
  if (!towarzysze.length) return ui.notifications.warn(L("EL.Towarzysz.brak"));
  const swiat = await wybierzTowarzysza(towarzysze, z.nazwa);
  if (!swiat) return null;
  const towarzysz = naScenie(swiat);
  const def = KOMENDY[z.komenda] ?? {};
  const rodzaj = z.koszt?.rodzaj ?? "akcja";
  const dopisek = F("EL.Towarzysz.komendaDla", { nazwa: towarzysz.name });

  if (def.atak) {
    if (!towarzysz.isOwner) return ui.notifications.warn(F("EL.Towarzysz.bezWlasnosci", { nazwa: towarzysz.name }));
    // Atakuj: jeden atak towarzysza z tej Komendy na turę (śledzi, nie blokuje).
    if (def.limit) {
      const { ile, zapis } = policzAtakKomendy(towarzysz.getFlag(SYSTEM_ID, "atakiKomend"), chwilaWalki(), z.nazwa);
      if (ile > 1) ui.notifications.warn(F("EL.Towarzysz.drugiAtak", { nazwa: towarzysz.name, komenda: z.nazwa }));
      if (zapis) await towarzysz.setFlag(SYSTEM_ID, "atakiKomend", zapis);
    }
    const wynik = await atakuj(towarzysz, null, {
      szybki, koszt: "darmowa", okazyjny: !!def.okazyjny,
      zdolnosc: { nazwa: z.nazwa, opis: z.opis, nakladanie: null, skrypt: "", itemId: "" }
    });
    if (wynik) await zaplac(aktor, rodzaj);
    return wynik;
  }

  if (z.komenda === "obrona") {
    if (!towarzysz.isOwner) return ui.notifications.warn(F("EL.Towarzysz.bezWlasnosci", { nazwa: towarzysz.name }));
    // Broń się: Obrona + Intuicja towarzysza do początku następnej tury właściciela. Drugi raz zastępuje pierwszy.
    const klucz = `komenda:${aktor.uuid}:obrona`;
    const stare = towarzysz.items.filter(i => i.type === "efekt" && i.system.klucz === klucz).map(i => i.id);
    if (stare.length) await towarzysz.deleteEmbeddedDocuments("Item", stare);
    await towarzysz.createEmbeddedDocuments("Item", [{
      name: z.nazwa, type: "efekt", img: IKONY_PRZEDMIOTOW.efekt,
      system: {
        // Efekty właściciela z `towarzysz: bronSie` dochodzą do tego samego efektu (Napięcie Tresera: +2 Pancerza).
        efekty: [{ rodzaj: "statystyka", cel: "obrona", wartosc: 1, naPoziom: "intuicja" },
          ...efektyOdWlascicieli([aktor], "bronSie").map(({ zrodlo, ...e }) => e)], stany: [], tury: 1, swiezy: false,
        zrodlo: `${aktor.name}: ${z.nazwa}`, klucz, aktywna: true, koniec: "nastepnaTuraUzywajacego", uzywajacy: aktor.uuid
      }
    }]);
    await zaplac(aktor, rodzaj);
    return kartaZdolnosci(aktor, z, rodzaj, { dopisek: `${dopisek} ${F("EL.Towarzysz.obronaNalozona", { nazwa: towarzysz.name })}` });
  }

  await zaplac(aktor, rodzaj);
  const przeczucie = z.komenda === "przeczucie" ? ` ${F("EL.Towarzysz.przeczucieWskazowka", { nazwa: towarzysz.name })}` : "";
  return kartaZdolnosci(aktor, z, rodzaj, { dopisek: `${dopisek}${przeczucie}` });
}

/* ---------- Więź Empatyczna ---------- */

/** Prośba (socket): obrażenia z więzi albo ze śmierci drugiej strony. Cel: żeton na scenie, gdy jest. */
async function obrazeniaWiezi({ wiadomosc, uuid, klucz }) {
  const message = game.messages.get(wiadomosc);
  const dane = message?.getFlag(SYSTEM_ID, "wiez");
  const partner = dane?.partnerzy?.find(p => p.uuid === uuid);
  if (!partner || (message.getFlag(SYSTEM_ID, "wiezZrobione") ?? []).includes(klucz)) return;
  const cel = naScenie(await fromUuid(uuid));
  if (!cel?.zadajObrazenia) return;
  const smierc = dane.smierc;
  const ile = smierc ? OBRAZENIA_SMIERCI : OBRAZENIA_WIEZI;
  // Więź: Ogłuszające (licznik Obuchowych). Śmierć: Fizyczne (pytanie do autora, docs/PYTANIA-DO-AUTORA.md).
  const typ = smierc ? "fizyczne" : "obuchowe";
  await cel.zadajObrazenia([{ typ, typDocelowy: typ, wynik: ile }], { zrodlo: L("EL.Towarzysz.wiez"), wiez: false });
  await message.setFlag(SYSTEM_ID, "wiezZrobione", [...(message.getFlag(SYSTEM_ID, "wiezZrobione") ?? []), klucz]);
}

export function zarejestrujTowarzyszy() {
  zarejestruj("wiez", obrazeniaWiezi);
}

/**
 * Wiadomość o obrażeniach albo śmierci jednej strony więzi: przyciski dla drugiej strony (widzi je MG i właściciel
 * drugiej strony). System sam nic nie zadaje: decyduje gracz albo MG.
 */
export function podepnijWiez(message, html) {
  const dane = message.getFlag(SYSTEM_ID, "wiez");
  if (!dane?.partnerzy?.length) return;
  const zrobione = message.getFlag(SYSTEM_ID, "wiezZrobione") ?? [];
  const div = document.createElement("div");
  div.className = "eleora-nakladanie";
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  const dodaj = (tekst, klucz, akcja) => {
    const b = document.createElement("button");
    b.type = "button";
    const gotowe = klucz && zrobione.includes(klucz);
    b.textContent = `${tekst}${gotowe ? " ✓" : ""}`;
    b.disabled = !!gotowe;
    b.addEventListener("click", async ev => {
      ev.preventDefault();
      b.disabled = true;
      try { await akcja(); } finally { if (!klucz) b.disabled = false; }
    });
    przyciski.append(b);
  };
  for (const p of dane.partnerzy) {
    const partner = fromUuidSync(p.uuid, { strict: false });
    if (!game.user.isGM && !partner?.isOwner) continue;
    const zadaj = klucz => wykonaj("wiez", { wiadomosc: message.id, uuid: p.uuid, klucz }, message.isOwner && !!partner?.isOwner);
    if (dane.smierc) {
      dodaj(F("EL.Towarzysz.przyciskSmierci", { ile: OBRAZENIA_SMIERCI, nazwa: p.nazwa }), `${p.uuid}:smierc`, () => zadaj(`${p.uuid}:smierc`));
      if (partner?.isOwner) dodaj(F("EL.Towarzysz.przyciskWoli", { trudnosc: TRUDNOSC_WOLI_SMIERCI, nazwa: p.nazwa }), null,
        () => testAtrybutu(naScenie(partner), "wola", { domyslnaTrudnosc: TRUDNOSC_WOLI_SMIERCI, podtytul: L("EL.Towarzysz.wiez") }));
    } else {
      dodaj(F("EL.Towarzysz.przyciskWiezi", { ile: OBRAZENIA_WIEZI, nazwa: p.nazwa }), `${p.uuid}:wiez`, () => zadaj(`${p.uuid}:wiez`));
    }
  }
  if (!przyciski.children.length) return;
  div.append(przyciski);
  (html.querySelector(".eleora-info") ?? html.querySelector(".message-content") ?? html).append(div);
}

/**
 * Śmierć jednej strony więzi (stan „martwy”: tabela ran, umieranie bez tabeli, HUD): wiadomość z przyciskami dla
 * drugiej strony. Pisze ją użytkownik, który oznaczył śmierć.
 */
export async function smiercWiezi(efekt, opcje, userId) {
  if (userId !== game.user.id || !efekt.statuses?.has("martwy")) return;
  const aktor = efekt.parent;
  if (!(aktor instanceof Actor)) return;
  const partnerzy = partnerzyWiezi(aktor, game.actors);
  if (!partnerzy.length) return;
  await naCzat(`<p>${e(F("EL.Towarzysz.smierc", { nazwa: aktor.name }))}</p><p><em>${e(F("EL.Towarzysz.smiercWskazowka", { ile: OBRAZENIA_SMIERCI, trudnosc: TRUDNOSC_WOLI_SMIERCI }))}</em></p>`,
    { aktor, flagi: { wiez: { od: aktor.uuid, partnerzy, smierc: true } } });
}
