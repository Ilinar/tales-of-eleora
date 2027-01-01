/**
 * Kołczan w ataku bronią dystansową: strzał zabiera jeden pocisk z pierwszego noszonego Kołczanu (rules/miejsca.mjs),
 * a bez pocisków okno ataku ostrzega. Broń z własną liczbą w polu „Amunicja” zużywa ją, tak jak dotąd. Bestia i broń
 * miotana Kołczanu nie potrzebują.
 *
 * Karta ataku pisze, ile pocisków zostało. Prawy klik na tym napisie oddaje pocisk (czat/cofanie.mjs).
 */
import { mozliwyRzut } from "../rules/bron.mjs";
import { kolczanDoStrzalu, pociski, pojemnoscKolczanu } from "../rules/miejsca.mjs";
import { zapiszZastosowanie, zarejestrujRodzajCofania, znacznikZastosowania } from "../czat/cofanie.mjs";
import { kartaZWiadomosci, wKolejceKart, zapiszKarte } from "../czat/karty.mjs";

const KLUCZ = "pocisk";

/** Czy atak tą bronią bierze pocisk z Kołczanu: `strzal`, a gdy jest skąd wziąć, `kolczan`. */
export function kolczanAtaku(aktor, item) {
  const s = item?.system;
  const strzal = !!s && aktor.type !== "bestia" && !s.bezBroni && !s.naturalna && !(s.amunicja > 0) && !mozliwyRzut(s)
    && (s.kategoria === "dystansowa" || (s.rodzaje ?? []).includes("dystansowa"));
  return { strzal, kolczan: strzal ? kolczanDoStrzalu(aktor.items) : null };
}

/** Dane na kartę ataku: nazwa Kołczanu i ile pocisków zostanie po tym strzale. */
export const pociskNaKarte = kolczan => kolczan ? { nazwa: kolczan.name, zostalo: pociski(kolczan) - 1, miesci: pojemnoscKolczanu(kolczan) } : null;

/** Zapis strzału: komu i do którego Kołczanu oddać pocisk. */
const strzalZKolczanu = (aktor, kolczan) => ({ klucz: KLUCZ, rodzaj: KLUCZ, kto: game.user.id, aktor,
  opis: game.i18n.localize("EL.Kolczan.strzal"), dane: { kolczan: kolczan.id } });

/** Znacznik strzału, z którym od razu powstaje karta ataku. */
export const znacznikPocisku = (aktor, kolczan) => znacznikZastosowania(strzalZKolczanu(aktor, kolczan));

/** Po ataku: pocisk znika z Kołczanu, a karta pamięta, komu i do którego Kołczanu go oddać. */
export async function zabierzPocisk(aktor, kolczan, message) {
  // Kołczan mógł zniknąć z karty, gdy okno ataku było otwarte.
  if (!aktor.items.has(kolczan.id)) return;
  await kolczan.update({ "system.pociski": Math.max(0, pociski(kolczan) - 1) });
  if (message) await zapiszZastosowanie(message, { ...strzalZKolczanu(aktor, kolczan), naKarcie: true });
}

export function zarejestrujKolczan() {
  zarejestrujRodzajCofania(KLUCZ, async (message, { dane }, aktor) => {
    const kolczan = aktor?.items?.get(dane?.kolczan);
    if (!kolczan) return game.i18n.localize("EL.Kolczan.brakKolczanu");
    await kolczan.update({ "system.pociski": Math.min(pojemnoscKolczanu(kolczan), pociski(kolczan) + 1) });
    await wKolejceKart(async () => {
      const karta = kartaZWiadomosci(message);
      if (!karta?.atak?.pocisk || !message.isOwner) return;
      karta.atak.pocisk.oddany = true;
      await zapiszKarte(message, karta);
    });
    return game.i18n.format("EL.Kolczan.oddany", { nazwa: kolczan.name, ile: pociski(kolczan) });
  });
}
