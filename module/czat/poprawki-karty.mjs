/**
 * Poprawki gotowej karty z menu prawego przycisku (czat/menu-sporu.mjs): wynik wpisany ręcznie i podmiana celu ataku albo
 * testu spornego. Może to zrobić MG i właściciel postaci, która rzucała.
 */
import { SYSTEM_ID } from "../config.mjs";
import { mozliwePodmiany, podmienCel } from "../rules/podmiana-celu.mjs";
import { rzucPula } from "../walka/rzut.mjs";
import { nowyCelAtaku } from "../walka/atak.mjs";
import { oknoDialogu } from "../wyglad.mjs";
import { kartaZWiadomosci, ocenKarte, wKolejceKart, zapiszKarte, zmienWynik } from "./karty.mjs";
import { uprawniony, wykonaj, zarejestruj } from "./socket.mjs";

/** Najwięcej kości, które można wpisać w oknie. */
const MAKS_KOSCI = 60;

const L = k => game.i18n.localize(k);
const F = (k, d) => game.i18n.format(k, d);
const esc = t => foundry.utils.escapeHTML(String(t ?? ""));

/** Liczba z pola okna: całkowita od 0 do `maks`; null, gdy pole jest puste. */
function liczbaZPola(pole, maks) {
  const tekst = String(pole?.value ?? "").trim();
  if (!tekst || Number.isNaN(Number(tekst))) return null;
  return Math.min(maks, Math.max(0, Math.floor(Number(tekst))));
}

/**
 * Okno „Zmień wynik ręcznie”: liczba kości i liczba sukcesów. Więcej kości: system rzuca brakujące; mniej: znikają
 * ostatnie. Puste pole sukcesów: sukcesy liczą się z kości.
 */
export async function zmienWynikRecznie(message) {
  const karta = kartaZWiadomosci(message);
  if (!karta) return;
  if (!message.isOwner && !game.users.activeGM) return ui.notifications.warn(L("EL.Uwaga.brakMG"));
  const { sukcesy } = ocenKarte(karta);
  const kosci = karta.wyniki.length;
  const wybor = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: L("EL.Recznie.tytul") }, rejectClose: false,
    content: `<p>${esc(F("EL.Recznie.teraz", { nazwa: karta.tytul, kosci, sukcesy }))}</p>
      <div class="form-group"><label for="eleora-recznie-kosci">${esc(L("EL.Recznie.kosci"))}</label><input type="number" id="eleora-recznie-kosci" name="kosci" value="${kosci}" min="0" max="${MAKS_KOSCI}" step="1"></div>
      <div class="form-group"><label for="eleora-recznie-sukcesy">${esc(L("EL.Recznie.sukcesy"))}</label><input type="number" id="eleora-recznie-sukcesy" name="sukcesy" value="" min="0" max="999" step="1" placeholder="${esc(L("EL.Recznie.zKosci"))}" autofocus></div>
      <p class="wskazowka">${esc(L("EL.Recznie.opis"))}</p>`,
    buttons: [{ action: "ok", label: L("EL.Recznie.zmien"), default: true, callback: (ev, b) => ({
      kosci: liczbaZPola(b.form?.elements.kosci, MAKS_KOSCI) ?? kosci, sukcesy: liczbaZPola(b.form?.elements.sukcesy, 999) }) }]
  }));
  if (!wybor || typeof wybor !== "object") return;
  const { wyniki: nowe } = await rzucPula(wybor.kosci - kosci, karta.prog ?? 4);
  await zmienWynik(message, { typ: "recznie", kosci: wybor.kosci, nowe, sukcesy: wybor.sukcesy });
}

/** Który cel karty podmienić: jedyny możliwy albo wybrany w oknie; null po zamknięciu okna. */
async function ktoryCel(karta, numery) {
  if (numery.length === 1) return numery[0];
  const cele = (karta.atak ?? karta.spor).cele;
  const nr = await foundry.applications.api.DialogV2.wait(oknoDialogu({
    window: { title: L("EL.ZmianaCelu.tytul") }, rejectClose: false,
    content: `<p>${esc(L("EL.ZmianaCelu.ktory"))}</p><select name="nr">${numery.map(i => `<option value="${i}">${esc(cele[i].nazwa)}</option>`).join("")}</select>`,
    buttons: [{ action: "ok", label: L("EL.ZmianaCelu.zmien"), default: true, callback: (ev, b) => Number(b.form?.elements.nr?.value) }]
  }));
  return Number.isInteger(nr) ? nr : null;
}

/** Podmień cel karty na żeton wskazany klawiszem T. Rzut zostaje ten sam, a nowy cel broni się od początku. */
export async function zmienCelNaWskazany(message) {
  const karta = kartaZWiadomosci(message);
  const dane = karta?.atak ?? karta?.spor;
  if (!dane) return;
  const wskazane = [...game.user.targets].filter(t => t.actor && t.actor.uuid !== karta.aktor && !dane.cele.some(c => c.aktor === t.actor.uuid));
  if (wskazane.length !== 1) return ui.notifications.warn(L("EL.ZmianaCelu.wskazJeden"));
  const numery = mozliwePodmiany(karta, message.getFlag(SYSTEM_ID, "nalozono"));
  if (!numery.length) return ui.notifications.warn(L("EL.ZmianaCelu.zastosowano"));
  const i = await ktoryCel(karta, numery);
  if (i === null) return;
  const zeton = wskazane[0];
  const stary = dane.cele[i];
  const aktor = await fromUuid(karta.aktor);
  const nowy = karta.atak ? nowyCelAtaku(aktor, karta.atak, stary, zeton)
    : { token: zeton.document.uuid, aktor: zeton.actor.uuid, nazwa: zeton.name, img: zeton.document.texture.src, odpowiedz: null };
  // Karta obrony starego celu też się zmienia (przestaje być odpowiedzią na ten rzut).
  const obrona = game.messages.get((stary.obrona ?? stary.odpowiedz)?.wiadomosc);
  const lokalnie = message.isOwner && (!obrona || obrona.isOwner);
  await wykonaj("zmienCel", { wiadomosc: message.id, cel: i, staryAktor: stary.aktor, nowy }, lokalnie);
}

/** Zapis podmiany: u właściciela obu wiadomości albo u MG. `staryAktor`: chroni przed podmianą już podmienionego celu. */
async function zapiszPodmiane({ wiadomosc, cel, staryAktor, nowy }, nadawca) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  const stary = (karta?.atak ?? karta?.spor)?.cele[cel];
  if (!stary || stary.aktor !== staryAktor || !nowy?.aktor || !uprawniony(nadawca, karta.aktor)) return;
  const wynik = stary.obrona ?? stary.odpowiedz;
  if (!podmienCel(karta, cel, nowy, message.getFlag(SYSTEM_ID, "nalozono"))) return;
  await zapiszKarte(message, karta);
  // Stan cofnięty staremu celowi nie blokuje samoczynnego nałożenia nowemu.
  const cofniete = message.getFlag(SYSTEM_ID, "cofnieteSamo");
  if (cofniete?.some(k => k.startsWith(`bron|${cel}|`))) await message.setFlag(SYSTEM_ID, "cofnieteSamo", cofniete.filter(k => !k.startsWith(`bron|${cel}|`)));
  // Kość Heroizmu wydana na starą obronę nie poprawia obrony nowego celu.
  const obrona = game.messages.get(wynik?.wiadomosc);
  const kartaObrony = obrona && kartaZWiadomosci(obrona);
  if (kartaObrony?.odpowiedz?.wiadomosc === message.id) await zapiszKarte(obrona, { ...kartaObrony, odpowiedz: null });
}

export function zarejestrujPoprawkiKart() {
  zarejestruj("zmienCel", (dane, nadawca) => wKolejceKart(() => zapiszPodmiane(dane, nadawca)));
}
