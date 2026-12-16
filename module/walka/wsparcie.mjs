/**
 * Wspieranie (podręcznik, „Wspieranie”): każdy sukces wspierającego daje testującemu 1 dodatkową kość, a krytyczna
 * porażka wspierającego oznacza porażkę całego testu. Zwykle pomaga najwyżej jedna osoba (limit w ustawieniach).
 *
 * W Foundry kolejność jest odwrotna niż w zasadach (decyzja użytkownika 2026-12-16): testujący rzuca, potem pomocnik
 * klika „Wesprzyj” na jego karcie i rzuca tą samą umiejętnością, a dodatkowe kości dorzuca się do karty testu.
 * Rachunek wychodzi ten sam.
 */
import { kartaZWiadomosci, zmienKarte, moznaWesprzec } from "../czat/karty.mjs";

/** Pomocnik: zaznaczony token użytkownika albo jego przypisana postać. */
function pomocnik() {
  return canvas?.tokens?.controlled[0]?.actor ?? game.user.character ?? null;
}

export async function wesprzyj(message, { szybki = false } = {}) {
  const karta = kartaZWiadomosci(message);
  if (!karta || !moznaWesprzec(karta)) return ui.notifications.warn(game.i18n.localize("EL.Wsparcie.niemozliwe"));
  const aktor = pomocnik();
  if (!aktor?.isOwner) return ui.notifications.warn(game.i18n.localize("EL.Wsparcie.wybierzPostac"));
  if (aktor.uuid === karta.aktor) return ui.notifications.warn(game.i18n.localize("EL.Wsparcie.samSiebie"));

  const { przeprowadzTest, wierszeTestu } = await import("./testy.mjs");
  const { nazwaTestu, kluczTestu } = await import("./spor.mjs");
  const wynik = await przeprowadzTest(aktor, {
    tytul: `${game.i18n.localize("EL.Wsparcie.tytul")}: ${nazwaTestu(kluczTestu(karta.test))}`,
    podtytul: game.i18n.format("EL.Wsparcie.dla", { nazwa: karta.tytul }),
    wiersze: wierszeTestu(aktor, karta.test), szybki, trudnosc: false,
    dodatki: { test: karta.test, wspiera: { wiadomosc: message.id } }
  });
  if (!wynik) return;

  // Sukcesy pomocnika → tyle dodatkowych kości dla testującego.
  const sukcesy = wynik.ocena.sukcesy;
  let wyniki = [];
  if (sukcesy > 0) {
    const rzut = await new Roll(`${sukcesy}d6`).evaluate();
    wyniki = rzut.dice[0].results.map(r => r.result);
    await rzut.toMessage({
      speaker: ChatMessage.implementation.getSpeaker({ actor: aktor }),
      flavor: game.i18n.format("EL.Wsparcie.kosci", { ile: sukcesy, nazwa: karta.tytul })
    });
  }
  await zmienKarte(message, { typ: "wsparcie", nazwa: aktor.name, sukcesy, wyniki, krytyczna: wynik.ocena.krytycznaPorazka });
}
