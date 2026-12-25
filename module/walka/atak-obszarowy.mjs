/**
 * Atak obszarowy odczytany z wiadomości czatu. Korzystają z tego przyciski „Odskok” (walka/odskok.mjs) i samoczynne
 * nakładanie efektów (walka/efekty-czasowe.mjs), które przy takim ataku czeka na kliknięcie. Zasady: rules/odskok.mjs.
 */
import { SYSTEM_ID } from "../config.mjs";
import { atakObszarowy } from "../rules/odskok.mjs";
import { ocenKarte } from "../czat/karty.mjs";

/** Dane przycisku „Połóż obszar” z karty testu albo z flagi wiadomości. */
export const obszarZWiadomosci = message => message.getFlag(SYSTEM_ID, "karta")?.obszar ?? message.getFlag(SYSTEM_ID, "obszar") ?? null;

/** Atak obszarowy z wiadomości (rules/odskok.mjs → atakObszarowy) albo null. */
export function atakZWiadomosci(message) {
  const flaga = k => message.getFlag(SYSTEM_ID, k) ?? null;
  const karta = flaga("karta");
  const nakladanie = [karta?.nakladanie ?? flaga("nakladanie")].flat().filter(Boolean);
  return atakObszarowy({ odskok: flaga("odskok"), atak: karta?.atak ?? null, obszar: obszarZWiadomosci(message), nakladanie,
    udany: !karta || !!karta.atak || nakladanie.some(d => d.mimoPorazki) || ocenKarte(karta).zdany });
}
