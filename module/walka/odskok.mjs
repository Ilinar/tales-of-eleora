/**
 * Przycisk „Odskok” na kartach ataków obszarowych: Rozładowanie Gniewu, czary z obszarem i obrażeniami, wybuch Petardy
 * i Miny, Zionięcie, Trujący Rzyg, Język Płomieni, rzut Pyłem i Oliwą, Garłacz i Wzbicie. Widzą go MG i właściciel
 * postaci. Klik to zwykły rzut Odskoku (Reakcja), a karta pokazuje, o ile metrów postać może się ruszyć. Żetonu system
 * nie przesuwa i nie zdejmuje postaci z karty (śledzi, nie blokuje). Zasady: rules/odskok.mjs.
 */
import { SYSTEM_ID } from "../config.mjs";
import { atakObszarowy, postacieOdskoku, metryOdskoku } from "../rules/odskok.mjs";
import { ocenKarte } from "../czat/karty.mjs";
import { wykonajUMG, zarejestrujWKolejce, uprawniony, wiadomoscDoZapisu } from "../czat/socket.mjs";
import { obszaryKarty, zetonyWObszarze } from "./obszary.mjs";
import { testStatystyki } from "./testy.mjs";
import { uwagaOdskoku } from "./zdolnosci.mjs";

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);

/** Flaga wiadomości: wyniki Odskoku z tej karty, `[{aktor, nazwa, metry, ukryty?}]`. */
const FLAGA = "odskoki";

/** Atak obszarowy z wiadomości (rules/odskok.mjs → atakObszarowy) albo null. */
function atakZWiadomosci(message) {
  const flaga = k => message.getFlag(SYSTEM_ID, k) ?? null;
  const karta = flaga("karta");
  const nakladanie = [karta?.nakladanie ?? flaga("nakladanie")].flat().filter(Boolean);
  return atakObszarowy({ odskok: flaga("odskok"), atak: karta?.atak ?? null, obszar: karta?.obszar ?? flaga("obszar"), nakladanie,
    udany: !karta || !!karta.atak || nakladanie.some(d => d.mimoPorazki) || ocenKarte(karta).zdany });
}

/** Postacie z przyciskiem albo wynikiem Odskoku na tej karcie. */
function postacie(message) {
  const atak = atakZWiadomosci(message);
  if (!atak) return [];
  const wObszarze = obszaryKarty(message.id).flatMap(r => zetonyWObszarze(r)).filter(t => t.actor)
    .map(t => ({ aktor: t.actor.uuid, nazwa: t.name }));
  return postacieOdskoku(atak, wObszarze, message.getFlag(SYSTEM_ID, FLAGA) ?? []);
}

/** Zapis wyniku na karcie (u aktywnego MG, przez kolejkę zastosowań). Pierwszy wynik postaci zostaje. */
async function zapiszOdskok({ wiadomosc, cel, metry, ukryty }, nadawca) {
  const message = game.messages.get(wiadomosc);
  if (!message || !uprawniony(nadawca, cel) || !atakZWiadomosci(message)) return;
  const zapisane = message.getFlag(SYSTEM_ID, FLAGA) ?? [];
  if (zapisane.some(o => o.aktor === cel) || !wiadomoscDoZapisu(message)) return;
  // Żeton mógł wyjść z obszaru, zanim padł rzut: postaci nie ma już na liście, ale jej wynik i tak się zapisuje.
  const aktor = fromUuidSync(cel, { strict: false });
  const nazwa = postacie(message).find(c => c.aktor === cel)?.nazwa ?? aktor?.token?.name ?? aktor?.name;
  if (!nazwa) return;
  await message.setFlag(SYSTEM_ID, FLAGA, [...zapisane, { aktor: cel, nazwa, metry: metryOdskoku(metry), ...(ukryty ? { ukryty: true } : {}) }]);
}

/** Odskoki w toku na tym komputerze („wiadomość|postać”): jedno okno naraz i bez drugiego rzutu przed zapisem wyniku. */
const wToku = new Set();

/** Rzut Odskoku postaci z karty. Bez testu spornego: wskazane cele klikającego nie mają z nim związku. */
async function odskocz(message, uuid, szybki) {
  const klucz = `${message.id}|${uuid}`;
  if (wToku.has(klucz)) return;
  wToku.add(klucz);
  try {
    const aktor = await fromUuid(uuid);
    if (!aktor) return;
    const wynik = await testStatystyki(aktor, "odskok", { szybki, spor: false, ulgi: [{ cel: "akcja", nazwa: "Odskok" }], uwaga: uwagaOdskoku(aktor) });
    if (!wynik) return;
    // Rzut widoczny tylko dla MG albo żeton ukryty: wynik na karcie też widzą tylko MG i właściciel postaci.
    const zetony = aktor.getActiveTokens(false, true);
    const ukryty = !!(wynik.message?.blind || wynik.message?.whisper?.length) || (zetony.length > 0 && zetony.every(t => t.hidden));
    await wykonajUMG("zapiszOdskok", { wiadomosc: message.id, cel: uuid, metry: wynik.ocena?.sukcesy ?? 0, ukryty });
    // U gracza zapis robi MG: chwila, zanim karta z wynikiem wróci.
    if (!game.user.isActiveGM) await new Promise(r => setTimeout(r, 2000));
  } finally { wToku.delete(klucz); }
}

/** Hook renderChatMessageHTML: przyciski „Odskok: …” i wyniki pod kartą ataku obszarowego. */
export function podepnijOdskok(message, html) {
  if (!message.isContentVisible) return;
  const ukryte = new Set((message.getFlag(SYSTEM_ID, FLAGA) ?? []).filter(o => o.ukryty).map(o => o.aktor));
  const przyciski = document.createElement("div");
  przyciski.className = "przyciski";
  for (const c of postacie(message)) {
    const moja = game.user.isGM || !!fromUuidSync(c.aktor, { strict: false })?.isOwner;
    if (c.metry !== null) {
      if (ukryte.has(c.aktor) && !moja) continue;
      const napis = document.createElement("span");
      napis.className = "zastosowano";
      napis.textContent = F(c.metry > 0 ? "EL.Odskok.wynik" : "EL.Odskok.nieudany", { nazwa: c.nazwa, metry: c.metry });
      przyciski.append(napis);
      continue;
    }
    if (!moja) continue;
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = F("EL.Odskok.przycisk", { nazwa: c.nazwa });
    b.dataset.tooltip = "EL.Odskok.przyciskOpis";
    b.addEventListener("click", async ev => {
      ev.preventDefault();
      b.disabled = true;
      try { await odskocz(message, c.aktor, ev.shiftKey); }
      catch (err) { console.error(err); ui.notifications.error(err.message); }
      finally { b.disabled = false; }
    });
    przyciski.append(b);
  }
  if (!przyciski.children.length) return;
  const div = document.createElement("div");
  div.className = "eleora-nakladanie eleora-odskok";
  const opis = document.createElement("p");
  const nazwa = document.createElement("strong");
  nazwa.textContent = L("EL.Odskok.nazwa");
  opis.append(nazwa, `: ${L("EL.Odskok.zObszaru")}`);
  div.append(opis, przyciski);
  (html.querySelector(".message-content") ?? html).append(div);
}

export function zarejestrujOdskok() {
  zarejestrujWKolejce("zapiszOdskok", zapiszOdskok);
}
