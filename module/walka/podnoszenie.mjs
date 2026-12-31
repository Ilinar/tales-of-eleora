/**
 * Rzucona broń: zapis po rzucie, stan z karty ataku i „Podnieś”. Reguły są w rules/rzucona.mjs, a oddanie broni bez
 * kosztu („Zwróć”) w postac/ekwipunek.mjs.
 *
 * Stan broni (utkwiła, leży) zależy od karty ataku, a tę zmienia obrona, Kość Heroizmu, wynik ręczny, nowy cel i przekierowanie.
 * Wszystkie zapisują kartę na wiadomości, więc wystarczy jeden hook updateChatMessage. Działa w nim ten, kto zapisał kartę.
 */
import { SYSTEM_ID } from "../config.mjs";
import { stanRzuconej, kartyRzutu, rzuconaZKarty, kluczNapisu, skadBron } from "../rules/rzucona.mjs";
import { zmianaReki } from "../rules/miejsca.mjs";
import { parsujKoszt } from "../rules/zdolnosci.mjs";
import { kartaZWiadomosci, wynikCelu } from "../czat/karty.mjs";
import { wykonaj, zarejestruj, autorWiarygodny } from "../czat/socket.mjs";
import { pozycjaDobycia } from "../postac/ekwipunek.mjs";
import { uzyjZdolnosci } from "./zdolnosci.mjs";
import { sasiadujaZetony } from "./polozenie.mjs";

const F = (k, d) => game.i18n.format(k, d);

/** Napis, gdzie jest rzucona broń: „broń utkwiła w: Wilk”, „leży na ziemi”. */
export const opisRzuconej = item => F(`EL.Rzucona.${kluczNapisu(item.system.rzut)}`, { cel: item.system.rzut?.nazwa ?? "" });

/* ---------- Po rzucie ---------- */

/** Cele z karty ataku w kształcie dla rules/rzucona.mjs → stanRzuconej. */
const celeKarty = karta => (karta?.atak?.cele ?? []).map(c => {
  const wynik = wynikCelu(karta, c);
  return { aktor: c.aktor, token: c.token, nazwa: c.nazwa, linia: c.linia, trafienie: wynik ? !!wynik.trafienie : null };
});

/**
 * Zmiana danych broni zaraz po rzucie. Nacięcie ma osobną kartę na każdy cel, a broń jest jedna, więc pamięta wszystkie
 * karty: liczy się pierwszy trafiony z nich.
 * @param {{message?: ChatMessage, karta?: object}[]} wyniki  wyniki rzutów tego ataku (testy.mjs → przeprowadzTest)
 */
export function zmianaPoRzucie(wyniki) {
  const [karta = "", ...dalsze] = wyniki.map(w => w.message?.id).filter(Boolean);
  const cele = wyniki.flatMap(w => celeKarty(w.message ? kartaZWiadomosci(w.message) : w.karta));
  return { "system.miejsce": "rzucona", "system.zalozona": false, "system.rzut": { karta, dalsze, ...stanRzuconej(cele) } };
}

/** Zapisy stanu idą po kolei: późniejsza zmiana karty nie przegra z wcześniejszą. */
let kolejka = Promise.resolve();

/** Policz stan broni z aktualnych kart jej rzutu i zapisz, gdy się zmienił. */
export function odswiezRzucona(item, karta) {
  const praca = kolejka.then(async () => {
    if (!item?.parent?.items?.has(item.id) || !rzuconaZKarty(item.system, karta)) return;
    const karty = kartyRzutu(item.system).map(id => game.messages.get(id)).filter(Boolean);
    if (!karty.length) return;
    const stan = stanRzuconej(karty.flatMap(m => celeKarty(kartaZWiadomosci(m))));
    if (Object.entries(stan).some(([k, v]) => item.system.rzut[k] !== v)) await item.update({ "system.rzut": stan });
  });
  kolejka = praca.catch(() => {});
  return praca;
}

const bronZKarty = karta => karta?.aktor && karta.atak?.rzutBronia && karta.atak.itemId
  ? fromUuidSync(karta.aktor, { strict: false })?.items?.get(karta.atak.itemId) ?? null : null;

/** Prośba po zmianie karty: u właściciela atakującego albo u MG. Z prośby pochodzi tylko id karty, wynik liczy wykonujący. */
async function zapiszStan({ wiadomosc }) {
  const message = game.messages.get(wiadomosc);
  const karta = message && kartaZWiadomosci(message);
  const item = bronZKarty(karta);
  if (item && autorWiarygodny(message, karta.aktor)) await odswiezRzucona(item, wiadomosc);
}

export function zarejestrujPodnoszenie() {
  zarejestruj("rzuconaBron", zapiszStan);
  Hooks.on("updateChatMessage", (message, zmiany, opcje, userId) => {
    if (userId !== game.user.id || !foundry.utils.hasProperty(zmiany, `flags.${SYSTEM_ID}.karta`)) return;
    const item = bronZKarty(message.getFlag(SYSTEM_ID, "karta"));
    if (!item || !rzuconaZKarty(item.system, message.id)) return;
    wykonaj("rzuconaBron", { wiadomosc: message.id }, item.isOwner).catch(err => console.error(`${SYSTEM_ID} | stan rzuconej broni`, err));
  });
}

/* ---------- Podnoszenie ---------- */

/**
 * Rzucone rzeczy, które właśnie trafiają do ręki (woła zdarzenia-akcji.mjs → dobycie, przed zapisem). Ostrzega, gdy
 * przeciwnik z wbitą bronią według mapy nie stoi obok; bez mapy i bez jego żetonu nie ostrzega.
 * @param {Item[]} rzeczy
 * @returns {string}  opis na kartę Dobycia: „Bogna podnosi z ziemi: Nóż.”
 */
export function opisPodniesienia(aktor, rzeczy) {
  const skad = rzeczy.map(skadBron);
  for (const s of skad) {
    if (s.wyrwana && sasiadujaZetony(aktor, s.token) === false) ui.notifications.warn(F("EL.Rzucona.nieObok", { cel: s.nazwa, bron: s.bron }));
  }
  const zZiemi = skad.filter(s => !s.wyrwana).map(s => s.bron).join(", ");
  return [zZiemi && F("EL.Rzucona.podnosi", { nazwa: aktor.name, bron: zZiemi }),
    ...skad.filter(s => s.wyrwana).map(s => F("EL.Rzucona.wyrywa", { nazwa: aktor.name, bron: s.bron, cel: s.nazwa }))].filter(Boolean).join(" ");
}

/**
 * „Podnieś”: rzucona broń trafia do ręki i do uzbrojenia. Idzie przez akcję Dobycia (zdarzenia-akcji.mjs → dobycie), więc
 * liczy się jak każde Dobycie. Z Podwójnym Dobyciem otwiera się jego okno, w którym można zaznaczyć drugą rzecz.
 * @param {Actor} aktor
 * @param {Item} item
 * @param {{koszt?: "reakcja"|"darmowa"|"brak"}} [o]  „darmowa”: Dobycie bez Reakcji (z cechy); „brak” (Shift): sama
 *   poprawka pomyłki, bez Reakcji, karty na czacie i zapisu Dobycia
 * @returns {Promise<(ReturnType<typeof skadBron> & {wiadomosc: ChatMessage|null})|null>}  skąd broń przyszła i karta
 *   Dobycia; null, gdy broń nie została podniesiona
 */
export async function podnies(aktor, item, { koszt = "reakcja" } = {}) {
  if (item.system.miejsce !== "rzucona") return null;
  const skad = skadBron(item);
  let wiadomosc = null;
  if (koszt === "brak") {
    const { _id, ...zmiana } = zmianaReki(item, true, "rzucone");
    await item.update(zmiana);
  } else {
    const z = pozycjaDobycia();
    wiadomosc = await uzyjZdolnosci(aktor, koszt === "darmowa" ? { ...z, koszt: parsujKoszt("darmowa reakcja Dobycia") } : z, { rzecz: item.id }) ?? null;
  }
  return item.system.miejsce === "rzucona" ? null : { ...skad, wiadomosc };
}
